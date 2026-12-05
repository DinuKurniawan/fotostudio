import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { requireScope, listCategories } from "@/lib/dashboard/queries";
import { getReportData } from "@/lib/dashboard/reports";
import { parseReportFilters, reportFilterQuery } from "@/lib/dashboard/report-filters";
import { getPaymentSettings } from "@/lib/settings-store";
import { ROOMS } from "@/lib/booking";
import { categoryMeta, formatDate, rp } from "@/lib/dashboard/format";
import {
  Badge,
  Card,
  PageHeader,
  ProgressBar,
  StatCard,
} from "@/components/dashboard/ui";
import { BarChart, DonutChart, LineChart } from "@/components/dashboard/charts";
import { PrintButton } from "./print-button";
import {
  IconCalendar,
  IconChart,
  IconDownload,
  IconFile,
  IconMoney,
  IconTrend,
} from "@/components/dashboard/icons";

export const instant = false;

export const metadata: Metadata = {
  title: "Reports — Lenscraft",
  robots: { index: false, follow: false },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const inputClass =
  "h-11 w-full rounded-(--dash-radius-inner) border border-(--dash-border) bg-(--dash-surface) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)";
const labelClass = "flex min-w-0 flex-col gap-1.5 text-[12px] font-medium text-(--dash-text-secondary)";
const actionClass =
  "inline-flex h-11 items-center justify-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)";

export default function ReportsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div data-print="report" className="flex flex-col gap-5">
      <div className="print:hidden">
        <PageHeader
          title="Reports"
          description="Performa penjualan, booking, dan pembayaran per periode. Filter tersimpan di URL sehingga bisa dibagikan."
        />
      </div>
      <Suspense fallback={<ReportsSkeleton />}>
        <ReportsBody searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function ReportsBody({ searchParams }: { searchParams: SearchParams }) {
  await requireScope("reports");
  const filters = parseReportFilters(await searchParams);
  const [data, categories, settings] = await Promise.all([
    getReportData(filters),
    listCategories(),
    getPaymentSettings(),
  ]);

  const { range, summary } = data;
  const categoryOptions = categories.map((category) => ({ slug: category.slug, nama: category.nama }));
  const knownCategory = categoryOptions.some((category) => category.slug === filters.kategori);
  const bucketUnit = range.granularity === "day" ? "hari" : range.granularity === "month" ? "bulan" : "tahun";
  const hasData = summary.bookings > 0 || summary.revenue > 0;

  const exportHref = `/api/dashboard/reports-export?${reportFilterQuery({
    dari: range.dari,
    sampai: range.sampai,
    kategori: filters.kategori,
    ruang: filters.ruang,
  })}`;

  const bookingHref = (extra: Record<string, string> = {}) => {
    const params = new URLSearchParams({
      dari: range.dari,
      sampai: range.sampai,
    });
    if (filters.kategori) params.set("kategori", filters.kategori);
    if (filters.ruang) params.set("ruang", filters.ruang);
    for (const [key, value] of Object.entries(extra)) params.set(key, value);
    return `/dashboard/bookings?${params.toString()}`;
  };

  const statusSlices = data.status
    .filter((status) => status.count > 0)
    .map((status) => ({ label: status.label, value: status.count, color: status.color }));

  return (
    <>
      <form
        method="get"
        className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-4 shadow-(--dash-shadow-sm) print:hidden"
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[repeat(4,minmax(0,1fr))_auto]">
          <label className={labelClass} htmlFor="report-dari">
            Dari
            <input
              id="report-dari"
              name="dari"
              type="date"
              defaultValue={range.dari}
              className={inputClass}
            />
          </label>
          <label className={labelClass} htmlFor="report-sampai">
            Sampai
            <input
              id="report-sampai"
              name="sampai"
              type="date"
              defaultValue={range.sampai}
              className={inputClass}
            />
          </label>
          <label className={labelClass} htmlFor="report-kategori">
            Kategori / layanan
            <select id="report-kategori" name="kategori" defaultValue={filters.kategori} className={inputClass}>
              <option value="">Semua kategori</option>
              {!knownCategory && filters.kategori ? (
                <option value={filters.kategori}>{categoryMeta(filters.kategori).label}</option>
              ) : null}
              {categoryOptions.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.nama}
                </option>
              ))}
            </select>
          </label>
          <label className={labelClass} htmlFor="report-ruang">
            Ruang
            <select id="report-ruang" name="ruang" defaultValue={filters.ruang} className={inputClass}>
              <option value="">Semua ruang</option>
              {ROOMS.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.nama}
                </option>
              ))}
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-2 sm:col-span-2 xl:col-span-1 xl:justify-end">
            <button
              type="submit"
              className="inline-flex h-11 items-center justify-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[13px] font-medium text-(--dash-surface) hover:opacity-90"
            >
              Terapkan
            </button>
            <Link href="/dashboard/reports" className={actionClass}>
              Reset
            </Link>
            <PrintButton />
            <a href={exportHref} className={actionClass}>
              <IconDownload size={14} />
              Ekspor CSV
            </a>
          </div>
        </div>
        <p className="mt-3 text-[12px] leading-5 text-(--dash-text-secondary)">
          {formatDate(range.dari)} – {formatDate(range.sampai)} · {range.days} hari · Booking dihitung
          dari tanggal sesi, pendapatan dari tanggal pembayaran.
        </p>
      </form>

      <div className="hidden print:block">
        <h1 className="text-[22px] font-semibold tracking-[-0.01em] text-(--dash-ink)">
          Laporan performa Lenscraft
        </h1>
        <p className="mt-1 text-[12px] leading-5 text-(--dash-text-secondary)">
          {formatDate(range.dari)} – {formatDate(range.sampai)} · {range.days} hari ·{" "}
          {filters.kategori ? categoryMeta(filters.kategori).label : "Semua kategori"} ·{" "}
          {ROOMS.find((room) => room.id === filters.ruang)?.nama ?? "Semua ruang"}
        </p>
      </div>

      {!hasData ? (
        <p
          role="status"
          className="rounded-(--dash-radius-inner) border border-(--dash-border) bg-(--dash-surface-muted) px-4 py-3 text-[13px] text-(--dash-text-secondary)"
        >
          Tidak ada booking atau pembayaran pada periode ini.{" "}
          <Link href="/dashboard/reports" className="font-medium text-(--dash-brand-700) hover:underline">
            Kembali ke bulan ini
          </Link>
          .
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 print:grid-cols-4">
        <StatCard
          label="Pendapatan"
          value={rp(summary.revenue)}
          trend={summary.revenueTrend}
          trendLabel="vs periode sebelumnya"
          highlight
          icon={<IconMoney />}
        />
        <StatCard
          label="Booking"
          value={String(summary.bookings)}
          trend={summary.bookingsTrend}
          trendLabel="vs periode sebelumnya"
          href={bookingHref()}
          icon={<IconCalendar />}
        />
        <StatCard
          label="Tingkat konversi"
          value={`${summary.conversion}%`}
          trend={summary.conversionTrend}
          trendLabel="vs periode sebelumnya"
          href={bookingHref()}
          icon={<IconTrend />}
        />
        <StatCard
          label="Rata-rata nilai booking"
          value={rp(summary.average)}
          trendLabel={`${summary.confirmed}/${summary.bookings} booking terkonfirmasi`}
          href={bookingHref()}
          icon={<IconFile />}
        />
      </div>
      <p className="-mt-2 text-[12px] leading-5 text-(--dash-text-tertiary)">
        Konversi = booking berstatus Confirmed, In Progress, atau Completed ÷ total booking pada periode.
      </p>

      <div className="grid gap-5 xl:grid-cols-2 print:grid-cols-2">
        <Card
          title={`Pendapatan per ${bucketUnit}`}
          subtitle="Pembayaran tercatat; booking yang dibatalkan, ditolak, atau direfund tidak dihitung."
        >
          <div className="rounded-[20px] bg-(--dash-surface-muted) p-4">
            <BarChart
              data={data.series.map((point) => ({ label: point.label, pendapatan: point.revenue }))}
              title={`Pendapatan per ${bucketUnit}`}
            />
          </div>
        </Card>

        <Card title={`Booking per ${bucketUnit}`} subtitle="Jumlah sesi pada periode terpilih.">
          <div className="rounded-[20px] bg-(--dash-surface-muted) p-4">
            <LineChart
              data={data.series.map((point) => ({ label: point.label, value: point.bookings }))}
              label="Booking"
            />
          </div>
        </Card>
      </div>

      <div className="grid gap-5 xl:grid-cols-2 print:grid-cols-2">
        <Card title="Status booking" subtitle="Termasuk pembatalan, penolakan, dan refund.">
          {summary.bookings === 0 ? (
            <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-5 text-center text-[13px] text-(--dash-text-secondary)">
              Belum ada booking pada periode ini.
            </p>
          ) : (
            <DonutChart slices={statusSlices} total={summary.bookings} centerLabel="booking" />
          )}
          <ul className="mt-5 flex flex-wrap gap-2 border-t border-(--dash-border) pt-4">
            {data.status.map((status) => (
              <li key={status.key}>
                <Link
                  href={bookingHref({ status: status.key })}
                  className="inline-flex rounded-(--dash-radius-pill) hover:opacity-80"
                  aria-label={`${status.label}: ${status.count} booking`}
                >
                  <Badge tone={status.tone}>
                    {status.label} · {status.count}
                  </Badge>
                </Link>
              </li>
            ))}
          </ul>
        </Card>

        <Card
          title="Nilai per kategori"
          subtitle="Total nilai booking pada periode, bukan pendapatan yang sudah diterima."
        >
          {data.categories.length === 0 ? (
            <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-5 text-center text-[13px] text-(--dash-text-secondary)">
              Belum ada nilai booking pada periode ini.
            </p>
          ) : (
            <ul className="flex flex-col gap-4">
              {data.categories.map((item) => {
                const max = data.categories[0]?.value ?? 1;
                return (
                  <li key={item.key}>
                    <div className="flex items-center justify-between gap-3 text-[13px]">
                      <span className="font-medium text-(--dash-ink)">
                        {item.label}
                        <span className="ml-2 font-normal text-(--dash-text-tertiary)">
                          {item.count} booking
                        </span>
                      </span>
                      <span className="tabular text-(--dash-text-secondary)">{rp(item.value)}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-(--dash-radius-pill) bg-(--dash-surface-sunken)">
                      <div
                        className="h-full rounded-(--dash-radius-pill)"
                        style={{ width: `${(item.value / max) * 100}%`, background: item.color }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <Card
        title="Sumber inquiry"
        subtitle="Diisi otomatis dari ?utm_source= atau domain perujuk saat booking; booking lama tampil sebagai tidak tercatat."
      >
        {data.sources.length === 0 ? (
          <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-5 text-center text-[13px] text-(--dash-text-secondary)">
            Belum ada booking pada periode ini.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <caption className="sr-only">Sumber inquiry pada periode terpilih</caption>
              <thead>
                <tr className="text-[12px] text-(--dash-text-tertiary)">
                  <th scope="col" className="pb-2 font-medium">Sumber</th>
                  <th scope="col" className="pb-2 text-right font-medium">Booking</th>
                  <th scope="col" className="pb-2 text-right font-medium">Porsi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-(--dash-border)">
                {data.sources.map((source) => {
                  const porsi =
                    summary.bookings === 0 ? 0 : Math.round((source.count / summary.bookings) * 100);
                  return (
                    <tr key={source.key || "tidak-tercatat"}>
                      <th scope="row" className="max-w-[40ch] truncate py-2.5 pr-4 font-medium text-(--dash-ink)">
                        {source.label}
                      </th>
                      <td className="tabular py-2.5 text-right text-(--dash-text-secondary)">{source.count}</td>
                      <td className="tabular py-2.5 text-right text-(--dash-text-secondary)">{porsi}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <div className="grid gap-5 xl:grid-cols-3 print:grid-cols-2">
        <Card
          className="xl:col-span-2 print:col-span-1"
          title="Paket terlaris"
          subtitle="Diurutkan dari jumlah booking; nilai adalah total paket, bukan pendapatan diterima."
        >
          {data.packages.length === 0 ? (
            <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-5 text-center text-[13px] text-(--dash-text-secondary)">
              Belum ada paket terjual pada periode ini.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <caption className="sr-only">Paket terlaris pada periode terpilih</caption>
                <thead>
                  <tr className="text-[12px] text-(--dash-text-tertiary)">
                    <th scope="col" className="pb-2 font-medium">Paket</th>
                    <th scope="col" className="pb-2 text-right font-medium">Booking</th>
                    <th scope="col" className="pb-2 text-right font-medium">Nilai</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-(--dash-border)">
                  {data.packages.map((item) => (
                    <tr key={item.nama}>
                      <th scope="row" className="max-w-[36ch] truncate py-2.5 pr-4 font-medium text-(--dash-ink)">
                        {item.nama}
                      </th>
                      <td className="tabular py-2.5 text-right text-(--dash-text-secondary)">{item.count}</td>
                      <td className="tabular py-2.5 text-right text-(--dash-ink)">{rp(item.value)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-(--dash-border) font-semibold text-(--dash-ink)">
                    <td className="pt-2.5">Total</td>
                    <td className="tabular pt-2.5 text-right">{summary.bookings}</td>
                    <td className="tabular pt-2.5 text-right">
                      {rp(data.packages.reduce((sum, item) => sum + item.value, 0))}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-5">
          <Card title="Metode pembayaran" subtitle="Transaksi dan nilai pembayaran pada periode.">
            {data.methods.length === 0 ? (
              <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-5 text-center text-[13px] text-(--dash-text-secondary)">
                Belum ada pembayaran pada periode ini.
              </p>
            ) : (
              <ul className="flex flex-col gap-4">
                {data.methods.map((method) => (
                  <li key={method.key}>
                    <div className="flex items-center justify-between gap-3 text-[13px]">
                      <span className="font-medium text-(--dash-ink)">
                        {method.label}
                        <span className="ml-2 font-normal text-(--dash-text-tertiary)">
                          {method.count} transaksi
                        </span>
                      </span>
                      <span className="tabular text-(--dash-text-secondary)">{rp(method.value)}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-(--dash-radius-pill) bg-(--dash-surface-sunken)">
                      <div
                        className="h-full rounded-(--dash-radius-pill) bg-(--dash-brand-500)"
                        style={{
                          width: `${summary.revenue === 0 ? 0 : (method.value / summary.revenue) * 100}%`,
                        }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <dl className="mt-5 flex flex-col gap-3 border-t border-(--dash-border) pt-4 text-[13px]">
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-(--dash-text-secondary)">Piutang periode</dt>
                <dd className="tabular font-semibold text-(--dash-ink)">{rp(summary.outstanding)}</dd>
              </div>
              <p className="text-[12px] leading-5 text-(--dash-text-tertiary)">
                Booking aktif pada periode yang belum lunas.
              </p>
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-(--dash-text-secondary)">Invoice lewat jatuh tempo</dt>
                <dd className="tabular font-semibold text-(--dash-ink)">
                  {summary.overdueInvoices}
                </dd>
              </div>
              <Link
                href="/dashboard/payments"
                className="text-[12px] font-medium text-(--dash-brand-700) hover:underline"
              >
                Buka pembayaran &amp; invoice →
              </Link>
            </dl>
          </Card>

          {settings.revenueTarget > 0 ? (
            <Card title="Target pendapatan" subtitle="Bulan berjalan; tidak terpengaruh filter.">
              <ProgressBar
                value={summary.monthRevenue}
                max={settings.revenueTarget}
                label="Target pendapatan bulan berjalan"
                hint="terkumpul"
              />
            </Card>
          ) : null}
        </div>
      </div>

      <p className="flex items-center gap-2 text-[12px] text-(--dash-text-tertiary) print:hidden">
        <IconChart size={14} />
        Angka diambil langsung dari database saat halaman dimuat; ekspor CSV memuat tabel yang sama.
      </p>
    </>
  );
}

function ReportsSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-5">
      <div className="h-[164px] rounded-(--dash-radius-card) bg-(--dash-surface-muted)" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-[148px] rounded-[20px] bg-(--dash-surface-muted)" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="h-[360px] rounded-(--dash-radius-card) bg-(--dash-surface-muted)" />
        <div className="h-[360px] rounded-(--dash-radius-card) bg-(--dash-surface-muted)" />
      </div>
      <p className="sr-only" role="status">
        Memuat laporan.
      </p>
    </div>
  );
}
