"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BOOKING_STATUS, PAYMENT_STATUS, rp, formatDate, categoryMeta } from "@/lib/dashboard/format";
import { Badge, EmptyState, StatusDot } from "@/components/dashboard/ui";
import { IconList, IconSearch } from "@/components/dashboard/icons";

type BookingRow = {
  id: string;
  kode: string;
  nama: string;
  paketNama: string;
  kategori: string;
  tanggal: string;
  waktu: string;
  ruang: string;
  total: number;
  status: keyof typeof BOOKING_STATUS;
  paymentStatus: keyof typeof PAYMENT_STATUS;
};

const TABS = ["ALL", ...Object.keys(BOOKING_STATUS)] as const;

/** Rows cross the server→client boundary as plain JSON: dates are pre-formatted
 *  on the server so no Date object has to be serialised. */
export function BookingToolbar({ bookings, counts }: { bookings: BookingRow[]; counts: Record<string, number> }) {
  const [tab, setTab] = useState<(typeof TABS)[number]>("ALL");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return bookings.filter((booking) => {
      if (tab !== "ALL" && booking.status !== tab) return false;
      if (!needle) return true;
      return (
        booking.kode.toLowerCase().includes(needle) ||
        booking.nama.toLowerCase().includes(needle) ||
        booking.paketNama.toLowerCase().includes(needle)
      );
    });
  }, [bookings, tab, query]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter status booking">
        {TABS.map((item) => {
          const active = tab === item;
          const label = item === "ALL" ? "Semua" : BOOKING_STATUS[item as keyof typeof BOOKING_STATUS].label;
          const count = item === "ALL" ? bookings.length : (counts[item] ?? 0);
          return (
            <button
              key={item}
              type="button"
              aria-pressed={active}
              onClick={() => setTab(item)}
              className={`inline-flex h-9 items-center gap-2 rounded-(--dash-radius-pill) px-3.5 text-[13px] font-medium transition-colors ${
                active ? "bg-(--dash-ink) text-(--dash-surface)" : "bg-(--dash-surface-muted) text-(--dash-text-secondary) hover:text-(--dash-ink)"
              }`}
            >
              {label}
              <span className={`tabular rounded-(--dash-radius-pill) px-1.5 text-[11px] ${active ? "bg-white/20" : "bg-(--dash-surface)"}`}>
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="relative flex h-11 flex-1 items-center">
          <span className="sr-only">Cari booking</span>
          <IconSearch size={18} className="pointer-events-none absolute left-4 text-(--dash-text-tertiary)" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari kode, nama klien, atau paket…"
            className="h-11 w-full rounded-(--dash-radius-pill) bg-(--dash-surface-muted) pl-11 pr-4 text-[14px] text-(--dash-ink) outline-none placeholder:text-(--dash-text-tertiary) focus:ring-2 focus:ring-(--dash-ink)"
          />
        </label>
        <p className="text-[13px] text-(--dash-text-secondary)">
          <span className="tabular font-medium text-(--dash-ink)">{rows.length}</span> dari {bookings.length} booking
        </p>
      </div>

      {rows.length === 0 ? (
        <div className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface)">
          <EmptyState
            icon={<IconList size={32} />}
            title={bookings.length === 0 ? "Belum ada booking" : "Tidak ada booking yang cocok"}
            description={
              bookings.length === 0
                ? "Booking dari situs akan muncul di sini. Kamu juga bisa menambahkannya manual."
                : "Coba kata kunci lain atau reset filter status."
            }
            action={
              bookings.length === 0 ? (
                <Link href="/dashboard/bookings/baru" className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface)">
                  Buat booking manual
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setTab("ALL");
                    setQuery("");
                  }}
                  className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink)"
                >
                  Reset filter
                </button>
              )
            }
          />
        </div>
      ) : (
        <>
          <div className="hidden overflow-hidden rounded-[20px] border border-(--dash-border) md:block">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-(--dash-surface-muted) text-[13px] font-medium text-(--dash-text-secondary)">
                  <th scope="col" className="h-11 px-4">Kode</th>
                  <th scope="col" className="h-11 px-4">Layanan</th>
                  <th scope="col" className="h-11 px-4">Klien</th>
                  <th scope="col" className="h-11 px-4">Tanggal sesi</th>
                  <th scope="col" className="h-11 px-4 text-right">Nilai</th>
                  <th scope="col" className="h-11 px-4">Pembayaran</th>
                  <th scope="col" className="h-11 px-4">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((booking) => {
                  const status = BOOKING_STATUS[booking.status];
                  const payment = PAYMENT_STATUS[booking.paymentStatus];
                  const category = categoryMeta(booking.kategori);
                  return (
                    <tr key={booking.id} className="border-t border-(--dash-border) text-[14px] text-(--dash-ink) hover:bg-(--dash-surface-muted)">
                      <td className="h-[60px] px-4">
                        <Link href={`/dashboard/bookings/${booking.kode}`} className="tabular font-medium text-(--dash-brand-700) hover:underline">
                          {booking.kode}
                        </Link>
                      </td>
                      <td className="h-[60px] px-4">
                        <span className="inline-flex items-center gap-2">
                          <span aria-hidden="true" className="grid size-6 place-items-center rounded-full text-[10px] font-semibold text-white" style={{ background: category.color }}>
                            {category.initial}
                          </span>
                          <span className="truncate">{booking.paketNama}</span>
                        </span>
                      </td>
                      <td className="h-[60px] px-4">{booking.nama}</td>
                      <td className="tabular h-[60px] px-4 text-(--dash-text-secondary)">
                        {formatDate(booking.tanggal)} · {booking.waktu}
                      </td>
                      <td className="tabular h-[60px] px-4 text-right">{rp(booking.total)}</td>
                      <td className="h-[60px] px-4">
                        <StatusDot tone={payment.tone}>{payment.label}</StatusDot>
                      </td>
                      <td className="h-[60px] px-4">
                        <Badge tone={status.tone}>{status.label}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <ul className="flex flex-col gap-3 md:hidden">
            {rows.map((booking) => {
              const status = BOOKING_STATUS[booking.status];
              return (
                <li key={booking.id} className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-4">
                  <div className="flex items-start justify-between gap-3">
                    <Link href={`/dashboard/bookings/${booking.kode}`} className="tabular font-medium text-(--dash-brand-700)">
                      {booking.kode}
                    </Link>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                  <p className="mt-2 text-[14px] font-medium text-(--dash-ink)">{booking.nama}</p>
                  <p className="text-[13px] text-(--dash-text-secondary)">{booking.paketNama}</p>
                  <p className="tabular mt-2 text-[13px] text-(--dash-text-secondary)">
                    {formatDate(booking.tanggal)} · {booking.waktu} · {rp(booking.total)}
                  </p>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </>
  );
}
