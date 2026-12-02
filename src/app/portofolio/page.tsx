import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { CategoryTabs } from "@/components/public/category-tabs";
import { PhotoGallery } from "@/components/public/photo-gallery";
import { EmptyState } from "@/components/public/empty-state";
import { CATEGORIES, categoryOf } from "@/lib/categories";
import { siteConfig } from "@/lib/site-config";
import { getPublicPhotos } from "@/lib/public/queries";
import { CtaBand } from "@/components/public/cta-band";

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
  const photos = await getPublicPhotos();
  /** One slide per category tab, in tab order. Prefer landscape covers so the
   *  wide hero frame crops less of the subject than a portrait shot would. */
  const heroImages = CATEGORIES.flatMap((category) => {
    const inCategory = photos.filter((photo) => photo.kategori === category.slug);
    const cover = inCategory.find((photo) => photo.width >= photo.height) ?? inCategory[0];
    return cover ? [{ src: cover.src, alt: cover.alt }] : [];
  });

  return (
    <>
      <SiteHeader active="/portofolio" />
      <main>
        <PageHero
          images={heroImages}
          eyebrow="Portofolio"
          title="Cerita yang kami abadikan"
          description="Telusuri kategori untuk melihat gaya, suasana, dan hasil akhir tiap sesi — lalu pesan gaya yang paling cocok untukmu."
          crumbs={[{ label: "Beranda", href: "/" }, { label: "Portofolio" }]}
        />
        <Suspense
          fallback={
            <>
              <CategoryTabs />
              <div className="min-h-[420px] bg-(--pub-sand-50)" aria-hidden="true" />
            </>
          }
        >
          <PortfolioContent searchParams={searchParams} photos={photos} />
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
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  photos: Awaited<ReturnType<typeof getPublicPhotos>>;
}) {
  return <PortfolioResults searchParams={searchParams} photos={photos} />;
}

async function PortfolioResults({
  searchParams,
  photos,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
  photos: Awaited<ReturnType<typeof getPublicPhotos>>;
}) {
  const raw = (await searchParams).kategori;
  const slug = Array.isArray(raw) ? raw[0] : raw;
  const active = categoryOf(slug ?? "")?.slug;
  const filtered = active ? photos.filter((photo) => photo.kategori === active) : photos;
  const total = filtered.length;
  const label = active ? CATEGORIES.find((item) => item.slug === active)!.name : "Semua kategori";

  return (
    <>
      <CategoryTabs active={active} />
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
