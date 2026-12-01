import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { clientKey, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  nama: z.string().trim().min(2, "Nama minimal 2 karakter.").max(80),
  sesi: z.string().trim().min(2, "Jenis sesi wajib diisi.").max(60),
  kutipan: z.string().trim().min(20, "Ulasan minimal 20 karakter.").max(1000),
  rating: z.number().int().min(1, "Pilih rating 1–5.").max(5),
});

/** Reviews are stored as PENDING. Nothing appears on the public site until an
 *  admin approves it from the dashboard. */
export async function POST(request: Request) {
  if (!(await rateLimit(`review:${clientKey(request)}`, 5, 3600))) {
    return NextResponse.json(
      { ok: false, message: "Terlalu banyak ulasan dari perangkat ini. Coba lagi nanti." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Body harus JSON." }, { status: 400 });
  }

  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, message: parsed.error.issues[0]?.message ?? "Data tidak valid." },
      { status: 422 },
    );
  }

  await prisma.testimonial.create({
    data: {
      nama: parsed.data.nama,
      sesi: parsed.data.sesi,
      kutipan: parsed.data.kutipan,
      rating: parsed.data.rating,
      status: "PENDING",
    },
  });

  return NextResponse.json({ ok: true, status: "PENDING" });
}
