import { requireScope, listInvoices, listUninvoicedBookings } from "@/lib/dashboard/queries";
import { INVOICE_STATUS, formatDate, rp } from "@/lib/dashboard/format";
import { Badge, Card, EmptyState, PageHeader, StatCard } from "@/components/dashboard/ui";
import { IconClock, IconFile, IconMoney } from "@/components/dashboard/icons";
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

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Pembayaran & Invoice" description="Tagihan per booking, status, dan jatuh tempo." />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Total piutang" value={rp(outstanding)} highlight icon={<IconMoney />} />
        <StatCard label="Invoice" value={String(invoices.length)} icon={<IconFile />} />
        <StatCard label="Lewat jatuh tempo" value={String(overdueCount)} icon={<IconClock />} />
      </div>

      {uninvoiced.length > 0 ? (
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
      ) : null}

      <Card title="Daftar invoice" subtitle="Nomor, booking, dan sisa tagihan">
        {invoices.length === 0 ? (
          <EmptyState icon={<IconMoney size={32} />} title="Belum ada invoice" description="Pilih booking aktif di atas untuk membuat invoice pertamanya." />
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
