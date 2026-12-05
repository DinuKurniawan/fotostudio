import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireScope, getInvoice } from "@/lib/dashboard/queries";
import { getPublicSiteProfile } from "@/lib/content-store";
import { formatDate, formatDateTime, rp, INVOICE_STATUS, PAYMENT_METHOD_LABEL } from "@/lib/dashboard/format";
import { effectiveInvoiceStatus, invoiceRemaining } from "@/lib/dashboard/receivables";
import { Badge, Card } from "@/components/dashboard/ui";
import { IconArrowRight, IconChevronLeft } from "@/components/dashboard/icons";
import { ROOMS } from "@/lib/booking";
import { InvoiceActions } from "./invoice-actions";
import { PrintButton } from "./print-button";

export const instant = false;

export const metadata: Metadata = {
  title: "Invoice — Lenscraft",
  robots: { index: false, follow: false },
};

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireScope("payments");
  const { id } = await params;
  const invoice = await getInvoice(id);
  if (!invoice) notFound();

  const now = new Date();
  const status = INVOICE_STATUS[effectiveInvoiceStatus(invoice.status, invoice.jatuhTempo, now) as keyof typeof INVOICE_STATUS];
  const sisa = invoiceRemaining(invoice);
  const profile = await getPublicSiteProfile();
  const studioName = profile.name || "Lenscraft Photography";
  const studioAddress = [profile.address.street, profile.address.locality].filter(Boolean).join(", ");
  const room = ROOMS.find((item) => item.id === invoice.booking.ruang)?.nama ?? invoice.booking.ruang;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Link
          href="/dashboard/payments"
          className="inline-flex h-10 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
        >
          <IconChevronLeft size={16} />
          Semua invoice
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <PrintButton />
          <InvoiceActions
            id={invoice.id}
            status={invoice.status}
            jatuhTempo={invoice.jatuhTempo.toISOString().slice(0, 10)}
          />
        </div>
      </div>

      <article
        data-print="invoice"
        className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-6 sm:p-10"
      >
        <div className="flex flex-wrap items-start justify-between gap-6 border-b border-(--dash-border) pb-6">
          <div>
            <p className="text-[12px] font-medium uppercase tracking-[0.14em] text-(--dash-text-secondary)">
              Invoice
            </p>
            <h1 className="tabular mt-1 text-[28px] font-semibold leading-9 tracking-[-0.02em] text-(--dash-ink)">
              {invoice.nomor}
            </h1>
            <p className="mt-1 text-[13px] text-(--dash-text-secondary)">
              Diterbitkan {formatDate(invoice.createdAt)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[16px] font-semibold text-(--dash-ink)">{studioName}</p>
            {studioAddress ? (
              <p className="mt-1 max-w-[28ch] text-[12px] leading-5 text-(--dash-text-secondary)">
                {studioAddress}
              </p>
            ) : null}
            {profile.email ? (
              <p className="text-[12px] text-(--dash-text-secondary)">{profile.email}</p>
            ) : null}
            <div className="mt-2 flex justify-end">
              <Badge tone={status.tone}>{status.label}</Badge>
            </div>
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <section>
            <h2 className="text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">
              Ditagihkan kepada
            </h2>
            <p className="mt-2 text-[14px] font-medium text-(--dash-ink)">{invoice.booking.nama}</p>
            <p className="text-[13px] text-(--dash-text-secondary)">{invoice.booking.email}</p>
            <p className="text-[13px] text-(--dash-text-secondary)">{invoice.booking.whatsapp}</p>
          </section>
          <section className="sm:text-right">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">
              Jatuh tempo
            </h2>
            <p className="tabular mt-2 text-[14px] font-medium text-(--dash-ink)">
              {formatDate(invoice.jatuhTempo)}
            </p>
            <p className="text-[13px] text-(--dash-text-secondary)">Booking {invoice.booking.kode}</p>
          </section>
        </div>

        <table className="mt-8 w-full border-collapse text-left">
          <caption className="sr-only">Rincian tagihan invoice {invoice.nomor}</caption>
          <thead>
            <tr className="border-y border-(--dash-border) text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">
              <th scope="col" className="py-3 pr-4">Deskripsi</th>
              <th scope="col" className="py-3 pr-4 text-right">Harga</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-(--dash-border) text-[14px] text-(--dash-ink)">
              <td className="py-3 pr-4">
                <p className="font-medium">{invoice.booking.paketNama}</p>
                <p className="text-[12px] text-(--dash-text-secondary)">
                  {formatDate(invoice.booking.tanggal)} · {invoice.booking.waktu} · {room}
                </p>
              </td>
              <td className="tabular py-3 pr-4 text-right">{rp(invoice.total)}</td>
            </tr>
          </tbody>
          <tfoot className="text-[14px]">
            <tr>
              <td className="pt-4 pr-4 text-(--dash-text-secondary)">Total</td>
              <td className="tabular pt-4 pr-4 text-right text-(--dash-ink)">{rp(invoice.total)}</td>
            </tr>
            <tr>
              <td className="pr-4 text-(--dash-text-secondary)">Sudah dibayar</td>
              <td className="tabular pr-4 text-right text-(--dash-ink)">{rp(invoice.terbayar)}</td>
            </tr>
            <tr>
              <td className="pt-2 pr-4 text-[16px] font-semibold text-(--dash-ink)">Sisa tagihan</td>
              <td className="tabular pt-2 pr-4 text-right text-[16px] font-semibold text-(--dash-ink)">
                {rp(sisa)}
              </td>
            </tr>
          </tfoot>
        </table>

        {invoice.booking.payments.length > 0 ? (
          <section className="mt-8">
            <h2 className="text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">
              Pembayaran diterima
            </h2>
            <ul className="mt-2 divide-y divide-(--dash-border)">
              {invoice.booking.payments.map((payment) => (
                <li key={payment.id} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                  <span className="text-(--dash-text-secondary)">
                    {formatDateTime(payment.tanggal)} · {PAYMENT_METHOD_LABEL[payment.metode]}
                  </span>
                  <span className="tabular font-medium text-(--dash-ink)">{rp(payment.jumlah)}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <footer className="mt-10 border-t border-(--dash-border) pt-4 text-[12px] leading-5 text-(--dash-text-tertiary)">
          <p>
            Pembayaran dianggap sah setelah dana diterima dan diverifikasi studio. Simpan invoice ini sebagai
            bukti tagihan.
          </p>
        </footer>
      </article>
      <div className="print:hidden">
        <Card title="Tindak lanjut">
          <ul className="flex flex-col gap-2 text-[13px] text-(--dash-text-secondary)">
            <li>
              <Link
                href={`/dashboard/bookings/${invoice.booking.kode}#pembayaran`}
                className="inline-flex items-center gap-1.5 text-(--dash-brand-700) hover:underline"
              >
                Catat pembayaran di detail booking
                <IconArrowRight size={14} />
              </Link>
            </li>
            <li>Unduh PDF lewat tombol Cetak, lalu pilih &quot;Simpan sebagai PDF&quot;.</li>
            <li>Kirim invoice mengirim ringkasan tagihan ke email klien pada booking ini.</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
