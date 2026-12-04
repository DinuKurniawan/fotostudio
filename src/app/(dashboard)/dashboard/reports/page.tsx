import { requireScope, listCategories } from "@/lib/dashboard/queries";
import { prisma } from "@/lib/prisma";
import { getPaymentSettings } from "@/lib/settings-store";
import { categoryMeta, jakartaMonthStart, rp } from "@/lib/dashboard/format";
import { Card, PageHeader, StatCard, ProgressBar } from "@/components/dashboard/ui";
import { DonutChart } from "@/components/dashboard/charts";
import { IconChart, IconFile, IconMoney } from "@/components/dashboard/icons";

export const instant = false;

export default async function ReportsPage() {
  await requireScope("reports");

  const [bookings, payments, categories, settings] = await Promise.all([
    prisma.booking.findMany({ select: { kategori: true, total: true, status: true, createdAt: true } }),
    prisma.payment.findMany({ select: { jumlah: true, tanggal: true } }),
    listCategories(),
    getPaymentSettings(),
  ]);

  const revenue = payments.reduce((sum, payment) => sum + payment.jumlah, 0);
  const monthStart = jakartaMonthStart();
  const monthRevenue = payments
    .filter((payment) => payment.tanggal >= monthStart)
    .reduce((sum, payment) => sum + payment.jumlah, 0);
  const confirmed = bookings.filter((booking) => booking.status === "CONFIRMED" || booking.status === "COMPLETED").length;
  const conversion = bookings.length === 0 ? 0 : Math.round((confirmed / bookings.length) * 1000) / 10;

  const categoryNames = new Map(categories.map((category) => [category.slug, category.nama]));
  const categorySlugs = Array.from(
    new Set([...categories.map((category) => category.slug), ...bookings.map((booking) => booking.kategori)]),
  );
  const slices = categorySlugs.map((slug) => ({
    label: categoryNames.get(slug) ?? categoryMeta(slug).label,
    value: bookings.filter((booking) => booking.kategori === slug).length,
    color: categoryMeta(slug).color,
  }));

  const byPackage = new Map<string, number>();
  for (const booking of bookings) byPackage.set(booking.kategori, (byPackage.get(booking.kategori) ?? 0) + booking.total);
  const top = Array.from(byPackage.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Reports" description="Ringkasan performa penjualan dan konversi." />

      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Pendapatan tercatat" value={rp(revenue)} trendLabel="Bulan ini" highlight icon={<IconMoney />} />
        <StatCard label="Booking dikonfirmasi" value={`${confirmed}/${bookings.length}`} trendLabel="Bulan ini" icon={<IconFile />} />
        <StatCard label="Tingkat konversi" value={`${conversion}%`} trendLabel="Bulan ini" icon={<IconChart />} />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <Card title="Distribusi kategori" subtitle="Jumlah booking per kategori">
          <DonutChart slices={slices} total={bookings.length} centerLabel="kategori" />
        </Card>

        <Card title="Nilai per kategori" subtitle="Total nilai booking, bukan pendapatan diterima">
          {top.length === 0 ? (
            <div className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-5 py-8 text-center">
              <p className="text-[13px] text-(--dash-text-secondary)">Belum ada nilai booking pada periode ini.</p>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {top.map(([kategori, nilai]) => {
                const max = top[0]?.[1] ?? 1;
                const meta = categoryMeta(kategori);
                return (
                  <li key={kategori}>
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-(--dash-ink)">{meta.label}</span>
                      <span className="tabular text-(--dash-text-secondary)">{rp(nilai)}</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-(--dash-radius-pill) bg-(--dash-surface-sunken)">
                      <div className="h-full rounded-(--dash-radius-pill)" style={{ width: `${(nilai / max) * 100}%`, background: meta.color }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      {settings.revenueTarget > 0 ? (
        <Card title="Target pendapatan" subtitle="Bulan berjalan">
          <ProgressBar value={monthRevenue} max={settings.revenueTarget} label="Target pendapatan" hint="terkumpul" />
        </Card>
      ) : null}
    </div>
  );
}
