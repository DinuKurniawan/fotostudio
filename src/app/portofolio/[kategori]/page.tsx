import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { PhotoGallery } from "@/components/public/photo-gallery";
import { EmptyState } from "@/components/public/empty-state";
import { CtaBand } from "@/components/public/cta-band";
import { CATEGORIES } from "@/lib/categories";
import { getPublicCategories, getPublicPackages, getPublicPhotos } from "@/lib/public/queries";
import { PackageCard } from "@/components/public/package-card";

type Params = { kategori: string };

export const instant = false;

export function generateStaticParams(): Params[] {
  return CATEGORIES.map((category) => ({ kategori: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { kategori } = await params;
  const category = (await getPublicCategories()).find(
    (item) => item.slug === kategori && item.tampil,
  );
  if (!category) return {};

  const photos = (await getPublicPhotos()).filter((photo) => photo.kategori === category.slug);
  const cover = photos[0];
  const description =
    photos.length > 0
      ? `${category.name} oleh Lenscraft Photography — ${photos.length} foto pilihan. ${category.description}`
      : `${category.name} oleh Lenscraft Photography. ${category.description}`;

  return {
    title: `${category.name} — Portofolio Lenscraft Photography`,
    description,
    alternates: { canonical: `/portofolio/${category.slug}` },
    openGraph: {
      title: `${category.name} — Lenscraft Photography`,
      description,
      url: `/portofolio/${category.slug}`,
      images: cover ? [{ url: cover.src, alt: cover.alt }] : undefined,
    },
  };
}

export default async function CategoryPage({ params }: { params: Promise<Params> }) {
  const { kategori } = await params;
  const category = (await getPublicCategories()).find(
    (item) => item.slug === kategori && item.tampil,
  );
  if (!category) notFound();

  const photos = (await getPublicPhotos()).filter((photo) => photo.kategori === category.slug);
  const cover = photos[0];
  const packages = (await getPublicPackages()).filter((pkg) => pkg.kategori === category.slug);

  return (
    <>
      <SiteHeader active="/portofolio" />
      <main>
        <PageHero
          image={cover?.src}
          imageAlt={cover?.alt}
          eyebrow={category.eyebrow}
          title={category.name}
          description={category.description}
          meta={photos.length > 0 ? `${photos.length} foto dalam kategori ini` : "Belum ada foto"}
          crumbs={[
            { label: "Beranda", href: "/" },
            { label: "Portofolio", href: "/portofolio" },
            { label: category.name },
          ]}
        />

        <section className="bg-(--pub-sand-50) py-14 md:py-20" aria-labelledby="category-gallery">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <h2 id="category-gallery" className="font-display text-[clamp(24px,3vw,32px)]">
                Galeri
              </h2>
              <p className="text-xs text-(--pub-text-on-light-muted)">
                {photos.length > 0 ? `${photos.length} foto · ${category.name}` : `Belum ada foto · ${category.name}`}
              </p>
            </div>
            <div className="mt-8">
              {photos.length === 0 ? (
                <EmptyState
                  title="Kategori ini belum punya karya tayang"
                  description="Foto akan muncul setelah galeri untuk kategori ini diterbitkan dari dashboard studio."
                  action={{ label: "Lihat semua portofolio", href: "/portofolio" }}
                />
              ) : (
                <PhotoGallery photos={photos} />
              )}
            </div>
          </div>
        </section>

        {packages.length > 0 ? (
          <section className="bg-(--pub-sand-100) py-16 md:py-20" aria-labelledby="category-packages">
            <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                Paket
              </p>
              <h2
                id="category-packages"
                className="mt-4 font-display text-[clamp(28px,3.5vw,44px)] leading-[1.12]"
              >
                Paket untuk kategori <span className="font-script text-(--pub-copper-500)">ini</span>
              </h2>

              <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {packages.map((pkg) => (
                  <li key={pkg.id} className="flex">
                    <PackageCard pkg={pkg} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <CtaBand
          title="Siap memesan sesi untuk gaya ini?"
          description="Tentukan tanggal dan kami cek ketersediaannya dalam satu hari kerja."
        />
      </main>
      <SiteFooter />
    </>
  );
}
