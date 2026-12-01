import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { requireScope, listBookings } from "@/lib/dashboard/queries";
import { BOOKING_STATUS } from "@/lib/dashboard/format";
import { PageHeader } from "@/components/dashboard/ui";
import { BookingToolbar } from "./toolbar";
import { IconPlus } from "@/components/dashboard/icons";

export const instant = false;

export const metadata: Metadata = { title: "Booking — Lenscraft" };

export default function BookingsPage() {
  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Booking"
        description="Semua booking dari situs dan input manual, terbaru di atas."
        actions={
          <Link
            href="/dashboard/bookings/baru"
            className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface) hover:opacity-90"
          >
            <IconPlus size={16} />
            Booking Baru
          </Link>
        }
      />
      <Suspense fallback={<ListSkeleton />}>
        <ListBody />
      </Suspense>
    </div>
  );
}

async function ListBody() {
  await requireScope("bookings");
  const bookings = await listBookings();

  const counts = Object.fromEntries(
    Object.keys(BOOKING_STATUS).map((key) => [key, bookings.filter((booking) => booking.status === key).length]),
  ) as Record<string, number>;

  // Dates are formatted here: a Date object can't cross into a client component
  // without a serialisation warning, and the table only ever shows the string.
  const rows = bookings.map((booking) => ({
    id: booking.id,
    kode: booking.kode,
    nama: booking.nama,
    paketNama: booking.paketNama,
    kategori: booking.kategori,
    tanggal: new Date(booking.tanggal).toISOString().slice(0, 10),
    waktu: booking.waktu,
    ruang: booking.ruang,
    total: booking.total,
    status: booking.status,
    paymentStatus: booking.paymentStatus,
  }));

  return <BookingToolbar bookings={rows} counts={counts} />;
}

function ListSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-3">
      <div className="h-9 w-full max-w-xl rounded-(--dash-radius-pill) bg-(--dash-surface-muted)" />
      <div className="h-11 w-full rounded-(--dash-radius-pill) bg-(--dash-surface-muted)" />
      <div className="h-[420px] rounded-[20px] bg-(--dash-surface-muted)" />
    </div>
  );
}
