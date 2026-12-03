/** iCalendar export for the owner's Google Calendar subscription. */

export type CalendarBooking = {
  kode: string;
  nama: string;
  paketNama: string;
  tanggal: Date;
  waktu: string;
  ruang: string;
};

const JAKARTA_TIME_ZONE = "Asia/Jakarta";

function dateKey(value: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: JAKARTA_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(value);
}

function utcStamp(value: Date): string {
  return value.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function startOf(booking: CalendarBooking): Date {
  return new Date(`${dateKey(booking.tanggal)}T${booking.waktu}:00+07:00`);
}

function escape(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function fold(line: string): string {
  if (line.length <= 74) return line;
  const chunks: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    chunks.push(rest.slice(0, 74));
    rest = rest.slice(74);
  }
  if (rest) chunks.push(rest);
  return chunks.join("\r\n ");
}

export function buildCalendarFeed(
  bookings: CalendarBooking[],
  now = new Date(),
): string {
  const stamp = utcStamp(now);
  const events = bookings.map((booking) => {
    const start = startOf(booking);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    return [
      "BEGIN:VEVENT",
      `UID:${escape(booking.kode)}@lenscraft`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${utcStamp(start)}`,
      `DTEND:${utcStamp(end)}`,
      fold(`SUMMARY:${escape(`Sesi foto — ${booking.nama}`)}`),
      fold(
        `DESCRIPTION:${escape(
          `Kode ${booking.kode}\nPaket ${booking.paketNama}\nRuang ${booking.ruang}`,
        )}`,
      ),
      fold(`LOCATION:${escape(booking.ruang)}`),
      "STATUS:CONFIRMED",
      "END:VEVENT",
    ].join("\r\n");
  });

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Lenscraft//Booking Feed//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:Lenscraft Photography",
    `X-WR-TIMEZONE:${JAKARTA_TIME_ZONE}`,
    ...events,
    "END:VCALENDAR",
  ].join("\r\n");
}
