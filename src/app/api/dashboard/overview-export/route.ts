import { getSessionUser } from "@/lib/auth/session";
import { monthlyRevenue } from "@/lib/dashboard/queries";

/** Owner-only CSV of the 12-month revenue series shown on the overview. */
export async function GET() {
  const user = await getSessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  if (user.role !== "OWNER") return new Response("Forbidden", { status: 403 });

  const series = await monthlyRevenue();
  const total = series.reduce((sum, point) => sum + point.pendapatan, 0);
  const csv = [
    "Bulan,Pendapatan (Rp)",
    ...series.map((point) => `${point.bulan},${point.pendapatan}`),
    `Total,${total}`,
  ].join("\r\n");
  const stamp = new Date().toISOString().slice(0, 10);

  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lenscraft-pendapatan-${stamp}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
