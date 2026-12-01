import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { contactSchema } from "@/lib/validation";

/** Public contact form. Messages land in the dashboard inbox as NEW. */
export async function POST(request: Request) {
  if (!(await rateLimit(`contact:${clientKey(request)}`, 5, 600))) {
    return NextResponse.json(
      { ok: false, message: "Terlalu banyak pesan. Coba lagi beberapa menit lagi." },
      { status: 429 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, message: "Body harus JSON." }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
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

  await prisma.message.create({
    data: {
      nama: parsed.data.nama,
      email: parsed.data.email,
      subjek: parsed.data.subjek,
      pesan: parsed.data.pesan,
    },
  });

  return NextResponse.json({ ok: true });
}
