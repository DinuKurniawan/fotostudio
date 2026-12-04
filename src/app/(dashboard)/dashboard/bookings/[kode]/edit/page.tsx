import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireScope, getBooking } from "@/lib/dashboard/queries";
import { listPackages } from "@/lib/packages-store";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { EditBookingForm } from "./edit-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Ubah booking — Lenscraft",
  robots: { index: false, follow: false },
};

export default async function EditBookingPage({ params }: { params: Promise<{ kode: string }> }) {
  await requireScope("bookings");
  const { kode } = await params;
  const [booking, packages] = await Promise.all([getBooking(kode), listPackages()]);
  if (!booking) notFound();

  const deletable =
    !booking.invoice &&
    booking.payments.length === 0 &&
    ["PENDING", "CANCELLED", "REJECTED"].includes(booking.status);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumb={
          <Link href={`/dashboard/bookings/${booking.kode}`} className="inline-flex items-center gap-2 hover:underline">
            <IconChevronLeft size={14} />
            {booking.kode}
          </Link>
        }
        title={`Ubah ${booking.kode}`}
        description="Koreksi data klien, jadwal, atau nilai. Perubahan jadwal dicek bentrok slotnya."
      />
      <EditBookingForm
        booking={{
          kode: booking.kode,
          nama: booking.nama,
          email: booking.email,
          whatsapp: booking.whatsapp,
          paketNama: booking.paketNama,
          kategori: booking.kategori,
          tanggal: booking.tanggal.toISOString().slice(0, 10),
          waktu: booking.waktu,
          ruang: booking.ruang,
          jumlahOrang: booking.jumlahOrang,
          total: booking.total,
          catatan: booking.catatan ?? "",
          status: booking.status,
        }}
        packages={packages.map((pkg) => ({
          id: pkg.id,
          nama: pkg.nama,
          kategori: pkg.kategori,
          harga: pkg.harga,
        }))}
        deletable={deletable}
      />
    </div>
  );
}
