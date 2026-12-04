import Link from "next/link";
import type { Metadata } from "next";
import { requireScope, listClients } from "@/lib/dashboard/queries";
import { clientFilterQuery, parseClientFilters } from "@/lib/dashboard/client-filters";
import { formatDate, initials, avatarTint, rp } from "@/lib/dashboard/format";
import { Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconDownload, IconPlus, IconSearch, IconUsers } from "@/components/dashboard/icons";
import { BulkClientForm } from "./bulk-client-form";

export const instant = false;

export const metadata: Metadata = { title: "Klien — Lenscraft" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ClientsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireScope("clients");
  const filters = parseClientFilters(await searchParams);
  const { clients, total, page, pages } = await listClients(filters);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Klien"
        description={
          filters.q
            ? `${total} hasil untuk “${filters.q}”.`
            : `${total} klien tersimpan.`
        }
        actions={
          <>
            <Link
              href="/dashboard/clients/baru"
              className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted)"
            >
              <IconPlus size={16} />
              Tambah klien
            </Link>
            <a
              href={`/api/dashboard/clients-export?${clientFilterQuery(filters, 1)}`}
              className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted)"
            >
              <IconDownload size={16} />
              Export CSV
            </a>
            <Link
              href="/dashboard/bookings/baru"
              className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface) hover:opacity-90"
            >
              <IconPlus size={16} />
              Booking baru
            </Link>
          </>
        }
      />

      <form
        method="get"
        action="/dashboard/clients"
        role="search"
        aria-label="Cari klien"
        className="flex flex-col gap-3 rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-4 sm:flex-row"
      >
        <label className="relative flex h-11 flex-1 items-center">
          <span className="sr-only">Cari klien</span>
          <IconSearch size={18} className="pointer-events-none absolute left-4 text-(--dash-text-tertiary)" />
          <input
            name="q"
            type="search"
            defaultValue={filters.q}
            maxLength={80}
            placeholder="Nama, email, atau WhatsApp…"
            className="h-11 w-full rounded-(--dash-radius-pill) bg-(--dash-surface-muted) pl-11 pr-4 text-[14px] text-(--dash-ink) outline-none placeholder:text-(--dash-text-tertiary) focus:ring-2 focus:ring-(--dash-ink)"
          />
        </label>
        <button
          type="submit"
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) hover:opacity-90"
        >
          Cari
        </button>
        {filters.q ? (
          <Link
            href="/dashboard/clients"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-(--dash-radius-pill) px-4 text-[14px] font-medium text-(--dash-text-secondary) hover:text-(--dash-ink)"
          >
            Reset
          </Link>
        ) : null}
      </form>

      {total === 0 ? (
        <Card>
          {filters.q ? (
            <EmptyState
              icon={<IconSearch size={24} />}
              title="Tidak ada klien cocok"
              description={`Tidak ada nama, email, atau WhatsApp yang mengandung “${filters.q}”.`}
              action={
                <Link
                  href="/dashboard/clients"
                  className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface)"
                >
                  Reset pencarian
                </Link>
              }
            />
          ) : (
            <EmptyState
              icon={<IconUsers size={24} />}
              title="Belum ada klien"
              description="Klien dibuat otomatis begitu booking pertama dari situs atau input manual masuk."
              action={
                <div className="flex flex-col items-center gap-1">
                  <Link
                    href="/dashboard/bookings/baru"
                    className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface)"
                  >
                    <IconPlus size={16} />
                    Buat booking pertama
                  </Link>
                  <Link
                    href="/dashboard/clients/baru"
                    className="inline-flex h-11 items-center rounded-(--dash-radius-pill) px-5 text-[13px] font-medium text-(--dash-text-secondary) hover:text-(--dash-ink)"
                  >
                    atau tambah klien manual
                  </Link>
                </div>
              }
            />
          )}
        </Card>
      ) : (
        <>
          <BulkClientForm>
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {clients.map((client) => {
                const paid = client.bookings.reduce(
                  (sum, booking) => sum + booking.payments.reduce((inner, payment) => inner + payment.jumlah, 0),
                  0,
                );
                const lastBooking = client.bookings.reduce<Date | null>(
                  (latest, booking) => (!latest || booking.tanggal > latest ? booking.tanggal : latest),
                  null,
                );
                return (
                  <div
                    key={client.id}
                    className="relative rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) shadow-(--dash-shadow-sm)"
                  >
                    <Link
                      href={`/dashboard/clients/${client.id}`}
                      className="block rounded-(--dash-radius-card) p-5 pr-14 transition-colors hover:bg-(--dash-surface-muted)"
                    >
                      <div className="flex items-center gap-3">
                        <span aria-hidden="true" className="grid size-11 place-items-center rounded-full text-[14px] font-semibold text-(--dash-ink)" style={{ background: avatarTint(client.nama) }}>
                          {initials(client.nama)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[15px] font-medium text-(--dash-ink)">{client.nama}</p>
                          <p className="truncate text-[12px] text-(--dash-text-secondary)">{client.email}</p>
                        </div>
                      </div>
                      <dl className="mt-4 grid grid-cols-2 gap-3 text-[13px]">
                        <div>
                          <dt className="text-(--dash-text-secondary)">Booking</dt>
                          <dd className="tabular mt-0.5 font-medium text-(--dash-ink)">{client._count.bookings}</dd>
                        </div>
                        <div>
                          <dt className="text-(--dash-text-secondary)">WhatsApp</dt>
                          <dd className="mt-0.5 text-(--dash-ink)">{client.whatsapp}</dd>
                        </div>
                        <div className="col-span-2">
                          <dt className="text-(--dash-text-secondary)">Total terbayar</dt>
                          <dd className="tabular mt-0.5 font-medium text-(--dash-ink)">{rp(paid)}</dd>
                        </div>
                      </dl>
                      {client.tags.length > 0 ? (
                        <ul aria-label="Tag klien" className="mt-3 flex flex-wrap gap-1.5">
                          {client.tags.slice(0, 3).map((tag) => (
                            <li key={tag} className="rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-2 py-0.5 text-[11px] text-(--dash-text-secondary)">
                              {tag}
                            </li>
                          ))}
                          {client.tags.length > 3 ? (
                            <li className="px-1 text-[11px] text-(--dash-text-tertiary)">+{client.tags.length - 3}</li>
                          ) : null}
                        </ul>
                      ) : null}
                      <p className="mt-3 border-t border-(--dash-border) pt-3 text-[12px] text-(--dash-text-tertiary)">
                        {lastBooking ? `Booking terakhir ${formatDate(lastBooking)}` : "Belum ada booking"}
                      </p>
                    </Link>
                    <label className="absolute right-2 top-2 grid size-11 cursor-pointer place-items-center rounded-full hover:bg-(--dash-surface-muted)">
                      <span className="sr-only">Pilih {client.nama}</span>
                      <input type="checkbox" name="id" value={client.id} className="size-5" style={{ accentColor: "var(--dash-ink)" }} />
                    </label>
                  </div>
                );
              })}
            </div>
          </BulkClientForm>

          {pages > 1 ? (
            <nav aria-label="Halaman klien" className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13px] text-(--dash-text-secondary)">
                Halaman {page} dari {pages}
              </p>
              <div className="flex items-center gap-2">
                {page > 1 ? (
                  <Link
                    href={`/dashboard/clients?${clientFilterQuery(filters, page - 1)}`}
                    className="inline-flex h-11 items-center rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted)"
                  >
                    Sebelumnya
                  </Link>
                ) : (
                  <span aria-disabled="true" className="inline-flex h-11 items-center rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-text-tertiary)">
                    Sebelumnya
                  </span>
                )}
                {page < pages ? (
                  <Link
                    href={`/dashboard/clients?${clientFilterQuery(filters, page + 1)}`}
                    className="inline-flex h-11 items-center rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted)"
                  >
                    Berikutnya
                  </Link>
                ) : (
                  <span aria-disabled="true" className="inline-flex h-11 items-center rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-text-tertiary)">
                    Berikutnya
                  </span>
                )}
              </div>
            </nav>
          ) : null}
        </>
      )}
    </div>
  );
}
