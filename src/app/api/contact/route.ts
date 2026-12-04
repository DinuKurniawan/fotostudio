import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { notifyStudio } from "@/lib/notify";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validation";
import { verifyTurnstile } from "@/lib/turnstile";
import { deleteObject, putPrivateObject, r2Configured } from "@/lib/r2";
import {
  ATTACHMENT_MAX_BYTES,
  ATTACHMENT_MAX_FILES,
  ATTACHMENT_TOTAL_MAX_BYTES,
  ATTACHMENT_TYPES,
  safeAttachmentName,
  sniffAttachmentType,
} from "@/lib/inbox-attachments";

/** Public contact form. Messages land in the dashboard inbox as NEW. */
export async function POST(request: Request) {
  if (!(await rateLimit(`contact:${clientKey(request)}`, 5, 600))) {
    return NextResponse.json(
      { ok: false, message: "Terlalu banyak pesan. Coba lagi beberapa menit lagi." },
      { status: 429 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, message: "Body harus form-data." }, { status: 400 });
  }

  const text = (name: string) => {
    const value = form.get(name);
    return typeof value === "string" ? value : "";
  };

  const parsed = contactSchema.safeParse({
    nama: text("nama"),
    email: text("email"),
    subjek: text("subjek"),
    pesan: text("pesan"),
    honeypot: text("honeypot"),
    turnstileToken: text("turnstileToken"),
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !errors[key]) errors[key] = issue.message;
    }
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  // Honeypot filled → silently accept, so bots don't learn the check.
  if (parsed.data.honeypot) {
    return NextResponse.json({ ok: true });
  }

  const files = form
    .getAll("files")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (files.length > ATTACHMENT_MAX_FILES) {
    return NextResponse.json(
      { ok: false, errors: { files: `Maksimal ${ATTACHMENT_MAX_FILES} lampiran.` } },
      { status: 422 },
    );
  }
  const totalBytes = files.reduce((sum, file) => sum + file.size, 0);
  if (files.some((file) => file.size > ATTACHMENT_MAX_BYTES)) {
    return NextResponse.json(
      { ok: false, errors: { files: "Setiap lampiran maksimal 5 MB." } },
      { status: 422 },
    );
  }
  if (totalBytes > ATTACHMENT_TOTAL_MAX_BYTES) {
    return NextResponse.json(
      { ok: false, errors: { files: "Total lampiran maksimal 12 MB." } },
      { status: 422 },
    );
  }
  if (files.length > 0 && !r2Configured()) {
    return NextResponse.json(
      { ok: false, errors: { files: "Lampiran belum tersedia saat ini. Kirim tanpa lampiran." } },
      { status: 422 },
    );
  }

  if (!(await verifyTurnstile(parsed.data.turnstileToken, request.headers.get("host") ?? undefined))) {
    return NextResponse.json(
      { ok: false, message: "Verifikasi keamanan gagal. Muat ulang halaman lalu coba lagi." },
      { status: 422 },
    );
  }

  // Blocked senders get the same silent success as spam, so they cannot probe
  // whether their address is on the list. Checked before any storage write.
  const blocked = await prisma.blockedSender.findUnique({
    where: { email: parsed.data.email.trim().toLowerCase() },
    select: { id: true },
  });
  if (blocked) return NextResponse.json({ ok: true });

  const uploads: { key: string; fileName: string; contentType: string; size: number }[] = [];
  try {
    // Validate every file before writing anything, so a bad file later in the
    // list cannot leave earlier uploads orphaned.
    const prepared: { bytes: Uint8Array; fileName: string; contentType: string; ext: string }[] = [];
    for (const file of files) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const kind = sniffAttachmentType(bytes);
      if (!kind) {
        return NextResponse.json(
          {
            ok: false,
            errors: { files: "Hanya PDF, JPG, atau PNG yang boleh dilampirkan." },
          },
          { status: 422 },
        );
      }
      const meta = ATTACHMENT_TYPES[kind];
      prepared.push({
        bytes,
        fileName: safeAttachmentName(file.name, `lampiran.${meta.ext}`),
        contentType: meta.contentType,
        ext: meta.ext,
      });
    }

    for (const item of prepared) {
      const key = `inbox/${randomUUID()}.${item.ext}`;
      await putPrivateObject(key, item.bytes, item.contentType);
      uploads.push({ key, fileName: item.fileName, contentType: item.contentType, size: item.bytes.byteLength });
    }

    await prisma.message.create({
      data: {
        nama: parsed.data.nama,
        email: parsed.data.email,
        subjek: parsed.data.subjek,
        pesan: parsed.data.pesan,
        attachments: { create: uploads },
      },
    });
  } catch {
    await Promise.all(uploads.map((upload) => deleteObject(upload.key)));
    return NextResponse.json(
      { ok: false, message: "Pesan gagal dikirim. Coba lagi beberapa saat." },
      { status: 500 },
    );
  }

  // Same best-effort admin ping as bookings: only fires when the gateway is configured.
  await notifyStudio(
    `Pesan kontak baru: ${parsed.data.nama} (${parsed.data.email}) — ${parsed.data.subjek}. ${parsed.data.pesan}`,
  );

  return NextResponse.json({ ok: true });
}
