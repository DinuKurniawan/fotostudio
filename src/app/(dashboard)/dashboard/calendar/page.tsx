import { requireScope, listBlockedDates, listBookings } from "@/lib/dashboard/queries";
import { PageHeader } from "@/components/dashboard/ui";
import { CalendarView } from "./calendar-view";
import { BlockForm } from "./block-form";

export const instant = false;

export default async function CalendarPage() {
  await requireScope("calendar");
  const [bookings, blocked] = await Promise.all([listBookings(), listBlockedDates()]);

  const events = bookings
    .filter((booking) => booking.status !== "CANCELLED" && booking.status !== "REJECTED")
    .map((booking) => ({
      kode: booking.kode,
      tanggal: new Date(booking.tanggal).toISOString().slice(0, 10),
      waktu: booking.waktu,
      nama: booking.nama,
      kategori: booking.kategori as string,
      ruang: booking.ruang as string,
      status: booking.status as string,
    }));

  const blocks = blocked.map((row) => ({
    id: row.id,
    tanggal: new Date(row.tanggal).toISOString().slice(0, 10),
    alasan: row.alasan,
  }));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Kalender"
        description="Jadwal sesi per ruang, plus tanggal yang diblokir untuk libur atau acara internal."
        actions={<BlockForm />}
      />
      <CalendarView events={events} blocks={blocks} />
    </div>
  );
}
