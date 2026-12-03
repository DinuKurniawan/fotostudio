import Image from "next/image";
import Link from "next/link";
import { requireScope, listCategories, listGalleries } from "@/lib/dashboard/queries";
import { CATEGORIES } from "@/lib/categories";
import { CONTENT_STATUS, categoryMeta } from "@/lib/dashboard/format";
import { Badge, Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft, IconImage } from "@/components/dashboard/icons";
import { CategoryManager } from "./category-manager";
import { NewGalleryButton } from "./gallery-create";

export const instant = false;

export default async function PortfolioManagePage() {
  const user = await requireScope("manage");
  const [categories, galleries] = await Promise.all([listCategories(), listGalleries()]);
  const canEdit = user.role === "OWNER" || user.role === "EDITOR";
  const counts = galleries.reduce<Record<string, number>>((acc, gallery) => {
    acc[gallery.kategori] = (acc[gallery.kategori] ?? 0) + 1;
    return acc;
  }, {});
  const categoryOptions =
    categories.length > 0
      ? categories.map((category) => ({ slug: category.slug, name: category.nama }))
      : CATEGORIES.map((category) => ({ slug: category.slug, name: category.name }));
  const categoryNames = new Map(categories.map((category) => [category.slug, category.nama]));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Portofolio"
        description="Kategori, galeri, dan foto yang tampil di situs publik."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/manage"
              className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
            >
              <IconChevronLeft size={16} />
              Kembali
            </Link>
            <NewGalleryButton categories={categoryOptions} canEdit={canEdit} />
          </div>
        }
      />
      <CategoryManager
        categories={categories.map((category) => ({
          slug: category.slug,
          nama: category.nama,
          tab: category.tab,
          eyebrow: category.eyebrow,
          deskripsi: category.deskripsi,
          urutan: category.urutan,
          tampil: category.tampil,
        }))}
        counts={counts}
        canEdit={canEdit}
      />
      {galleries.length === 0 ? (
        <Card>
          <EmptyState
            icon={<IconImage size={32} />}
            title="Belum ada galeri"
            description="Buat galeri pertama, lalu tambahkan fotonya dan pilih sampul untuk tab kategori."
            action={<NewGalleryButton categories={categoryOptions} canEdit={canEdit} />}
          />
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {galleries.map((gallery) => {
            const status = CONTENT_STATUS[gallery.status];
            const category = categoryMeta(gallery.kategori);
            const cover =
              gallery.sampul && gallery.photos.some((photo) => photo.src === gallery.sampul)
                ? gallery.sampul
                : null;
            return (
              <Link
                key={gallery.id}
                href={`/dashboard/manage/portofolio/${gallery.id}`}
                className="group overflow-hidden rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) transition-colors hover:border-(--dash-border-strong) dash-focus"
              >
                <div className="relative aspect-[4/3] bg-(--dash-surface-muted)">
                  {cover ? (
                    <Image
                      src={cover}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw"
                      className="object-cover"
                    />
                  ) : (
                    <span className="absolute inset-0 grid place-items-center text-[13px] text-(--dash-text-tertiary)">
                      {gallery._count.photos === 0 ? "Belum ada foto" : "Tanpa sampul"}
                    </span>
                  )}
                  <div className="absolute left-3 top-3">
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                </div>
                <div className="p-5">
                  <h2 className="text-[16px] font-semibold text-(--dash-ink) group-hover:underline group-hover:underline-offset-4">
                    {gallery.judul}
                  </h2>
                  <p className="mt-1 text-[12px] text-(--dash-text-secondary)">
                    {categoryNames.get(gallery.kategori) ?? category.label} · {gallery._count.photos} foto
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
