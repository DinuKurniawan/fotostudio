"use client";

import Link from "next/link";
import { INVOICE_STATUS, rp } from "@/lib/dashboard/format";
import {
  hasInvoiceFilters,
  invoiceFilterQuery,
  type InvoiceFilters,
} from "@/lib/dashboard/invoice-filters";
import { Badge, EmptyState } from "@/components/dashboard/ui";
import { IconFile, IconSearch } from "@/components/dashboard/icons";

export type InvoiceRow = {
  id: string;
  nomor: string;
  bookingKode: string;
  bookingNama: string;
  total: number;
  terbayar: number;
  sisa: number;
  jatuhTempoLabel: string;
  status: string;
  createdAt: string;
};

const SORTS = [
  { value: "createdAt:desc", label: "Terbaru dibuat" },
  { value: "createdAt:asc", label: "Terlama dibuat" },
  { value: "jatuhTempo:asc", label: "Jatuh tempo terdekat" },
  { value: "jatuhTempo:desc", label: "Jatuh tempo terjauh" },
  { value: "total:desc", label: "Nilai tertinggi" },
  { value: "total:asc", label: "Nilai terendah" },
  { value: "nomor:asc", label: "Nomor A–Z" },
];
const inputClass =
  "h-11 w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)";

function statusOf(key: string) {
  return INVOICE_STATUS[key as keyof typeof INVOICE_STATUS] ?? INVOICE_STATUS.DRAFT;
}

export function InvoiceToolbar({
  rows,
  filters,
  total,
  page,
  pageCount,
}: {
  rows: InvoiceRow[];
  filters: InvoiceFilters;
  total: number;
  page: number;
  pageCount: number;
}) {
  const active = hasInvoiceFilters(filters);
  const sortValue = `${filters.urut}:${filters.arah}`;

  return (
    <>
      <form
        method="get"
        action="/dashboard/payments"
        role="search"
        aria-label="Filter invoice"
        className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex h-11 flex-1 items-center">
            <span className="sr-only">Cari invoice</span>
            <IconSearch size={18} className="pointer-events-none absolute left-4 text-(--dash-text-tertiary)" />
            <input
              name="q"
              type="search"
              defaultValue={filters.q}
              maxLength={80}
              placeholder="Nomor invoice, kode booking, atau nama klien…"
              className="h-11 w-full rounded-(--dash-radius-pill) bg-(--dash-surface-muted) pl-11 pr-4 text-[14px] text-(--dash-ink) outline-none placeholder:text-(--dash-text-tertiary) focus:ring-2 focus:ring-(--dash-ink)"
            />
          </label>
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) hover:opacity-90"
          >
            Cari
          </button>
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-(--dash-text-secondary)">
            Status
            <select
              name="status"
              defaultValue={filters.status}
              onChange={(event) => event.currentTarget.form?.requestSubmit()}
              className={inputClass}
            >
              <option value="">Semua</option>
              {Object.entries(INVOICE_STATUS).map(([key, value]) => (
                <option key={key} value={key}>{value.label}</option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-[12px] font-medium text-(--dash-text-secondary)">
            Urutkan
            <select
              name="urut"
              defaultValue={sortValue}
              onChange={(event) => event.currentTarget.form?.requestSubmit()}
              className={inputClass}
            >
              {SORTS.map((sort) => (
                <option key={sort.value} value={sort.value}>{sort.label}</option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap items-end gap-2">
            {active ? (
              <Link
                href="/dashboard/payments"
                className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
              >
                Reset filter
              </Link>
            ) : null}
            <button
              type="submit"
              className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
            >
              Terapkan
            </button>
          </div>
        </div>
      </form>

      <p aria-live="polite" className="text-[13px] text-(--dash-text-secondary)">
        <span className="tabular font-medium text-(--dash-ink)">{total}</span> invoice
        {active ? " cocok dengan filter" : " tercatat"}.
      </p>

      {rows.length === 0 ? (
        <div className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface)">
          <EmptyState
            icon={<IconFile size={32} />}
            title="Tidak ada invoice yang cocok"
            description="Longgarkan filter atau coba kata kunci lain."
            action={
              <Link
                href="/dashboard/payments"
                className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface)"
              >
                Reset filter
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-[20px] border border-(--dash-border) md:block">
            <table className="w-full min-w-[900px] border-collapse text-left">
              <caption className="sr-only">
                Daftar invoice, {total} hasil, diurutkan {SORTS.find((sort) => sort.value === sortValue)?.label ?? "terbaru dibuat"}.
              </caption>
              <thead>
                <tr className="text-[13px] font-medium text-(--dash-text-secondary)">
                  <th scope="col" className="h-11 bg-(--dash-surface-muted) px-4">Invoice</th>
                  <th scope="col" className="h-11 bg-(--dash-surface-muted) px-4">Booking</th>
                  <th scope="col" className="h-11 bg-(--dash-surface-muted) px-4 text-right">Total</th>
                  <th scope="col" className="h-11 bg-(--dash-surface-muted) px-4 text-right">Dibayar</th>
                  <th scope="col" className="h-11 bg-(--dash-surface-muted) px-4 text-right">Sisa</th>
                  <th scope="col" className="h-11 bg-(--dash-surface-muted) px-4">Jatuh tempo</th>
                  <th scope="col" className="h-11 bg-(--dash-surface-muted) px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => {
                  const status = statusOf(row.status);
                  return (
                    <tr
                      key={row.id}
                      className="border-t border-(--dash-border) text-[14px] text-(--dash-ink) hover:bg-(--dash-surface-muted)"
                    >
                      <td className="h-14 px-4">
                        <Link
                          href={`/dashboard/payments/${row.id}`}
                          className="tabular font-medium text-(--dash-brand-700) hover:underline"
                        >
                          {row.nomor}
                        </Link>
                      </td>
                      <td className="h-14 px-4">
                        <Link href={`/dashboard/bookings/${row.bookingKode}`} className="block hover:underline">
                          {row.bookingNama}
                        </Link>
                        <span className="tabular block text-[12px] text-(--dash-text-secondary)">
                          {row.bookingKode}
                        </span>
                      </td>
                      <td className="tabular h-14 px-4 text-right">{rp(row.total)}</td>
                      <td className="tabular h-14 px-4 text-right text-(--dash-text-secondary)">{rp(row.terbayar)}</td>
                      <td className="tabular h-14 px-4 text-right font-medium">{rp(row.sisa)}</td>
                      <td className="tabular h-14 px-4 text-(--dash-text-secondary)">{row.jatuhTempoLabel}</td>
                      <td className="h-14 px-4">
                        <Badge tone={status.tone}>{status.label}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className="flex flex-col gap-3 md:hidden">
            {rows.map((row) => {
              const status = statusOf(row.status);
              return (
                <li key={row.id} className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link
                      href={`/dashboard/payments/${row.id}`}
                      className="tabular font-medium text-(--dash-brand-700)"
                    >
                      {row.nomor}
                    </Link>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                  <p className="mt-2 text-[14px] font-medium text-(--dash-ink)">{row.bookingNama}</p>
                  <p className="tabular text-[13px] text-(--dash-text-secondary)">
                    {row.bookingKode} · jatuh tempo {row.jatuhTempoLabel}
                  </p>
                  <dl className="tabular mt-2 grid grid-cols-3 gap-2 text-[12px]">
                    <div>
                      <dt className="text-(--dash-text-secondary)">Total</dt>
                      <dd className="text-[13px] text-(--dash-ink)">{rp(row.total)}</dd>
                    </div>
                    <div>
                      <dt className="text-(--dash-text-secondary)">Dibayar</dt>
                      <dd className="text-[13px] text-(--dash-ink)">{rp(row.terbayar)}</dd>
                    </div>
                    <div>
                      <dt className="text-(--dash-text-secondary)">Sisa</dt>
                      <dd className="text-[13px] font-medium text-(--dash-ink)">{rp(row.sisa)}</dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ul>

          {pageCount > 1 ? (
            <nav aria-label="Paginasi invoice" className="flex flex-wrap items-center justify-between gap-2">
              {page > 1 ? (
                <Link
                  href={`/dashboard/payments?${invoiceFilterQuery(filters, page - 1)}`}
                  className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink)"
                >
                  ← Sebelumnya
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
              <span className="text-[13px] text-(--dash-text-secondary)">
                Halaman <span className="tabular font-medium text-(--dash-ink)">{page}</span> dari {pageCount}
              </span>
              {page < pageCount ? (
                <Link
                  href={`/dashboard/payments?${invoiceFilterQuery(filters, page + 1)}`}
                  className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink)"
                >
                  Berikutnya →
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
            </nav>
          ) : null}
        </>
      )}
    </>
  );
}
