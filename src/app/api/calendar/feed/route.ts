import { timingSafeEqual } from "node:crypto";
import { prisma } from "@/lib/prisma";
import { buildCalendarFeed } from "@/lib/calendar-feed";
import { getIntegrationSettings } from "@/lib/settings-store";

function tokensMatch(left: string, right: string): boolean {
  if (!left || !right || left.length !== right.length) return false;
  return timingSafeEqual(Buffer.from(left), Buffer.from(right));
}

/** GET /api/calendar/feed?token=… — private iCalendar feed for Google Calendar.
 *  The token is a capability URL; rotate it in Settings > Integrasi. */
export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const settings = await getIntegrationSettings();
  if (
    !settings.calendarEnabled ||
    !settings.calendarToken ||
    !tokensMatch(token, settings.calendarToken)
  ) {
    return new Response("Not found", { status: 404 });
  }

  const bookings = await prisma.booking.findMany({
    where: {
      status: { notIn: ["CANCELLED", "REJECTED", "REFUNDED"] },
    },
    orderBy: [{ tanggal: "asc" }, { waktu: "asc" }],
    select: {
      kode: true,
      nama: true,
      paketNama: true,
      tanggal: true,
      waktu: true,
      ruang: true,
    },
    take: 500,
  });

  return new Response(buildCalendarFeed(bookings), {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": 'inline; filename="lenscraft-bookings.ics"',
      "cache-control": "no-store",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}
