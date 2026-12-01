import { requireScope } from "@/lib/dashboard/queries";
import { ADDONS, formatRupiah, packagesOf } from "@/lib/packages";
import { CATEGORIES } from "@/lib/categories";
import { Card, PageHeader } from "@/components/dashboard/ui";
import { categoryMeta } from "@/lib/dashboard/format";

export const instant = false;

export default async function ServicesManagePage() {
  await requireScope("manage");

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Layanan & Paket" description="Harga dan fasilitas yang ditampilkan di halaman Layanan." />
      {CATEGORIES.map((category) => (
        <Card key={category.slug} title={category.name} subtitle={category.description}>
          <ul className="divide-y divide-(--dash-border)">
            {packagesOf(category.slug).map((pkg) => {
              const meta = categoryMeta(pkg.kategori);
              return (
                <li key={pkg.id} className="flex flex-wrap items-center gap-3 py-3">
                  <span aria-hidden="true" className="grid size-8 place-items-center rounded-full text-[12px] font-semibold text-white" style={{ background: meta.color }}>
                    {meta.initial}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium text-(--dash-ink)">{pkg.nama}</span>
                    <span className="block text-[12px] text-(--dash-text-secondary)">
                      {pkg.durasiMenit} menit · {pkg.fotoEdit} file edit · maks {pkg.maxOrang} orang
                    </span>
                  </span>
                  <span className="tabular text-right text-[14px] text-(--dash-ink)">{formatRupiah(pkg.harga)}</span>
                  {pkg.populer ? <span className="rounded-(--dash-radius-pill) bg-(--dash-brand-50) px-2 py-0.5 text-[11px] font-medium text-(--dash-brand-700)">Populer</span> : null}
                </li>
              );
            })}
          </ul>
        </Card>
      ))}

      <Card title="Add-on" subtitle={`${ADDONS.length} tambahan tersedia`}>
        <ul className="divide-y divide-(--dash-border)">
          {ADDONS.map((addon) => (
            <li key={addon.id} className="flex items-center justify-between gap-3 py-3">
              <span>
                <span className="block text-[14px] text-(--dash-ink)">{addon.nama}</span>
                <span className="block text-[12px] text-(--dash-text-secondary)">{addon.keterangan}</span>
              </span>
              <span className="tabular text-[14px] text-(--dash-ink)">{formatRupiah(addon.harga)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
