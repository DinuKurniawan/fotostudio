import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { requireScope, listCategories, listGalleries, listPortfolioPhotos } from "@/lib/dashboard/queries";
import { CATEGORIES } from "@/lib/categories";
import { CONTENT_STATUS, categoryMeta } from "@/lib/dashboard/format";
import { Badge, Card, EmptyState, PageHeader } from "@/components/dashboard/ui";
import { IconChevronLeft, IconImage } from "@/components/dashboard/icons";
import { ManageTabs } from "@/components/dashboard/manage-tabs";
import { CategoryManager } from "./category-manager";
import { NewGalleryButton } from "./gallery-create";

export const instant = false;

export const metadata: Metadata = { title: "Portofolio — Lenscraft" };

const PORTFOLIO_TABS = [
  { key: "kategori", label: "Kategori" },
  { key: "galeri", label: "Galeri" },
  { key: "foto", label: "Foto" },
] as const;

type PortfolioTab = (typeof PORTFOLIO_TABS)[number]["key"];

export default async function PortfolioManagePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; baru?: string }>;
}) {
  const { tab: requestedTab, baru } = await searchParams;
  const tab: PortfolioTab =
    requestedTab === "galeri" || requestedTab === "foto" ? requestedTab : "kategori";

  const user = await requireScope("manage");
  const [categories, galleries, photos] = await Promise.all([
    listCategories(),
    listGalleries(),
    tab === "foto" ? listPortfolioPhotos() : Promise.resolve([]),
  ]);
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
  const photoCount = galleries.reduce((sum, gallery) => sum + gallery._count.photos, 0);
  const missingAlt = photos.filter((photo) => photo.alt.trim().length === 0).length;
  const tabCounts: Record<PortfolioTab, number> = {
    kategori: categories.length,
    galeri: galleries.length,
    foto: photoCount,
  };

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
            {tab !== "foto" ? (
              <NewGalleryButton
                categories={categoryOptions}
                canEdit={canEdit}
                autoOpen={baru === "1" && tab === "galeri"}
              />
            ) : null}
          </div>
        }
      />
      <ManageTabs />

      <nav aria-label="Tampilan portofolio" className="-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max min-w-full gap-1 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) p-1">
          {PORTFOLIO_TABS.map((item) => {
            const selected = item.key === tab;
            return (
              <Link
                key={item.key}
                href={`/dashboard/manage/portofolio?tab=${item.key}`}
                aria-current={selected ? "page" : undefined}
                className={`inline-flex h-9 shrink-0 items-center rounded-(--dash-radius-pill) px-4 text-[13px] font-medium transition-colors ${
                  selected
                    ? "bg-(--dash-surface) text-(--dash-ink) shadow-(--dash-shadow-sm)"
                    : "text-(--dash-text-secondary) hover:text-(--dash-ink)"
                }`}
              >
                {item.label}
                <span
                  className={`tabular ml-2 rounded-full px-1.5 text-[11px] ${
                    selected
                      ? "bg-(--dash-surface-muted) text-(--dash-text-secondary)"
                      : "bg-(--dash-surface) text-(--dash-text-secondary)"
                  }`}
                >
                  {tabCounts[item.key]}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>

      {tab === "kategori" ? (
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
      ) : null}

      {tab === "galeri" ? (
        galleries.length === 0 ? (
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
        )
      ) : null}

      {tab === "foto" ? (
        <Card
          title="Semua foto"
          subtitle={
            photos.length === 0
              ? "Foto ditambahkan dari editor galeri."
              : `${photos.length} foto · ${missingAlt > 0 ? `${missingAlt} belum punya alt text` : "semua punya alt text"}.`
          }
        >
          {photos.length === 0 ? (
            <EmptyState
              icon={<IconImage size={32} />}
              title="Belum ada foto"
              description="Buka salah satu galeri untuk mengunggah foto, mengatur urutan, dan mengisi alt text."
              action={
                galleries.length > 0 ? (
                  <Link
                    href="/dashboard/manage/portofolio?tab=galeri"
                    className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface)"
                  >
                    Buka daftar galeri
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
              {photos.map((photo) => (
                <li key={photo.id}>
                  <Link
                    href={`/dashboard/manage/portofolio/${photo.gallery.id}`}
                    className="group block overflow-hidden rounded-(--dash-radius-inner) border border-(--dash-border) dash-focus"
                  >
                    <div className="relative aspect-[4/5] bg-(--dash-surface-muted)">
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        fill
                        sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 50vw"
                        className="object-cover"
                      />
                      {photo.alt.trim().length === 0 ? (
                        <span className="absolute left-2 top-2">
                          <Badge tone="warning">Alt kosong</Badge>
                        </span>
                      ) : null}
                    </div>
                    <div className="p-3">
                      <p className="truncate text-[13px] font-medium text-(--dash-ink)">{photo.gallery.judul}</p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] leading-4 text-(--dash-text-secondary)">
                        {photo.alt.trim() || "Belum ada alt text"}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {missingAlt > 0 ? (
            <p className="mt-4 text-[12px] text-(--dash-text-tertiary)">
              Foto tanpa alt text tidak akan terindeks baik oleh mesin pencari. Lengkapi lewat editor galeri.
            </p>
          ) : null}
        </Card>
      ) : null}
    </div>
  );
}
