import Link from "next/link";
import { notFound } from "next/navigation";
import { requireScope, getBooking } from "@/lib/dashboard/queries";
import { rp, formatLongDate, relativeTime, BOOKING_STATUS, PAYMENT_STATUS, INVOICE_STATUS, categoryMeta } from "@/lib/dashboard/format";
import { effectiveInvoiceStatus } from "@/lib/dashboard/receivables";
import { Badge, Card, PageHeader, StatCard } from "@/components/dashboard/ui";
import { IconArrowRight, IconChevronLeft } from "@/components/dashboard/icons";
import { ROOMS } from "@/lib/booking";
import { StatusForm, PaymentForm } from "./forms";

export const instant = false;

export default async function BookingDetailPage({ params }: PageProps<"/dashboard/bookings/[kode]">) {
  await requireScope("bookings");
  const { kode } = await params;
  const booking = await getBooking(kode);
  if (!booking) notFound();

  const status = BOOKING_STATUS[booking.status];
  const payment = PAYMENT_STATUS[booking.paymentStatus];
  const category = categoryMeta(booking.kategori);
  const paid = booking.payments.reduce((sum, item) => sum + item.jumlah, 0);
  const remaining = Math.max(0, booking.total - paid);
  const invoiceStatus = booking.invoice
    ? INVOICE_STATUS[
        effectiveInvoiceStatus(booking.invoice.status, booking.invoice.jatuhTempo) as keyof typeof INVOICE_STATUS
      ]
    : null;

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        breadcrumb={
          <span className="inline-flex items-center gap-2">
            <Link href="/dashboard/bookings" className="hover:underline">
              Booking
            </Link>
            <IconArrowRight size={14} />
            <span className="tabular text-(--dash-ink)">{booking.kode}</span>
          </span>
        }
        title={
          <span className="inline-flex flex-wrap items-center gap-3">
            {booking.kode}
            <Badge tone={status.tone}>{status.label}</Badge>
          </span>
        }
        description={`Dibuat ${relativeTime(booking.createdAt)} · ${booking.paketNama}`}
        actions={
          <>
            <Link
              href="/dashboard/bookings"
              className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
            >
              <IconChevronLeft size={16} />
              Kembali
            </Link>
            <Link
              href={`/dashboard/bookings/${booking.kode}/edit`}
              className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink)"
            >
              Ubah
            </Link>
            <StatusForm kode={booking.kode} status={booking.status} />
          </>
        }
      />

      <div className="grid gap-5 xl:grid-cols-12">
        <div className="flex flex-col gap-5 xl:col-span-8">
          <Card title="Ringkasan sesi">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <Row label="Layanan">
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="grid size-6 place-items-center rounded-full text-[10px] font-semibold text-white" style={{ background: category.color }}>
                    {category.initial}
                  </span>
                  {category.label} — {booking.paketNama}
                </span>
              </Row>
              <Row label="Tanggal">{formatLongDate(booking.tanggal)}</Row>
              <Row label="Jam">{booking.waktu}</Row>
              <Row label="Ruang">{ROOMS.find((room) => room.id === booking.ruang)?.nama ?? booking.ruang}</Row>
              <Row label="Jumlah orang">{booking.jumlahOrang} orang</Row>
              <Row label="Kode promo">{booking.kodePromo || "–"}</Row>
            </dl>
            {booking.catatan ? (
              <div className="mt-5 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-4">
                <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">Catatan klien</p>
                <p className="mt-1 text-[14px] leading-5 text-(--dash-ink)">{booking.catatan}</p>
              </div>
            ) : null}
          </Card>

          <Card title="Klien">
            <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              <Row label="Nama">
                {booking.client ? (
                  <Link href={`/dashboard/clients/${booking.client.id}`} className="text-(--dash-brand-700) hover:underline">
                    {booking.nama}
                  </Link>
                ) : (
                  booking.nama
                )}
              </Row>
              <Row label="WhatsApp">
                <a href={`https://wa.me/${booking.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  {booking.whatsapp}
                </a>
              </Row>
              <Row label="Email">
                <a href={`mailto:${booking.email}`} className="hover:underline">
                  {booking.email}
                </a>
              </Row>
            </dl>
          </Card>

          <Card title="Riwayat">
            {booking.logs.length === 0 ? (
              <p className="text-[13px] text-(--dash-text-secondary)">Belum ada aktivitas tercatat.</p>
            ) : (
              <ol className="relative flex flex-col gap-4 border-l border-(--dash-border) pl-5">
                {booking.logs.map((entry) => (
                  <li key={entry.id}>
                    <span aria-hidden="true" className="absolute -left-[5px] mt-1.5 size-2.5 rounded-full bg-(--dash-border-strong)" />
                    <p className="text-[14px] font-medium text-(--dash-ink)">{entry.aksi}</p>
                    <p className="text-[12px] text-(--dash-text-secondary)">
                      {entry.actorNama} · {relativeTime(entry.createdAt)}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>

        <div className="flex flex-col gap-5 xl:col-span-4">
          <div id="pembayaran" className="scroll-mt-24">
            <Card title="Pembayaran">
            <div className="grid gap-3">
              <StatCard label="Total" value={rp(booking.total)} />
              <div className="rounded-[20px] bg-(--dash-surface-muted) p-4">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="text-(--dash-text-secondary)">Terbayar</span>
                  <span className="tabular font-medium text-(--dash-ink)">{rp(paid)}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[13px]">
                  <span className="text-(--dash-text-secondary)">Sisa</span>
                  <span className="tabular font-medium text-(--dash-ink)">{rp(remaining)}</span>
                </div>
                <div className="mt-3 flex items-center justify-between text-[13px]">
                  <span className="text-(--dash-text-secondary)">Status</span>
                  <Badge tone={payment.tone}>{payment.label}</Badge>
                </div>
              </div>

              {booking.invoice && invoiceStatus ? (
                <Link
                  href={`/dashboard/payments/${booking.invoice.id}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] bg-(--dash-surface-muted) px-4 py-3 text-[13px] hover:bg-(--dash-surface-sunken)"
                >
                  <span className="text-(--dash-text-secondary)">
                    Invoice <span className="tabular text-(--dash-ink)">{booking.invoice.nomor}</span>
                  </span>
                  <Badge tone={invoiceStatus.tone}>{invoiceStatus.label}</Badge>
                </Link>
              ) : (
                <p className="text-center text-[12px] text-(--dash-text-tertiary)">
                  Belum ada invoice. Buat dari halaman Pembayaran.
                </p>
              )}
            </div>

            {booking.payments.length > 0 ? (
              <ul className="mt-4 divide-y divide-(--dash-border)">
                {booking.payments.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-2 text-[13px]">
                    <span className="flex items-center gap-2 text-(--dash-text-secondary)">
                      {item.metode} · {relativeTime(item.tanggal)}
                      {item.buktiUrl && /^https?:\/\//i.test(item.buktiUrl) ? (
                        <a
                          href={item.buktiUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-(--dash-brand-700) hover:underline"
                        >
                          Bukti
                        </a>
                      ) : null}
                    </span>
                    <span className="tabular font-medium text-(--dash-ink)">{rp(item.jumlah)}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="mt-5">
              <PaymentForm kode={booking.kode} remaining={remaining} />
            </div>
            </Card>
          </div>

          <Card title="Aksi cepat">
            <div className="flex flex-col gap-2">
              <a href={`https://wa.me/${booking.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center justify-between rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] text-(--dash-ink) hover:bg-(--dash-surface-sunken)">
                Kirim WhatsApp <IconArrowRight size={16} />
              </a>
              <a href={`mailto:${booking.email}`} className="inline-flex h-10 items-center justify-between rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] text-(--dash-ink) hover:bg-(--dash-surface-sunken)">
                Kirim email <IconArrowRight size={16} />
              </a>
              <Link href="/dashboard/payments" className="inline-flex h-10 items-center justify-between rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] text-(--dash-ink) hover:bg-(--dash-surface-sunken)">
                Invoice & tagihan <IconArrowRight size={16} />
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">{label}</dt>
      <dd className="mt-1 text-[14px] text-(--dash-ink)">{children}</dd>
    </div>
  );
}
