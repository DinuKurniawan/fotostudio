import { requireScope, listGalleries } from "@/lib/dashboard/queries";
import { CONTENT_STATUS, categoryMeta } from "@/lib/dashboard/format";
import { Badge, Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconImage } from "@/components/dashboard/icons";

export const instant = false;

export default async function PortfolioManagePage() {
  await requireScope("manage");
  const galleries = await listGalleries();

  return (
    <div className="flex flex-col gap-5">
      <PageHeader title="Portofolio" description="Galeri yang tampil di situs publik." />
      {galleries.length === 0 ? (
        <Card>
          <EmptyState icon={<IconImage size={32} />} title="Belum ada galeri" description="Galeri baru muncul di sini setelah dibuat dari dashboard atau diimpor dari media." />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {galleries.map((gallery) => {
            const status = CONTENT_STATUS[gallery.status];
            const category = categoryMeta(gallery.kategori);
            return (
              <article key={gallery.id} className="overflow-hidden rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface)">
                <div className="aspect-[4/3] bg-(--dash-surface-muted)" aria-hidden="true" />
                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-[16px] font-semibold text-(--dash-ink)">{gallery.judul}</h2>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                  <p className="mt-1 text-[12px] text-(--dash-text-secondary)">
                    {category.label} · {gallery._count.photos} foto
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
