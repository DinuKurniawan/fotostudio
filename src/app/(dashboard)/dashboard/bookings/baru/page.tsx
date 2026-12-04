import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireScope } from "@/lib/dashboard/queries";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { listPackages } from "@/lib/packages-store";
import { getPaymentSettings } from "@/lib/settings-store";
import { NewBookingForm } from "./new-form";

export const instant = false;

export default async function NewBookingPage() {
  await requireScope("bookings");
  const clients = await prisma.client.findMany({
    orderBy: { nama: "asc" },
    select: { id: true, nama: true, email: true, whatsapp: true },
  });

  const packages = (await listPackages()).map((pkg) => ({
    id: pkg.id,
    nama: pkg.nama,
    kategori: pkg.kategori,
    harga: pkg.harga,
  }));
  const payment = await getPaymentSettings();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumb={
          <Link href="/dashboard/bookings" className="hover:underline">
            Booking
          </Link>
        }
        title="Booking baru"
        description="Input manual untuk inquiry dari WhatsApp atau telepon."
        actions={
          <Link
            href="/dashboard/bookings"
            className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
          >
            <IconChevronLeft size={16} />
            Kembali
          </Link>
        }
      />
      <NewBookingForm clients={clients} packages={packages} dpPercent={payment.dpPercent} />
    </div>
  );
}
