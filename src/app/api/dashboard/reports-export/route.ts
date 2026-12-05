import { getSessionUser } from "@/lib/auth/session";
import { canAccess } from "@/lib/dashboard/queries";
import { parseReportFilters } from "@/lib/dashboard/report-filters";
import { getReportData, reportToCsv } from "@/lib/dashboard/reports";

/** CSV of the same summary, breakdowns, and series the report page renders. */
export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  if (!canAccess(user.role, "reports")) return new Response("Forbidden", { status: 403 });

  const params = Object.fromEntries(new URL(request.url).searchParams) as Record<string, string>;
  const data = await getReportData(parseReportFilters(params));

  return new Response(`\uFEFF${reportToCsv(data)}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="lenscraft-laporan-${data.range.dari}-${data.range.sampai}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
