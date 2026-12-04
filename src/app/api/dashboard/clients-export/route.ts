import { getSessionUser } from "@/lib/auth/session";
import { canAccess } from "@/lib/dashboard/queries";
import { prisma } from "@/lib/prisma";
import { parseClientFilters } from "@/lib/dashboard/client-filters";

/** Client list as CSV, following the same search as the page. */
export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  if (!canAccess(user.role, "clients")) return new Response("Forbidden", { status: 403 });

  const params = Object.fromEntries(new URL(request.url).searchParams) as Record<string, string>;
  const { q } = parseClientFilters(params);

  const clients = await prisma.client.findMany({
    where: q
      ? {
          OR: [
            { nama: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { whatsapp: { contains: q } },
          ],
        }
      : undefined,
    orderBy: { updatedAt: "desc" },
    include: { _count: { select: { bookings: true } } },
  });

  const rows: string[][] = [
    ["Nama", "Email", "WhatsApp", "Alamat", "Catatan", "Tags", "Jumlah booking", "Terakhir aktif"],
    ...clients.map((client) => [
      client.nama,
      client.email,
      client.whatsapp,
      client.alamat ?? "",
      client.catatan ?? "",
      client.tags.join(", "),
      String(client._count.bookings),
      client.updatedAt.toISOString().slice(0, 10),
    ]),
  ];

  const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
  const today = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lenscraft-klien-${today}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

/** Quote every cell and neutralise spreadsheet formula injection. */
function csvCell(value: string): string {
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safe.replace(/"/g, '""')}"`;
}
