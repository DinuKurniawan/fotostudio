import { Suspense } from "react";
import { requireScope, listBlockedDates, listCalendarBookings } from "@/lib/dashboard/queries";
import { PageHeader } from "@/components/dashboard/ui";
import { listPackageDurations } from "@/lib/packages-store";
import { jakartaToday } from "@/lib/dashboard/format";
import {
  addMinutes,
  parseCalendarFilters,
  parseCalendarMonth,
} from "@/lib/dashboard/calendar-params";
import { CalendarView } from "./calendar-view";

export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function CalendarPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="print:hidden">
        <PageHeader
          title="Kalender"
          description="Jadwal sesi per ruang, plus tanggal yang diblokir untuk libur atau acara internal."
        />
      </div>
      <Suspense fallback={<CalendarSkeleton />}>
        <CalendarBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function CalendarBody({ searchParams }: { searchParams: SearchParams }) {
  await requireScope("calendar");
  const params = await searchParams;
  const filters = parseCalendarFilters(params);
  const month = parseCalendarMonth(params.bulan);

  const [bookings, blocked, durations] = await Promise.all([
    listCalendarBookings(month.start, month.end),
    listBlockedDates(month.start, month.end),
    listPackageDurations(),
  ]);

  // The catalog row is authoritative; the name snapshot covers packages deleted
  // after the booking was taken, and 30 minutes is the store's same fallback.
  const durationById = new Map(durations.map((row) => [row.id, row.durasiMenit]));
  const durationByName = new Map(durations.map((row) => [row.nama, row.durasiMenit]));

  const events = bookings.map((booking) => {
    const minutes =
      durationById.get(booking.paketId) ?? durationByName.get(booking.paketNama) ?? 30;
    return {
      kode: booking.kode,
      tanggal: new Date(booking.tanggal).toISOString().slice(0, 10),
      waktu: booking.waktu,
      selesai: addMinutes(booking.waktu, minutes),
      nama: booking.nama,
      kategori: booking.kategori,
      ruang: booking.ruang,
      status: booking.status as string,
    };
  });

  const blocks = blocked.map((row) => ({
    id: row.id,
    tanggal: new Date(row.tanggal).toISOString().slice(0, 10),
    alasan: row.alasan,
  }));

  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(month.start);

  return (
    <CalendarView
      key={`${month.key}:${filters.room}:${filters.mode}:${filters.status}`}
      monthKey={month.key}
      monthLabel={monthLabel}
      today={jakartaToday()}
      initial={filters}
      events={events}
      blocks={blocks}
    />
  );
}

function CalendarSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-4">
      <div className="h-10 w-full max-w-md rounded-(--dash-radius-pill) bg-(--dash-surface-muted)" />
      <div className="h-[520px] rounded-(--dash-radius-card) bg-(--dash-surface-muted)" />
    </div>
  );
}
