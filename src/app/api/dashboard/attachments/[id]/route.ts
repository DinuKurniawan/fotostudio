import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth/session";
import { prisma } from "@/lib/prisma";
import { getDownloadUrl, r2Configured } from "@/lib/r2";

/** Private inbox attachment. The object key never reaches the browser: the
 *  dashboard exchanges it for a two-minute presigned URL after an auth check. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (user.role === "EDITOR") return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  if (!r2Configured()) return NextResponse.json({ error: "Storage belum dikonfigurasi" }, { status: 503 });

  const { id } = await params;
  const attachment = await prisma.messageAttachment.findUnique({
    where: { id },
    select: { key: true, fileName: true },
  });
  if (!attachment) return NextResponse.json({ error: "Lampiran tidak ditemukan" }, { status: 404 });

  const url = await getDownloadUrl(attachment.key, attachment.fileName);
  return NextResponse.redirect(url, {
    headers: { "Cache-Control": "private, no-store" },
  });
}
