import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { getPublicUrl, r2, R2_BUCKET } from "@/lib/r2";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { normaliseWa, waSchema } from "@/lib/validation";

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED: Record<string, string> = {
  "application/pdf": "pdf",
  "application/zip": "zip",
  "application/x-zip-compressed": "zip",
};

const schema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
  email: z.email("Format email tidak valid."),
  whatsapp: waSchema,
  jobSlug: z.string().trim().min(1, "Lowongan tidak dikenali.").max(120),
  portofolio: z.union([z.url("Tautan portofolio tidak valid."), z.literal("")]).optional(),
  pesan: z.string().trim().max(1000).optional().default(""),
  persetujuan: z.literal("ya", "Persetujuan data pribadi wajib dicentang."),
});

const r2Ready = Boolean(
  process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    R2_BUCKET &&
    process.env.R2_PUBLIC_URL,
);

/** Application intake. The row is stored in `applicants`; the CV goes to R2
 *  when storage is configured. */
export async function POST(request: Request) {
  if (!(await rateLimit(`apply:${clientKey(request)}`, 3, 3600))) {
    return NextResponse.json(
      { ok: false, message: "Terlalu banyak lamaran dari perangkat ini. Coba lagi nanti." },
      { status: 429 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, message: "Body harus multipart." }, { status: 400 });
  }

  const raw = {
    nama: String(form.get("nama") ?? ""),
    email: String(form.get("email") ?? ""),
    whatsapp: String(form.get("whatsapp") ?? ""),
    jobSlug: String(form.get("jobSlug") ?? ""),
    portofolio: String(form.get("portofolio") ?? ""),
    pesan: String(form.get("pesan") ?? ""),
    persetujuan: String(form.get("persetujuan") ?? ""),
  };

  const parsed = schema.safeParse(raw);
  const errors: Record<string, string> = {};
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !errors[key]) errors[key] = issue.message;
    }
  }

  const file = form.get("cv");
  const hasFile = file instanceof File && file.size > 0;
  if (hasFile) {
    if (file.size > MAX_BYTES) errors.cv = "Ukuran berkas melebihi 10 MB.";
    else if (!ALLOWED[file.type]) errors.cv = "Format berkas harus PDF atau ZIP.";
    else if (!r2Ready) errors.cv = "Unggahan berkas sedang tidak tersedia. Kirim tanpa CV atau pakai tautan portofolio.";
  }

  if (Object.keys(errors).length > 0 || !parsed.success) {
    return NextResponse.json({ ok: false, errors }, { status: 422 });
  }

  const job = await prisma.job.findUnique({
    where: { slug: parsed.data.jobSlug },
    select: { id: true, posisi: true, status: true, ditutup: true },
  });
  if (!job) {
    return NextResponse.json(
      { ok: false, message: "Lowongan tidak ditemukan." },
      { status: 404 },
    );
  }
  if (job.status === "DRAFT" || job.ditutup.getTime() + 86_400_000 < Date.now()) {
    return NextResponse.json(
      { ok: false, message: "Lowongan ini sudah ditutup." },
      { status: 409 },
    );
  }

  let cvUrl: string | null = null;
  if (hasFile) {
    const extension = ALLOWED[file.type];
    const key = `careers/${new Date().toISOString().slice(0, 7)}/${randomUUID()}.${extension}`;
    await r2.send(
      new PutObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
        Body: Buffer.from(await file.arrayBuffer()),
        ContentType: file.type,
      }),
    );
    cvUrl = getPublicUrl(key);
  }

  await prisma.applicant.create({
    data: {
      jobId: job.id,
      nama: parsed.data.nama,
      email: parsed.data.email,
      whatsapp: normaliseWa(parsed.data.whatsapp),
      portofolio: parsed.data.portofolio || null,
      pesan: parsed.data.pesan || null,
      cvUrl,
    },
  });

  return NextResponse.json({ ok: true });
}
