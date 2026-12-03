import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireScope } from "@/lib/dashboard/queries";
import { PageHeader } from "@/components/dashboard/ui";
import { listPackages } from "@/lib/packages-store";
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
      />
      <NewBookingForm clients={clients} packages={packages} />
    </div>
  );
}
