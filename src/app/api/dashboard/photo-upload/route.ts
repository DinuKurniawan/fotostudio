import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSessionUser } from "@/lib/auth/session";
import { getPublicUrl, r2, R2_BUCKET } from "@/lib/r2";
import { rateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { CATEGORY_SLUGS, CATEGORY_SLUG_RE } from "@/lib/categories";

const MAX_BYTES = 15 * 1024 * 1024;

const IMAGE_TYPES: Record<string, { ext: string; contentType: string }> = {
  jpg: { ext: "jpg", contentType: "image/jpeg" },
  png: { ext: "png", contentType: "image/png" },
  webp: { ext: "webp", contentType: "image/webp" },
  avif: { ext: "avif", contentType: "image/avif" },
};

/** The declared Content-Type is client input, so the bytes decide. */
function sniffImage(bytes: Buffer): keyof typeof IMAGE_TYPES | null {
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "png";
  }
  if (bytes.subarray(0, 4).toString() === "RIFF" && bytes.subarray(8, 12).toString() === "WEBP") {
    return "webp";
  }
  const brand = bytes.subarray(4, 12).toString();
  if (brand === "ftypavif" || brand === "ftypavis") return "avif";
  return null;
}

const r2Ready = Boolean(
  process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    R2_BUCKET &&
    process.env.R2_PUBLIC_URL,
);

/** Gallery and studio uploads: OWNER/EDITOR only, image bytes checked, key generated here. */
export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ ok: false, message: "Sesi berakhir. Masuk ulang." }, { status: 401 });
  if (user.role !== "OWNER" && user.role !== "EDITOR") {
    return NextResponse.json({ ok: false, message: "Tidak punya akses." }, { status: 403 });
  }
  if (!(await rateLimit(`photo-upload:${user.id}`, 30, 3600))) {
    return NextResponse.json({ ok: false, message: "Terlalu banyak unggahan. Coba lagi nanti." }, { status: 429 });
  }
  if (!r2Ready) {
    return NextResponse.json({ ok: false, message: "Penyimpanan foto belum dikonfigurasi." }, { status: 503 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ ok: false, message: "Body harus multipart." }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) {
    return NextResponse.json({ ok: false, message: "Pilih file foto." }, { status: 422 });
  }
  if (file.size > MAX_BYTES) {
    return NextResponse.json({ ok: false, message: "Ukuran foto maksimal 15 MB." }, { status: 422 });
  }

  const kategori = String(form.get("kategori") ?? "");
  const isStudio = kategori === "studio";
  const isContent = kategori === "content";
  const isSeeded = (CATEGORY_SLUGS as readonly string[]).includes(kategori);
  const isKnown =
    isSeeded ||
    (CATEGORY_SLUG_RE.test(kategori) &&
      Boolean(await prisma.category.findUnique({ where: { slug: kategori }, select: { id: true } })));
  if (!isStudio && !isContent && !isKnown) {
    return NextResponse.json({ ok: false, message: "Kategori tidak valid." }, { status: 422 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const kind = sniffImage(bytes);
  if (!kind) {
    return NextResponse.json(
      { ok: false, message: "Format foto harus JPEG, PNG, WebP, atau AVIF." },
      { status: 422 },
    );
  }

  const type = IMAGE_TYPES[kind];
  const key = isStudio
    ? `studio/${randomUUID()}.${type.ext}`
    : isContent
      ? `content/${randomUUID()}.${type.ext}`
      : `portfolio/${kategori}/${randomUUID()}.${type.ext}`;
  await r2.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key: key,
      Body: bytes,
      ContentType: type.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );

  return NextResponse.json({ ok: true, src: getPublicUrl(key) });
}
