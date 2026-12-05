import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import {
  requireScope,
  listInvoicePage,
  listUninvoicedBookings,
  getReceivablesSummary,
} from "@/lib/dashboard/queries";
import { parseInvoiceFilters } from "@/lib/dashboard/invoice-filters";
import { formatDate, rp } from "@/lib/dashboard/format";
import { invoiceRemaining, effectiveInvoiceStatus } from "@/lib/dashboard/receivables";
import { Card, EmptyState, PageHeader, StatCard } from "@/components/dashboard/ui";
import { IconClock, IconFile, IconMoney, IconPlus } from "@/components/dashboard/icons";
import { InvoiceCreateButton } from "./invoice-create";
import { InvoiceToolbar } from "./toolbar";

export const instant = false;

export const metadata: Metadata = {
  title: "Pembayaran & Invoice — Lenscraft",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function PaymentsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={<PaymentsSkeleton />}>
      <PaymentsBody searchParams={searchParams} />
    </Suspense>
  );
}

async function PaymentsBody({ searchParams }: { searchParams: SearchParams }) {
  await requireScope("payments");
  const filters = parseInvoiceFilters(await searchParams);
  const now = new Date();
  const [page, uninvoiced, summary] = await Promise.all([
    listInvoicePage(filters, now),
    listUninvoicedBookings(),
    getReceivablesSummary(now),
  ]);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Pembayaran & Invoice"
        description="Tagihan per booking, status, dan jatuh tempo. Filter tersimpan di URL."
        actions={
          uninvoiced.total > 0 ? (
            <a
              href="#buat-invoice"
              className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface) hover:opacity-90"
            >
              <IconPlus size={16} />
              Buat invoice
            </a>
          ) : undefined
        }
      />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total piutang" value={rp(summary.outstanding)} highlight icon={<IconMoney />} />
        <StatCard label="Invoice tercatat" value={String(summary.invoiceCount)} icon={<IconFile />} />
        <StatCard label="Lewat jatuh tempo" value={String(summary.overdueCount)} icon={<IconClock />} />
      </div>

      {summary.aging.total > 0 ? (
        <Card title="Umur piutang" subtitle="Sisa tagihan invoice yang belum lunas">
          <dl className="grid gap-3 sm:grid-cols-4">
            {[
              { label: "Belum jatuh tempo", value: summary.aging.current },
              { label: "Lewat 1–30 hari", value: summary.aging.days30 },
              { label: "Lewat 31–60 hari", value: summary.aging.days60 },
              { label: "Lewat 60 hari", value: summary.aging.older },
            ].map((bucket) => (
              <div key={bucket.label} className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-3">
                <dt className="text-[12px] text-(--dash-text-secondary)">{bucket.label}</dt>
                <dd className="tabular mt-1 text-[16px] font-semibold text-(--dash-ink)">{rp(bucket.value)}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ) : null}

      {uninvoiced.total > 0 ? (
        <div id="buat-invoice" className="scroll-mt-24">
          <Card
            title="Belum dibuatkan invoice"
            subtitle={
              uninvoiced.total > uninvoiced.rows.length
                ? `${uninvoiced.rows.length} terbaru dari ${uninvoiced.total} booking aktif tanpa tagihan`
                : `${uninvoiced.total} booking aktif tanpa tagihan`
            }
          >
            <ul className="divide-y divide-(--dash-border)">
              {uninvoiced.rows.map((booking) => (
                <li key={booking.kode} className="flex flex-wrap items-center gap-3 py-3">
                  <Link
                    href={`/dashboard/bookings/${booking.kode}`}
                    className="tabular w-28 text-[13px] font-medium text-(--dash-brand-700) hover:underline"
                  >
                    {booking.kode}
                  </Link>
                  <span className="min-w-0 flex-1 truncate text-[13px] text-(--dash-text-secondary)">
                    {booking.nama}
                  </span>
                  <span className="tabular text-[14px] text-(--dash-ink)">{rp(booking.total)}</span>
                  <InvoiceCreateButton kode={booking.kode} />
                </li>
              ))}
            </ul>
          </Card>
        </div>
      ) : null}

      {page.total === 0 && !filters.q && !filters.status ? (
        <Card>
          <EmptyState
            icon={<IconMoney size={32} />}
            title="Belum ada invoice"
            description={
              uninvoiced.total > 0
                ? "Pilih booking aktif di atas untuk membuat invoice pertamanya."
                : "Invoice muncul di sini setelah booking aktif dibuat untuknya."
            }
            action={
              uninvoiced.total === 0 ? (
                <Link
                  href="/dashboard/bookings"
                  className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface)"
                >
                  Lihat booking
                </Link>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <InvoiceToolbar
          rows={page.rows.map((row) => ({
            id: row.id,
            nomor: row.nomor,
            bookingKode: row.booking.kode,
            bookingNama: row.booking.nama,
            total: row.total,
            terbayar: row.terbayar,
            sisa: invoiceRemaining(row),
            jatuhTempoLabel: formatDate(row.jatuhTempo),
            status: effectiveInvoiceStatus(row.status, row.jatuhTempo, now),
            createdAt: row.createdAt.toISOString(),
          }))}
          filters={filters}
          total={page.total}
          page={page.page}
          pageCount={page.pageCount}
        />
      )}
    </div>
  );
}

function PaymentsSkeleton() {
  return (
    <div className="flex flex-col gap-5" aria-busy="true">
      <span role="status" className="sr-only">Memuat invoice…</span>
      <div aria-hidden="true" className="animate-pulse">
        <div className="h-10 w-72 max-w-full rounded bg-(--dash-surface-muted)" />
        <div className="mt-2 h-4 w-96 max-w-full rounded bg-(--dash-surface-muted)" />
        <div className="mt-6 h-11 w-full rounded-(--dash-radius-pill) bg-(--dash-surface-muted)" />
        <div className="mt-3 h-[420px] rounded-[20px] bg-(--dash-surface-muted)" />
      </div>
    </div>
  );
}
