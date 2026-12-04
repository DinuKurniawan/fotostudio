import Link from "next/link";
import { requireScope, listInvoices, listUninvoicedBookings } from "@/lib/dashboard/queries";
import { INVOICE_STATUS, formatDate, rp } from "@/lib/dashboard/format";
import { invoiceAging } from "@/lib/dashboard/receivables";
import { Badge, Card, EmptyState, PageHeader, StatCard } from "@/components/dashboard/ui";
import { IconClock, IconFile, IconMoney, IconPlus } from "@/components/dashboard/icons";
import { InvoiceCreateButton } from "./invoice-create";

export const instant = false;

export default async function PaymentsPage() {
  await requireScope("payments");
  const [invoices, uninvoiced] = await Promise.all([listInvoices(), listUninvoicedBookings()]);

  const now = new Date();
  const isOverdue = (status: string, jatuhTempo: Date) =>
    status === "OVERDUE" || (status === "SENT" && jatuhTempo < now);
  const outstanding = invoices
    .filter((invoice) => invoice.status !== "PAID" && invoice.status !== "VOID")
    .reduce((sum, invoice) => sum + Math.max(0, invoice.total - invoice.terbayar), 0);
  const overdueCount = invoices.filter((invoice) => isOverdue(invoice.status, invoice.jatuhTempo)).length;
  const aging = invoiceAging(invoices, now);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Pembayaran & Invoice"
        description="Tagihan per booking, status, dan jatuh tempo."
        actions={
          uninvoiced.length > 0 ? (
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
        <StatCard label="Total piutang" value={rp(outstanding)} highlight icon={<IconMoney />} />
        <StatCard label="Invoice" value={String(invoices.length)} icon={<IconFile />} />
        <StatCard label="Lewat jatuh tempo" value={String(overdueCount)} icon={<IconClock />} />
      </div>

      {aging.total > 0 ? (
        <Card title="Umur piutang" subtitle="Sisa tagihan invoice yang belum lunas">
          <dl className="grid gap-3 sm:grid-cols-4">
            {[
              { label: "Belum jatuh tempo", value: aging.current },
              { label: "Lewat 1–30 hari", value: aging.days30 },
              { label: "Lewat 31–60 hari", value: aging.days60 },
              { label: "Lewat 60 hari", value: aging.older },
            ].map((bucket) => (
              <div key={bucket.label} className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-3">
                <dt className="text-[12px] text-(--dash-text-secondary)">{bucket.label}</dt>
                <dd className="tabular mt-1 text-[16px] font-semibold text-(--dash-ink)">{rp(bucket.value)}</dd>
              </div>
            ))}
          </dl>
        </Card>
      ) : null}

      {uninvoiced.length > 0 ? (
        <div id="buat-invoice" className="scroll-mt-24">
          <Card title="Belum dibuatkan invoice" subtitle={`${uninvoiced.length} booking aktif tanpa tagihan`}>
            <ul className="divide-y divide-(--dash-border)">
              {uninvoiced.map((booking) => (
                <li key={booking.kode} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="tabular w-28 text-[13px] font-medium text-(--dash-brand-700)">{booking.kode}</span>
                  <span className="min-w-0 flex-1 truncate text-[13px] text-(--dash-text-secondary)">{booking.nama}</span>
                  <span className="tabular text-[14px] text-(--dash-ink)">{rp(booking.total)}</span>
                  <InvoiceCreateButton kode={booking.kode} />
                </li>
              ))}
            </ul>
          </Card>
        </div>
      ) : null}

      <Card title="Daftar invoice" subtitle="Nomor, booking, dan sisa tagihan">
        {invoices.length === 0 ? (
          <EmptyState
            icon={<IconMoney size={32} />}
            title="Belum ada invoice"
            description={
              uninvoiced.length > 0
                ? "Pilih booking aktif di atas untuk membuat invoice pertamanya."
                : "Invoice akan muncul di sini setelah booking aktif dibuat."
            }
            action={
              uninvoiced.length === 0 ? (
                <Link
                  href="/dashboard/bookings"
                  className="inline-flex h-10 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[14px] font-medium text-(--dash-surface)"
                >
                  Lihat booking
                </Link>
              ) : undefined
            }
          />
        ) : (
          <ul className="divide-y divide-(--dash-border)">
            {invoices.map((invoice) => {
              const status = isOverdue(invoice.status, invoice.jatuhTempo)
                ? INVOICE_STATUS.OVERDUE
                : INVOICE_STATUS[invoice.status];
              return (
                <li key={invoice.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span className="tabular w-32 text-[13px] font-medium text-(--dash-ink)">{invoice.nomor}</span>
                  <span className="tabular w-28 text-[13px] text-(--dash-brand-700)">{invoice.booking.kode}</span>
                  <span className="min-w-0 flex-1 truncate text-[13px] text-(--dash-text-secondary)">{invoice.booking.nama}</span>
                  <span className="tabular text-[13px] text-(--dash-text-secondary)">{formatDate(invoice.jatuhTempo)}</span>
                  <span className="tabular w-28 text-right text-[14px] text-(--dash-ink)">{rp(invoice.total - invoice.terbayar)}</span>
                  <Badge tone={status.tone}>{status.label}</Badge>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
