import type { Metadata } from "next";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { CategoryTabs } from "@/components/public/category-tabs";
import { ResumeCategory } from "@/components/public/resume-category";
import { PhotoGallery } from "@/components/public/photo-gallery";
import { EmptyState } from "@/components/public/empty-state";
import { siteConfig } from "@/lib/site-config";
import {
  getPublicCategories,
  getPublicCategoryCovers,
  getPublicPhotos,
  type PublicCategory,
} from "@/lib/public/queries";
import { CtaBand } from "@/components/public/cta-band";
import { PORTFOLIO_CATEGORY_COOKIE } from "@/lib/public-storage";

export const metadata: Metadata = {
  title: "Portofolio — Lenscraft Photography",
  description:
    "Kumpulan karya Lenscraft Photography: wedding, graduation, family, product, dan self-photo studio di Jakarta.",
  alternates: { canonical: "/portofolio" },
  openGraph: {
    title: "Portofolio — Lenscraft Photography",
    description:
      "Kumpulan karya Lenscraft Photography: wedding, graduation, family, product, dan self-photo studio di Jakarta.",
    url: "/portofolio",
    images: [siteConfig.ogImage],
  },
};

export default async function PortfolioPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [photos, categories, covers] = await Promise.all([
    getPublicPhotos(),
    getPublicCategories(),
    getPublicCategoryCovers(),
  ]);
  const tabs = categories.filter((category) => category.tampil);
  /** One slide per visible tab, in tab order. The cover picked in the dashboard
   *  wins; otherwise fall back to a landscape photo from the feed. Legacy
   *  galleries can reuse the same cover across categories, so slides are
   *  deduplicated by src before they reach the hero. */
  const heroImages = tabs
    .flatMap((category) => {
      const chosen = covers[category.slug];
      if (chosen) return [{ ...chosen, label: category.tab }];
      const inCategory = photos.filter((photo) => photo.kategori === category.slug);
      const cover = inCategory.find((photo) => photo.width >= photo.height) ?? inCategory[0];
      return cover ? [{ src: cover.src, alt: cover.alt, label: category.tab }] : [];
    })
    .filter((slide, i, all) => all.findIndex((item) => item.src === slide.src) === i);

  return (
    <>
      <SiteHeader active="/portofolio" />
      <main>
        <PageHero
          images={heroImages}
          eyebrow="Portofolio"
          title="Cerita yang kami abadikan"
          description="Telusuri kategori untuk melihat gaya, suasana, dan hasil akhir tiap sesi — lalu pesan gaya yang paling cocok untukmu."
          meta={`${photos.length} karya · ${tabs.length} kategori`}
          crumbs={[{ label: "Beranda", href: "/" }, { label: "Portofolio" }]}
        />
        <Suspense
          fallback={
            <>
              <CategoryTabs categories={tabs} />
              <div className="min-h-[420px] bg-(--pub-sand-50)" aria-hidden="true" />
            </>
          }
        >
          <PortfolioContent searchParams={searchParams} photos={photos} categories={categories} />
        </Suspense>
        <CtaBand
          title="Punya konsep sendiri?"
          description="Ceritakan idemu — kami bantu terjemahkan jadi urutan foto dan jadwal yang realistis."
        />
      </main>
      <SiteFooter />
    </>
  );
}

function PortfolioContent({
  searchParams,
  photos,
  categories,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  photos: Awaited<ReturnType<typeof getPublicPhotos>>;
  categories: PublicCategory[];
}) {
  return <PortfolioResults searchParams={searchParams} photos={photos} categories={categories} />;
}

async function PortfolioResults({
  searchParams,
  photos,
  categories,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  photos: Awaited<ReturnType<typeof getPublicPhotos>>;
  categories: PublicCategory[];
}) {
  const raw = (await searchParams).kategori;
  const slug = Array.isArray(raw) ? raw[0] : raw;
  /** A functional preference set by CategoryTabs; only used when the URL does
   *  not already choose a filter, so shared links stay authoritative. */
  const remembered =
    slug === undefined ? (await cookies()).get(PORTFOLIO_CATEGORY_COOKIE)?.value : undefined;
  const tabs = categories.filter((category) => category.tampil);
  const active = tabs.some((category) => category.slug === (slug ?? remembered))
    ? (slug ?? remembered ?? undefined)
    : undefined;
  const filtered = active ? photos.filter((photo) => photo.kategori === active) : photos;
  const total = filtered.length;
  const label = active
    ? tabs.find((item) => item.slug === active)?.name ?? "Semua kategori"
    : "Semua kategori";

  return (
    <>
      <CategoryTabs active={active} categories={tabs} />
      {active ? null : (
        <ResumeCategory categories={tabs.map(({ slug, name }) => ({ slug, name }))} />
      )}
      <section className="bg-(--pub-sand-50) py-14 md:py-20" aria-labelledby="gallery-title">
        <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
            <h2 id="gallery-title" className="font-display text-[clamp(24px,3vw,32px)]">
              {label}
            </h2>
            <p className="text-xs text-(--pub-text-on-light-muted)">
              {total > 0 ? `${total} foto · diperbarui berkala` : "Belum ada foto"}
            </p>
          </div>
          <div className="mt-8">
            {total === 0 ? (
              <EmptyState
                title="Belum ada karya yang tayang"
                description="Foto akan muncul di sini setelah galeri sesi nyata diterbitkan dari dashboard studio."
                action={{ label: "Hubungi studio", href: "/kontak" }}
              />
            ) : (
              <PhotoGallery photos={filtered} />
            )}
          </div>
        </div>
      </section>
    </>
  );
}
