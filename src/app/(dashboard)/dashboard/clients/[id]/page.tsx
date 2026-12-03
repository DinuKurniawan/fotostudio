import Link from "next/link";
import { notFound } from "next/navigation";
import { requireScope, getClient } from "@/lib/dashboard/queries";
import { BOOKING_STATUS, avatarTint, formatDate, initials, rp } from "@/lib/dashboard/format";
import { Badge, Card, PageHeader, StatCard } from "@/components/dashboard/ui";
import { IconArrowRight, IconChart, IconCheck, IconChevronLeft, IconMoney } from "@/components/dashboard/icons";
export const instant = false;

export default async function ClientDetailPage({ params }: PageProps<"/dashboard/clients/[id]">) {
  await requireScope("clients");
  const { id } = await params;
  const client = await getClient(id);
  if (!client) notFound();

  const total = client.bookings.reduce((sum, booking) => sum + booking.total, 0);
  const completed = client.bookings.filter((booking) => booking.status === "COMPLETED").length;
  const avg = client.bookings.length === 0 ? 0 : Math.round(total / client.bookings.length);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumb={
          <span className="inline-flex items-center gap-2">
            <Link href="/dashboard/clients" className="hover:underline">
              Klien
            </Link>
            <IconArrowRight size={14} />
            <span className="text-(--dash-ink)">{client.nama}</span>
          </span>
        }
        title={
          <span className="inline-flex items-center gap-4">
            <span aria-hidden="true" className="grid size-14 place-items-center rounded-full text-[18px] font-semibold text-(--dash-ink)" style={{ background: avatarTint(client.nama) }}>
              {initials(client.nama)}
            </span>
            {client.nama}
          </span>
        }
        description={`${client.email} · ${client.whatsapp}`}
        actions={
          <>
            <Link
              href="/dashboard/clients"
              className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
            >
              <IconChevronLeft size={16} />
              Kembali
            </Link>
            <a href={`https://wa.me/${client.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink)">
              WhatsApp
            </a>
            <a href={`mailto:${client.email}`} className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface)">
              Kirim email
            </a>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total belanja" value={rp(total)} highlight icon={<IconMoney />} />
        <StatCard label="Sesi selesai" value={String(completed)} icon={<IconCheck />} />
        <StatCard label="Rata-rata / sesi" value={rp(avg)} icon={<IconChart />} />
      </div>

      <Card title="Riwayat booking" subtitle={`${client.bookings.length} booking`}>
        {client.bookings.length === 0 ? (
          <p className="text-[13px] text-(--dash-text-secondary)">Belum ada booking.</p>
        ) : (
          <ul className="divide-y divide-(--dash-border)">
            {client.bookings.map((booking) => {
              const status = BOOKING_STATUS[booking.status];
              return (
                <li key={booking.id}>
                  <Link href={`/dashboard/bookings/${booking.kode}`} className="flex flex-wrap items-center gap-3 py-3 hover:bg-(--dash-surface-muted)">
                    <span className="tabular w-28 text-[13px] text-(--dash-brand-700)">{booking.kode}</span>
                    <span className="min-w-0 flex-1 truncate text-[14px] text-(--dash-ink)">{booking.paketNama}</span>
                    <span className="tabular text-[13px] text-(--dash-text-secondary)">{formatDate(booking.tanggal)}</span>
                    <span className="tabular w-28 text-right text-[14px] text-(--dash-ink)">{rp(booking.total)}</span>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
