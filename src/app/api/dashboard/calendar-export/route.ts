import { getSessionUser } from "@/lib/auth/session";
import { canAccess, listBlockedDates, listCalendarBookings } from "@/lib/dashboard/queries";
import { listPackageDurations } from "@/lib/packages-store";
import {
  parseCalendarFilters,
  parseCalendarMonth,
} from "@/lib/dashboard/calendar-params";
import { BOOKING_STATUS } from "@/lib/dashboard/format";
import { ROOMS } from "@/lib/booking";

/** Month calendar as an .ics file, following the same room/status filters. */
export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new Response("Unauthorized", { status: 401 });
  if (!canAccess(user.role, "calendar")) return new Response("Forbidden", { status: 403 });

  const params = Object.fromEntries(new URL(request.url).searchParams) as Record<string, string>;
  const filters = parseCalendarFilters(params);
  const month = parseCalendarMonth(params.bulan);

  const [bookings, blocked, durations] = await Promise.all([
    listCalendarBookings(month.start, month.end),
    listBlockedDates(month.start, month.end),
    listPackageDurations(),
  ]);

  const durationById = new Map(durations.map((row) => [row.id, row.durasiMenit]));
  const durationByName = new Map(durations.map((row) => [row.nama, row.durasiMenit]));
  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(month.start);

  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lenscraft//Dashboard//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(`Lenscraft — ${monthLabel}`)}`,
  ];

  for (const booking of bookings) {
    if (filters.room !== "semua" && booking.ruang !== filters.room) continue;
    if (filters.status && booking.status !== filters.status) continue;

    const tanggal = new Date(booking.tanggal).toISOString().slice(0, 10);
    const minutes =
      durationById.get(booking.paketId) ?? durationByName.get(booking.paketNama) ?? 30;
    const start = new Date(`${tanggal}T${booking.waktu}:00+07:00`);
    const end = new Date(start.getTime() + minutes * 60_000);
    const status = BOOKING_STATUS[booking.status as keyof typeof BOOKING_STATUS];
    const room = ROOMS.find((item) => item.id === booking.ruang)?.nama ?? booking.ruang;

    lines.push(
      "BEGIN:VEVENT",
      `UID:${booking.kode}@lenscraft.local`,
      `DTSTAMP:${utcStamp(new Date())}`,
      `DTSTART:${utcStamp(start)}`,
      `DTEND:${utcStamp(end)}`,
      `SUMMARY:${escapeText(`${booking.paketNama} — ${booking.nama}`)}`,
      `DESCRIPTION:${escapeText(`${booking.kode} · ${status?.label ?? booking.status} · ${room}`)}`,
      `LOCATION:${escapeText(room)}`,
      `STATUS:${booking.status === "PENDING" ? "TENTATIVE" : "CONFIRMED"}`,
      "END:VEVENT",
    );
  }

  for (const block of blocked) {
    const tanggal = new Date(block.tanggal).toISOString().slice(0, 10);
    const next = new Date(`${tanggal}T00:00:00.000Z`);
    next.setUTCDate(next.getUTCDate() + 1);
    lines.push(
      "BEGIN:VEVENT",
      `UID:block-${block.id}@lenscraft.local`,
      `DTSTAMP:${utcStamp(new Date())}`,
      `DTSTART;VALUE=DATE:${tanggal.replace(/-/g, "")}`,
      `DTEND;VALUE=DATE:${next.toISOString().slice(0, 10).replace(/-/g, "")}`,
      `SUMMARY:${escapeText(`Diblokir — ${block.alasan}`)}`,
      "TRANSP:TRANSPARENT",
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");

  return new Response(lines.join("\r\n"), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": `attachment; filename="lenscraft-kalender-${month.key}.ics"`,
      "Cache-Control": "no-store",
    },
  });
}

function utcStamp(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapeText(value: string): string {
  return value.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}
