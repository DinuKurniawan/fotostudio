import type { Metadata } from "next";
import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatRupiah } from "@/lib/packages";
import { getPublicCategories, getApprovedReviews, getPublicPackages, getPublicPhotos } from "@/lib/public/queries";
import { getPublicHome, getPublicSiteProfile } from "@/lib/content-store";
import { siteConfig } from "@/lib/site-config";
import { RevealOnScroll } from "@/components/public/reveal-on-scroll";
import { ShowreelButton } from "@/components/public/showreel";
import { Testimonials } from "@/components/public/testimonials";
import { EmptyState } from "@/components/public/empty-state";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import {
  ArrowRight,
  Award,
  Calendar,
  Check,
  Heart,
  Printer,
  Users,
} from "@/components/public/icons";

const valueIcons = { award: Award, heart: Heart, print: Printer, users: Users } as const;

export const metadata: Metadata = {
  title: "Lenscraft Photography - Studio Foto Sinematik di Jakarta",
  description:
    "Studio fotografi profesional di Jakarta untuk pernikahan, keluarga, wisuda, dan brand.",
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "Lenscraft Photography",
    title: "Lenscraft Photography",
    description:
      "Studio fotografi profesional di Jakarta untuk pernikahan, keluarga, wisuda, dan brand.",
    images: [siteConfig.ogImage],
  },
};

export default async function HomePage() {
  const [content, profile, photos, reviews, packages, categories] = await Promise.all([
    getPublicHome(),
    getPublicSiteProfile(),
    getPublicPhotos(),
    getApprovedReviews(),
    getPublicPackages(),
    getPublicCategories(),
  ]);
  const { hero, valueProps, finalCta } = content;

  /** Wedding cover for structured data; the hero keeps its own art-directed frame. */
  const heroPhoto = photos.find((photo) => photo.kategori === "wedding");
  const featured = categories
    .filter((category) => category.tampil)
    .map((category) => ({
      category,
      photos: photos.filter((photo) => photo.kategori === category.slug),
    }))
    .filter((item) => item.photos.length > 0);

  const picked = reviews.filter((review) => review.tampilDiHome);
  const homeReviews = (picked.length > 0 ? picked : reviews).slice(0, 4);
  const testimonialItems = homeReviews.map((review) => ({
    quote: review.kutipan,
    name: review.nama,
    session: review.sesi,
    rating: review.rating,
    avatar: review.foto,
    avatarAlt: review.fotoAlt,
  }));

  const popular = packages.filter((pkg) => pkg.populer).slice(0, 3);
  const homePackages = popular.length > 0 ? popular : packages.slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "PhotographyBusiness",
    name: profile.name,
    url: profile.url,
    description: profile.description,
    image: heroPhoto ? heroPhoto.src : new URL(hero.image.src, profile.url).toString(),
    telephone: profile.whatsappDisplay,
    email: profile.email,
    priceRange: profile.priceRange,
    address: {
      "@type": "PostalAddress",
      streetAddress: profile.address.street,
      addressLocality: profile.address.locality,
      postalCode: profile.address.postalCode,
      addressCountry: profile.address.country,
    },
  };

  return (
    <>
      <SiteHeader active="/" />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <RevealOnScroll />

        {/* 1 — HERO */}
        <section className="relative isolate flex min-h-[min(100svh,760px)] flex-col overflow-hidden bg-(--pub-ink-950) text-(--pub-text-on-dark) on-dark">
          <Image
            src={hero.image.src}
            alt={hero.image.alt}
            fill
            preload
            sizes="100vw"
            className="-z-10 object-cover object-[76%_center] md:object-top"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10"
            style={{ background: "var(--pub-overlay-hero)" }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-(--pub-ink-950)/50 md:bg-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -z-10 h-1/3"
            style={{ background: "var(--pub-overlay-hero-top)" }}
          />

          <div className="mx-auto flex w-full max-w-[1200px] flex-1 items-center px-6 py-16 md:px-10 md:pr-24">
            <div className="max-w-[560px]">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-300)">
                {hero.eyebrow}
              </p>
              <h1 className="mt-5 font-display text-[clamp(44px,6vw,72px)] leading-[1.05] tracking-[-0.01em]">
                {hero.title.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
                <span className="block font-script text-[clamp(48px,6.5vw,80px)] leading-[0.9] text-(--pub-copper-300) md:-mt-2">
                  {hero.script}
                </span>
              </h1>
              <p className="mt-6 max-w-[46ch] text-[15px] leading-[1.65] text-(--pub-text-on-dark-muted)">
                {hero.description}
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <Link
                  href={hero.primaryCta.href}
                  className="inline-flex h-12 items-center gap-3 rounded-[2px] bg-(--pub-copper-600) px-6 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-copper-700)"
                >
                  {hero.primaryCta.label}
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href={hero.secondaryCta.href}
                  className="inline-flex h-12 items-center border border-white/70 px-6 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-white/10"
                >
                  {hero.secondaryCta.label}
                </Link>
                <ShowreelButton
                  url={hero.showreel.url}
                  label={hero.showreel.label}
                  duration={hero.showreel.duration}
                />
              </div>
            </div>
          </div>

          <ul
            aria-label="Media sosial"
            className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col items-center gap-5 md:flex"
          >
            {profile.socials.map((social) => (
              <li key={social.label}>
                <a
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-[10px] uppercase tracking-[0.25em] text-white/55 transition-colors hover:text-(--pub-copper-300) [writing-mode:vertical-rl]"
                >
                  {social.label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        {/* 2 — VALUE PROPS */}
        <section aria-labelledby="value-props-title" className="bg-(--pub-sand-100)">
          <h2 id="value-props-title" className="sr-only">
            Kenapa memilih kami
          </h2>
          <ul className="mx-auto grid w-full max-w-[1200px] grid-cols-1 divide-y divide-(--pub-sand-200) px-6 sm:grid-cols-2 md:px-10 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
            {valueProps.map((item) => {
              const Icon = valueIcons[item.icon as keyof typeof valueIcons];
              return (
                <li key={item.title} className="reveal-on-scroll flex gap-4 py-8 sm:px-6 lg:px-8">
                  <Icon className="mt-0.5 size-7 shrink-0 text-(--pub-ink-900)" />
                  <div>
                    <h3 className="text-[13px] font-semibold text-(--pub-text-on-light)">{item.title}</h3>
                    <p className="mt-1.5 text-xs leading-[1.6] text-(--pub-text-on-light-muted)">
                      {item.text}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        {/* 3 — FEATURED WORK */}
        <section className="bg-(--pub-sand-50) py-20 md:py-28">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <div className="reveal-on-scroll flex flex-col justify-between gap-6 md:flex-row md:items-end">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                  Featured Work
                </p>
                <h2 className="mt-4 font-display text-[clamp(32px,4vw,44px)] leading-[1.12] text-(--pub-text-on-light)">
                  Karya yang kami{" "}
                  <span className="font-script text-(--pub-copper-500)">cintai</span>
                </h2>
              </div>
              <p className="max-w-sm text-sm leading-[1.6] text-(--pub-text-on-light-muted)">
                Pilih kategori untuk melihat cerita lengkap di balik setiap frame.
              </p>
            </div>

            {featured.length === 0 ? (
              <div className="mt-10">
                <EmptyState
                  title="Belum ada karya yang tayang"
                  description="Galeri akan muncul di sini setelah foto sesi nyata diterbitkan dari dashboard studio."
                  action={{ label: "Hubungi studio", href: "/kontak" }}
                />
              </div>
            ) : (
              <>
                <ul className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
                  {featured.map(({ category, photos: categoryPhotos }, i) => {
                    const cover = categoryPhotos[0];
                    return (
                      <li
                        key={category.slug}
                        className="reveal-on-scroll"
                        style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
                      >
                        <Link
                          href={`/portofolio/${category.slug}`}
                          className="group relative block aspect-[3/4] overflow-hidden rounded-[2px] bg-(--pub-ink-900)"
                        >
                          <Image
                            src={cover.src}
                            alt={cover.alt}
                            fill
                            sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
                            className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.04]"
                          />
                          <div
                            aria-hidden="true"
                            className="absolute inset-0 transition-opacity"
                            style={{ background: "var(--pub-overlay-card)" }}
                          />
                          <div className="absolute inset-x-0 bottom-0 p-4">
                            <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-white">
                              {category.name}
                            </p>
                            <p className="mt-1 text-xs text-white/70">
                              {categoryPhotos.length} foto
                            </p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>

                <div className="reveal-on-scroll mt-10 flex justify-center">
                  <Link
                    href="/portofolio"
                    className="inline-flex h-12 items-center gap-3 rounded-[2px] bg-(--pub-ink-900) px-6 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-ink-800)"
                  >
                    Lihat Semua Karya
                    <ArrowRight className="size-4" />
                  </Link>
                </div>
              </>
            )}
          </div>
        </section>

        {/* 4 — TESTIMONIALS + ABOUT */}
        <section className="bg-(--pub-ink-900) py-20 text-(--pub-text-on-dark) md:py-28 on-dark">
          <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-6 md:grid-cols-2 md:gap-0 md:px-10">
            <div className="reveal-on-scroll md:pr-10">
              <h2 className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-500)">
                Testimoni
              </h2>
              <div className="mt-6">
                {testimonialItems.length > 0 ? (
                  <Testimonials items={testimonialItems} />
                ) : (
                  <div className="border border-white/15 p-6">
                    <p className="font-display text-xl leading-[1.4] text-white">
                      Belum ada ulasan yang tayang.
                    </p>
                    <p className="mt-2 text-sm leading-[1.6] text-(--pub-text-on-dark-muted)">
                      Ulasan klien muncul di sini setelah dikirim dan disetujui admin.
                    </p>
                    <Link
                      href="/testimoni"
                      className="mt-5 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-300) hover:text-white"
                    >
                      Halaman testimoni
                      <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>

            <div className="reveal-on-scroll md:border-l md:border-(--pub-ink-800) md:pl-10">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-500)">
                Tentang studio
              </p>
              <h2 className="mt-4 font-display text-[clamp(28px,3vw,32px)] leading-[1.15]">
                Di balik <span className="font-script text-(--pub-copper-300)">lensa</span>
              </h2>
              <p className="mt-5 text-sm leading-[1.7] text-(--pub-text-on-dark-muted)">
                {profile.description}
              </p>
              <Link
                href="/tentang-kami"
                className="mt-7 inline-flex h-12 items-center gap-3 rounded-[2px] bg-(--pub-copper-600) px-6 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-copper-700)"
              >
                Selengkapnya
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* 5 — PACKAGES */}
        <section className="bg-(--pub-sand-50) py-20 md:py-28">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <div className="reveal-on-scroll max-w-lg">
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                Paket Populer
              </p>
              <h2 className="mt-4 font-display text-[clamp(32px,4vw,44px)] leading-[1.12] text-(--pub-text-on-light)">
                Mulai dari yang <span className="font-script text-(--pub-copper-500)">pas</span>
              </h2>
            </div>

            <ul className="mt-10 grid gap-5 md:grid-cols-3">
              {homePackages.map((pkg, i) => {
                const inclusions = [
                  `${pkg.fotoEdit} foto edit`,
                  ...pkg.fasilitas.filter((item) => item.ada).map((item) => item.label),
                ].slice(0, 3);
                return (
                  <li
                    key={pkg.id}
                    className="reveal-on-scroll flex flex-col border border-(--pub-sand-200) bg-white p-7"
                    style={{ "--reveal-delay": `${i * 80}ms` } as CSSProperties}
                  >
                    <h3 className="font-display text-2xl text-(--pub-text-on-light)">{pkg.nama}</h3>
                    <p className="mt-3 text-[11px] uppercase tracking-[0.12em] text-(--pub-text-on-light-muted)">
                      Mulai dari
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-(--pub-text-on-light)">
                      {formatRupiah(pkg.harga)}
                    </p>
                    <ul className="mt-6 flex flex-1 flex-col gap-3 border-t border-(--pub-sand-200) pt-6">
                      {inclusions.map((item) => (
                        <li key={item} className="flex gap-2.5 text-sm leading-[1.5] text-(--pub-text-on-light-muted)">
                          <Check className="mt-0.5 size-4 shrink-0 text-(--pub-copper-600)" />
                          {item}
                        </li>
                      ))}
                    </ul>
                    <Link
                      href={`/layanan#kategori-${pkg.kategori}`}
                      className="mt-7 inline-flex h-12 items-center justify-center gap-2 rounded-[2px] border border-(--pub-ink-900) text-[11px] font-medium uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
                    >
                      Lihat Paket
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* 6 — CTA BAND */}
        <section className="bg-(--pub-sand-100) py-16 md:py-20">
          <div className="reveal-on-scroll mx-auto flex w-full max-w-[1200px] flex-col items-start gap-8 px-6 md:flex-row md:items-center md:px-10">
            <span
              aria-hidden="true"
              className="flex size-[72px] shrink-0 items-center justify-center rounded-full bg-(--pub-ink-900) text-white"
            >
              <Calendar className="size-7" />
            </span>
            <div className="flex-1">
              <h2 className="max-w-[18ch] font-display text-[clamp(26px,3vw,32px)] leading-[1.15] text-(--pub-text-on-light)">
                {finalCta.title}
              </h2>
              <p className="mt-2 text-sm text-(--pub-text-on-light-muted)">{finalCta.description}</p>
            </div>
            <Link
              href={finalCta.cta.href}
              className="inline-flex h-12 shrink-0 items-center gap-3 rounded-[2px] bg-(--pub-ink-900) px-7 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-ink-800)"
            >
              {finalCta.cta.label}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
