import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireScope } from "@/lib/dashboard/queries";
import { PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { listPackages } from "@/lib/packages-store";
import { getPaymentSettings } from "@/lib/settings-store";
import { isRoomId } from "@/lib/booking";
import { NewBookingForm } from "./new-form";

export const instant = false;

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function pick(params: Record<string, string | string[] | undefined>, key: string): string {
  const value = params[key];
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export default async function NewBookingPage({ searchParams }: { searchParams: SearchParams }) {
  await requireScope("bookings");
  const params = await searchParams;
  const requestedDate = pick(params, "tanggal");
  const requestedRoom = pick(params, "ruang");
  const defaultTanggal = isIsoDate(requestedDate) ? requestedDate : "";
  const defaultRuang = isRoomId(requestedRoom) ? requestedRoom : "studio-a";
  const clients = await prisma.client.findMany({
    orderBy: { nama: "asc" },
    select: { id: true, nama: true, email: true, whatsapp: true },
  });
  const requestedClient = pick(params, "klien");
  const defaultKlien = clients.some((client) => client.id === requestedClient) ? requestedClient : "";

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
      <NewBookingForm
        clients={clients}
        packages={packages}
        dpPercent={payment.dpPercent}
        defaultTanggal={defaultTanggal}
        defaultRuang={defaultRuang}
        defaultKlien={defaultKlien}
      />
    </div>
  );
}
