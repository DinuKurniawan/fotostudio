"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import {
  BOOKING_STATUS,
  INVOICE_STATUS,
  PAYMENT_STATUS,
  categoryMeta,
  formatDate,
  rp,
} from "@/lib/dashboard/format";
import {
  hasBookingFilters,
  bookingFilterQuery,
  type BookingFilters,
} from "@/lib/dashboard/booking-filters";
import { ROOMS } from "@/lib/booking";
import { Badge, EmptyState, StatusDot } from "@/components/dashboard/ui";
import { IconDownload, IconList, IconSearch } from "@/components/dashboard/icons";
import { bulkSetBookingStatus } from "@/lib/dashboard/actions";
import { RowActions } from "./row-actions";

export type BookingRow = {
  id: string;
  kode: string;
  nama: string;
  email: string;
  whatsapp: string;
  paketNama: string;
  kategori: string;
  tanggal: string;
  waktu: string;
  ruang: string;
  total: number;
  status: string;
  paymentStatus: string;
  createdAt: string;
  invoice: { id: string; nomor: string; status: string; jatuhTempo: string } | null;
};

type Summary = { count: number; value: number; dp: number; paid: number; outstanding: number };

const TABS = ["ALL", ...Object.keys(BOOKING_STATUS)] as const;

const SORTS = [
  { value: "createdAt:desc", label: "Terbaru dibuat" },
  { value: "createdAt:asc", label: "Terlama dibuat" },
  { value: "tanggal:asc", label: "Sesi terdekat" },
  { value: "tanggal:desc", label: "Sesi terbaru" },
  { value: "total:desc", label: "Nilai tertinggi" },
  { value: "total:asc", label: "Nilai terendah" },
  { value: "nama:asc", label: "Nama A–Z" },
];

const inputClass =
  "h-11 w-full rounded-(--dash-radius-inner) border border-(--dash-border) bg-(--dash-surface) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)";
const labelClass = "flex flex-col gap-1.5 text-[12px] font-medium text-(--dash-text-secondary)";

export function BookingToolbar({
  bookings,
  counts,
  filters,
  pageCount,
  summary,
  categories,
}: {
  bookings: BookingRow[];
  counts: Record<string, number>;
  filters: BookingFilters;
  pageCount: number;
  summary: Summary;
  categories: { slug: string; nama: string }[];
}) {
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkState, bulkAction, bulkPending] = useActionState(bulkSetBookingStatus, {});

  // Filters can change without this component unmounting; ignore codes that are
  // no longer on the page so the counter and the submitted set agree.
  const selectedCodes = selected.filter((kode) => bookings.some((booking) => booking.kode === kode));
  const active = hasBookingFilters(filters);
  const allSelected = bookings.length > 0 && bookings.every((booking) => selectedCodes.includes(booking.kode));
  const exportHref = `/api/dashboard/bookings-export?${bookingFilterQuery(filters, 1)}`;

  const applyNow = (event: React.ChangeEvent<HTMLSelectElement>) => {
    event.currentTarget.form?.requestSubmit();
  };

  const toggle = (kode: string) => {
    setSelected((current) =>
      current.includes(kode) ? current.filter((item) => item !== kode) : [...current, kode],
    );
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter status booking">
        {TABS.map((item) => {
          const pressed = (item === "ALL" && !filters.status) || item === filters.status;
          const label = item === "ALL" ? "Semua" : BOOKING_STATUS[item as keyof typeof BOOKING_STATUS].label;
          const count = counts[item] ?? 0;
          return (
            <Link
              key={item}
              href={`/dashboard/bookings?${bookingFilterQuery({ ...filters, status: item === "ALL" ? "" : item }, 1)}`}
              aria-current={pressed ? "page" : undefined}
              className={`inline-flex h-9 items-center gap-2 rounded-(--dash-radius-pill) px-3.5 text-[13px] font-medium transition-colors ${
                pressed
                  ? "bg-(--dash-ink) text-(--dash-surface)"
                  : "bg-(--dash-surface-muted) text-(--dash-text-secondary) hover:text-(--dash-ink)"
              }`}
            >
              {label}
              <span className={`tabular rounded-(--dash-radius-pill) px-1.5 text-[11px] ${pressed ? "bg-white/20" : "bg-(--dash-surface)"}`}>
                {count}
              </span>
            </Link>
          );
        })}
      </div>

      <form
        method="get"
        action="/dashboard/bookings"
        role="search"
        aria-label="Filter booking"
        className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-4"
      >
        {filters.status ? <input type="hidden" name="status" value={filters.status} /> : null}

        <div className="flex flex-col gap-3 sm:flex-row">
          <label className="relative flex h-11 flex-1 items-center">
            <span className="sr-only">Cari booking</span>
            <IconSearch size={18} className="pointer-events-none absolute left-4 text-(--dash-text-tertiary)" />
            <input
              name="q"
              type="search"
              defaultValue={filters.q}
              maxLength={80}
              placeholder="Kode, nama, email, WhatsApp, paket, invoice, catatan…"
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

        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
          <label className={labelClass}>
            Pembayaran
            <select name="bayar" defaultValue={filters.bayar} onChange={applyNow} className={inputClass}>
              <option value="">Semua</option>
              {Object.entries(PAYMENT_STATUS).map(([key, value]) => (
                <option key={key} value={key}>{value.label}</option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Kategori
            <select name="kategori" defaultValue={filters.kategori} onChange={applyNow} className={inputClass}>
              <option value="">Semua</option>
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>{category.nama}</option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Ruang
            <select name="ruang" defaultValue={filters.ruang} onChange={applyNow} className={inputClass}>
              <option value="">Semua</option>
              {ROOMS.map((room) => (
                <option key={room.id} value={room.id}>{room.nama}</option>
              ))}
            </select>
          </label>

          <label className={labelClass}>
            Tagihan
            <select name="tagihan" defaultValue={filters.tagihan} onChange={applyNow} className={inputClass}>
              <option value="">Semua</option>
              <option value="tanpa">Belum ada invoice</option>
              <option value="aktif">Invoice belum lunas</option>
              <option value="telat">Lewat jatuh tempo</option>
            </select>
          </label>

          <label className={labelClass}>
            Sesi dari
            <input type="date" name="dari" defaultValue={filters.dari} className={inputClass} />
          </label>

          <label className={labelClass}>
            Sesi sampai
            <input type="date" name="sampai" defaultValue={filters.sampai} className={inputClass} />
          </label>
        </div>

        <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
          <label className={`${labelClass} w-full max-w-[240px]`}>
            Urutkan
            <select
              name="urut"
              defaultValue={`${filters.urut}:${filters.arah}`}
              onChange={applyNow}
              className={inputClass}
            >
              {SORTS.map((sort) => (
                <option key={sort.value} value={sort.value}>{sort.label}</option>
              ))}
            </select>
          </label>

          <div className="flex flex-wrap items-center gap-2">
            {active ? (
              <Link
                href="/dashboard/bookings"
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
            {summary.count > 0 ? (
              <a
                href={exportHref}
                className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface) hover:opacity-90"
              >
                <IconDownload size={14} />
                Ekspor CSV
              </a>
            ) : null}
          </div>
        </div>
      </form>

      <p aria-live="polite" className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-(--dash-text-secondary)">
        <span>
          <span className="tabular font-medium text-(--dash-ink)">{summary.count}</span> booking
        </span>
        <span aria-hidden="true">·</span>
        <span>Nilai <span className="tabular font-medium text-(--dash-ink)">{rp(summary.value)}</span></span>
        <span aria-hidden="true">·</span>
        <span>Terbayar <span className="tabular font-medium text-(--dash-ink)">{rp(summary.paid)}</span></span>
        <span aria-hidden="true">·</span>
        <span>Sisa <span className="tabular font-medium text-(--dash-ink)">{rp(summary.outstanding)}</span></span>
      </p>

      {bookings.length === 0 ? (
        <div className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface)">
          <EmptyState
            icon={<IconList size={32} />}
            title={active ? "Tidak ada booking yang cocok" : "Belum ada booking"}
            description={
              active
                ? "Longgarkan filter atau coba kata kunci lain."
                : "Booking dari situs akan muncul di sini. Kamu juga bisa menambahkannya manual."
            }
            action={
              active ? (
                <Link
                  href="/dashboard/bookings"
                  className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface)"
                >
                  Reset filter
                </Link>
              ) : (
                <Link
                  href="/dashboard/bookings/baru"
                  className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface)"
                >
                  Buat booking manual
                </Link>
              )
            }
          />
        </div>
      ) : (
        <>
          <form
            id="booking-bulk-form"
            action={bulkAction}
            className="flex flex-wrap items-center gap-2 rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) px-4 py-3"
          >
            <span className="text-[13px] text-(--dash-text-secondary)">
              <span className="tabular font-medium text-(--dash-ink)">{selectedCodes.length}</span> dipilih
            </span>
            <label className="sr-only" htmlFor="bulk-status">Status tujuan</label>
            <select id="bulk-status" name="status" defaultValue="CONFIRMED" className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3 text-[13px] text-(--dash-ink)">
              <option value="CONFIRMED">Konfirmasi</option>
              <option value="COMPLETED">Tandai selesai</option>
              <option value="CANCELLED">Batalkan</option>
            </select>
            <button
              type="submit"
              disabled={bulkPending || selectedCodes.length === 0}
              className="inline-flex h-9 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface) disabled:opacity-50"
            >
              {bulkPending ? "Memproses…" : "Terapkan ke pilihan"}
            </button>
            {bulkState.error ? (
              <span role="alert" className="text-[12px] text-(--dash-danger-text)">{bulkState.error}</span>
            ) : null}
            {bulkState.ok ? (
              <span role="status" className="text-[12px] text-(--dash-success-text)">{bulkState.ok}</span>
            ) : null}
          </form>

          <div className="hidden max-h-[70vh] overflow-auto rounded-[20px] border border-(--dash-border) md:block">
            <table className="w-full min-w-[960px] border-collapse text-left">
              <caption className="sr-only">
                Daftar booking, {summary.count} hasil, diurutkan {SORTS.find((sort) => sort.value === `${filters.urut}:${filters.arah}`)?.label ?? "terbaru dibuat"}.
              </caption>
              <thead>
                <tr className="text-[13px] font-medium text-(--dash-text-secondary)">
                  <th scope="col" className="sticky top-0 z-10 h-11 w-10 bg-(--dash-surface-muted) px-3">
                    <input
                      type="checkbox"
                      aria-label="Pilih semua booking di halaman ini"
                      checked={allSelected}
                      onChange={() =>
                        setSelected(allSelected ? [] : bookings.map((booking) => booking.kode))
                      }
                      className="size-4 accent-(--dash-ink)"
                    />
                  </th>
                  <th scope="col" className="sticky top-0 z-10 h-11 bg-(--dash-surface-muted) px-3">Kode</th>
                  <th scope="col" className="sticky top-0 z-10 h-11 bg-(--dash-surface-muted) px-3">Layanan</th>
                  <th scope="col" className="sticky top-0 z-10 h-11 bg-(--dash-surface-muted) px-3">Klien</th>
                  <th scope="col" className="sticky top-0 z-10 h-11 bg-(--dash-surface-muted) px-3">Sesi</th>
                  <th scope="col" className="sticky top-0 z-10 h-11 bg-(--dash-surface-muted) px-3 text-right">Nilai</th>
                  <th scope="col" className="sticky top-0 z-10 h-11 bg-(--dash-surface-muted) px-3">Pembayaran</th>
                  <th scope="col" className="sticky top-0 z-10 h-11 bg-(--dash-surface-muted) px-3">Status</th>
                  <th scope="col" className="sticky top-0 z-10 h-11 bg-(--dash-surface-muted) px-3">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => {
                  const status = BOOKING_STATUS[booking.status as keyof typeof BOOKING_STATUS];
                  const payment = PAYMENT_STATUS[booking.paymentStatus as keyof typeof PAYMENT_STATUS];
                  const invoice = booking.invoice
                    ? INVOICE_STATUS[booking.invoice.status as keyof typeof INVOICE_STATUS]
                    : null;
                  const category = categoryMeta(booking.kategori);
                  const room = ROOMS.find((item) => item.id === booking.ruang)?.nama ?? booking.ruang;
                  return (
                    <tr key={booking.id} className="border-t border-(--dash-border) text-[14px] text-(--dash-ink) hover:bg-(--dash-surface-muted)">
                      <td className="h-[64px] px-3">
                        <input
                          type="checkbox"
                          form="booking-bulk-form"
                          name="kode"
                          value={booking.kode}
                          aria-label={`Pilih ${booking.kode}`}
                          checked={selectedCodes.includes(booking.kode)}
                          onChange={() => toggle(booking.kode)}
                          className="size-4 accent-(--dash-ink)"
                        />
                      </td>
                      <td className="h-[64px] px-3">
                        <Link href={`/dashboard/bookings/${booking.kode}`} className="tabular font-medium text-(--dash-brand-700) hover:underline">
                          {booking.kode}
                        </Link>
                      </td>
                      <td className="h-[64px] px-3">
                        <span className="flex items-center gap-2">
                          <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full text-[10px] font-semibold text-white" style={{ background: category.color }}>
                            {category.initial}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate">{booking.paketNama}</span>
                            <span className="block text-[12px] text-(--dash-text-secondary)">{room}</span>
                          </span>
                        </span>
                      </td>
                      <td className="h-[64px] px-3">
                        <span className="block max-w-[180px] truncate">{booking.nama}</span>
                        <span className="block max-w-[180px] truncate text-[12px] text-(--dash-text-secondary)">{booking.whatsapp}</span>
                      </td>
                      <td className="tabular h-[64px] px-3 text-(--dash-text-secondary)">
                        <span className="block">{formatDate(booking.tanggal)} · {booking.waktu}</span>
                        <span className="block text-[12px] text-(--dash-text-tertiary)">Dibuat {formatDate(booking.createdAt)}</span>
                      </td>
                      <td className="tabular h-[64px] px-3 text-right">{rp(booking.total)}</td>
                      <td className="h-[64px] px-3">
                        <StatusDot tone={payment.tone}>{payment.label}</StatusDot>
                        {booking.invoice ? (
                          <Link
                            href={`/dashboard/payments/${booking.invoice.id}`}
                            className={`mt-1 block text-[11px] hover:underline ${
                              invoice?.tone === "danger" ? "text-(--dash-danger-text)" : "text-(--dash-text-secondary)"
                            }`}
                          >
                            {invoice?.label} · {booking.invoice.nomor}
                          </Link>
                        ) : (
                          <span className="mt-1 block text-[11px] text-(--dash-text-secondary)">Tanpa invoice</span>
                        )}
                      </td>
                      <td className="h-[64px] px-3">
                        <Badge tone={status.tone}>{status.label}</Badge>
                      </td>
                      <td className="h-[64px] px-3">
                        <RowActions booking={booking} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className="flex flex-col gap-3 md:hidden">
            {bookings.map((booking) => {
              const status = BOOKING_STATUS[booking.status as keyof typeof BOOKING_STATUS];
              const payment = PAYMENT_STATUS[booking.paymentStatus as keyof typeof PAYMENT_STATUS];
              const invoice = booking.invoice
                ? INVOICE_STATUS[booking.invoice.status as keyof typeof INVOICE_STATUS]
                : null;
              const room = ROOMS.find((item) => item.id === booking.ruang)?.nama ?? booking.ruang;
              return (
                <li key={booking.id} className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-4">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        form="booking-bulk-form"
                        name="kode"
                        value={booking.kode}
                        aria-label={`Pilih ${booking.kode}`}
                        checked={selectedCodes.includes(booking.kode)}
                        onChange={() => toggle(booking.kode)}
                        className="size-4 accent-(--dash-ink)"
                      />
                      <Link href={`/dashboard/bookings/${booking.kode}`} className="tabular font-medium text-(--dash-brand-700)">
                        {booking.kode}
                      </Link>
                    </span>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                  <p className="mt-2 text-[14px] font-medium text-(--dash-ink)">{booking.nama}</p>
                  <p className="text-[13px] text-(--dash-text-secondary)">{booking.paketNama} · {room}</p>
                  <p className="tabular mt-2 text-[13px] text-(--dash-text-secondary)">
                    {formatDate(booking.tanggal)} · {booking.waktu} · {rp(booking.total)}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <StatusDot tone={payment.tone}>{payment.label}</StatusDot>
                    {booking.invoice ? (
                      <Link href={`/dashboard/payments/${booking.invoice.id}`}>
                        <Badge tone={invoice?.tone ?? "neutral"}>
                          {invoice?.label} · {booking.invoice.nomor}
                        </Badge>
                      </Link>
                    ) : (
                      <span className="text-[12px] text-(--dash-text-tertiary)">Tanpa invoice</span>
                    )}
                  </div>
                  <p className="mt-1 text-[12px] text-(--dash-text-tertiary)">Dibuat {formatDate(booking.createdAt)}</p>
                  <div className="mt-3 border-t border-(--dash-border) pt-3">
                    <RowActions booking={booking} />
                  </div>
                </li>
              );
            })}
          </ul>

          {pageCount > 1 ? (
            <nav aria-label="Paginasi booking" className="flex flex-wrap items-center justify-between gap-2">
              {filters.page > 1 ? (
                <Link
                  href={`/dashboard/bookings?${bookingFilterQuery(filters, filters.page - 1)}`}
                  className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink)"
                >
                  ← Sebelumnya
                </Link>
              ) : (
                <span aria-hidden="true" />
              )}
              <span className="text-[13px] text-(--dash-text-secondary)">
                Halaman <span className="tabular font-medium text-(--dash-ink)">{filters.page}</span> dari {pageCount}
              </span>
              {filters.page < pageCount ? (
                <Link
                  href={`/dashboard/bookings?${bookingFilterQuery(filters, filters.page + 1)}`}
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
