import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireScope, getClient, findClientDuplicates } from "@/lib/dashboard/queries";
import {
  BOOKING_STATUS,
  PAYMENT_STATUS,
  avatarTint,
  formatDate,
  initials,
  rp,
} from "@/lib/dashboard/format";
import { normaliseWa } from "@/lib/validation";
import { Badge, Card, PageHeader, StatCard } from "@/components/dashboard/ui";
import {
  IconArrowRight,
  IconChart,
  IconCheck,
  IconChevronLeft,
  IconEdit,
  IconMoney,
  IconPlus,
} from "@/components/dashboard/icons";
import { DeleteClientButton } from "./delete-client-button";
import { MergeClientForm } from "./merge-client-form";

export const instant = false;

export const metadata: Metadata = { title: "Detail klien — Lenscraft" };

export default async function ClientDetailPage({
  params,
  searchParams,
}: PageProps<"/dashboard/clients/[id]">) {
  await requireScope("clients");
  const { id } = await params;

  const requested = String((await searchParams).status ?? "");
  const status = Object.hasOwn(BOOKING_STATUS, requested)
    ? (requested as keyof typeof BOOKING_STATUS)
    : undefined;

  const client = await getClient(id, status);
  if (!client) notFound();

  const duplicates = await findClientDuplicates(client);

  const { paid, completed, counts } = client.stats;
  const avg = completed === 0 ? 0 : Math.round(paid / completed);
  const shown = client.bookings.length;
  const total = client._count.bookings;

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
            <Link
              href={`/dashboard/clients/${client.id}/edit`}
              className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted)"
            >
              <IconEdit size={16} />
              Edit klien
            </Link>
            <a
              href={`https://wa.me/${normaliseWa(client.whatsapp)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink)"
            >
              WhatsApp
            </a>
            <a
              href={`mailto:${client.email}`}
              className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface)"
            >
              Kirim email
            </a>
            <Link
              href={`/dashboard/bookings/baru?klien=${client.id}`}
              className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface)"
            >
              <IconPlus size={16} />
              Booking baru
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total terbayar" value={rp(paid)} highlight icon={<IconMoney />} />
        <StatCard label="Sesi selesai" value={String(completed)} icon={<IconCheck />} />
        <StatCard label="Rata-rata / sesi selesai" value={rp(avg)} icon={<IconChart />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="flex flex-col gap-5 xl:col-span-8">
          <nav aria-label="Filter status booking" className="flex flex-wrap gap-2">
            <Link
              href={`/dashboard/clients/${client.id}`}
              aria-current={status ? undefined : "page"}
              className={`inline-flex h-9 items-center gap-2 rounded-(--dash-radius-pill) px-3.5 text-[13px] font-medium transition-colors ${
                status
                  ? "bg-(--dash-surface-muted) text-(--dash-text-secondary) hover:text-(--dash-ink)"
                  : "bg-(--dash-ink) text-(--dash-surface)"
              }`}
            >
              Semua
              <span className={`tabular rounded-(--dash-radius-pill) px-1.5 text-[11px] ${status ? "bg-(--dash-surface)" : "bg-white/20"}`}>
                {total}
              </span>
            </Link>
            {Object.entries(BOOKING_STATUS).map(([key, meta]) => {
              const pressed = status === key;
              return (
                <Link
                  key={key}
                  href={`/dashboard/clients/${client.id}?status=${key}`}
                  aria-current={pressed ? "page" : undefined}
                  className={`inline-flex h-9 items-center gap-2 rounded-(--dash-radius-pill) px-3.5 text-[13px] font-medium transition-colors ${
                    pressed
                      ? "bg-(--dash-ink) text-(--dash-surface)"
                      : "bg-(--dash-surface-muted) text-(--dash-text-secondary) hover:text-(--dash-ink)"
                  }`}
                >
                  {meta.label}
                  <span className={`tabular rounded-(--dash-radius-pill) px-1.5 text-[11px] ${pressed ? "bg-white/20" : "bg-(--dash-surface)"}`}>
                    {counts[key] ?? 0}
                  </span>
                </Link>
              );
            })}
          </nav>

          <Card
            title="Riwayat booking"
            subtitle={
              status
                ? `${shown} dari ${counts[status] ?? 0} booking ${BOOKING_STATUS[status].label}`
                : total > shown
                  ? `${total} booking — ${shown} terbaru`
                  : `${total} booking`
            }
          >
            {shown === 0 ? (
              <div className="py-2">
                <p className="text-[13px] text-(--dash-text-secondary)">
                  {status ? "Tidak ada booking dengan status ini." : "Belum ada booking."}
                </p>
                {status ? (
                  <Link
                    href={`/dashboard/clients/${client.id}`}
                    className="mt-3 inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink)"
                  >
                    Tampilkan semua
                  </Link>
                ) : null}
              </div>
            ) : (
              <ul className="divide-y divide-(--dash-border)">
                {client.bookings.map((booking) => {
                  const bookingStatus = BOOKING_STATUS[booking.status];
                  const paymentStatus = PAYMENT_STATUS[booking.paymentStatus];
                  return (
                    <li key={booking.id}>
                      <Link
                        href={`/dashboard/bookings/${booking.kode}`}
                        className="flex flex-wrap items-center gap-3 py-3 hover:bg-(--dash-surface-muted)"
                      >
                        <span className="tabular w-28 text-[13px] text-(--dash-brand-700)">{booking.kode}</span>
                        <span className="min-w-0 flex-1 truncate text-[14px] text-(--dash-ink)">{booking.paketNama}</span>
                        <span className="tabular text-[13px] text-(--dash-text-secondary)">{formatDate(booking.tanggal)}</span>
                        <span className="tabular w-28 text-right text-[14px] text-(--dash-ink)">{rp(booking.total)}</span>
                        <Badge tone={paymentStatus.tone}>{paymentStatus.label}</Badge>
                        <Badge tone={bookingStatus.tone}>{bookingStatus.label}</Badge>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-5 xl:col-span-4">
          <Card title="Kontak & catatan">
            <dl className="grid gap-3 text-[13px]">
              <div>
                <dt className="text-(--dash-text-secondary)">Email</dt>
                <dd className="mt-0.5 break-all text-(--dash-ink)">{client.email}</dd>
              </div>
              <div>
                <dt className="text-(--dash-text-secondary)">WhatsApp</dt>
                <dd className="tabular mt-0.5 text-(--dash-ink)">{client.whatsapp}</dd>
              </div>
              <div>
                <dt className="text-(--dash-text-secondary)">Alamat</dt>
                <dd className="mt-0.5 text-(--dash-ink)">{client.alamat || "Belum diisi"}</dd>
              </div>
              <div>
                <dt className="text-(--dash-text-secondary)">Catatan</dt>
                <dd className="mt-0.5 whitespace-pre-line text-(--dash-ink)">{client.catatan || "Belum ada catatan"}</dd>
              </div>
              <div>
                <dt className="text-(--dash-text-secondary)">Tag</dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">
                  {client.tags.length === 0 ? (
                    <span className="text-(--dash-ink)">Belum ada tag</span>
                  ) : (
                    client.tags.map((tag) => (
                      <span key={tag} className="rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-2 py-0.5 text-[12px] text-(--dash-text-secondary)">
                        {tag}
                      </span>
                    ))
                  )}
                </dd>
              </div>
            </dl>
            <Link
              href={`/dashboard/clients/${client.id}/edit`}
              className="mt-4 inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink)"
            >
              <IconEdit size={16} />
              Edit data klien
            </Link>
            <DeleteClientButton client={{ id: client.id, bookings: total }} />
          </Card>

          {duplicates.length > 0 ? (
            <Card title="Gabung duplikat">
              <MergeClientForm
                client={{ id: client.id, nama: client.nama }}
                duplicates={duplicates}
              />
            </Card>
          ) : null}
        </div>
      </div>
    </div>
  );
}
