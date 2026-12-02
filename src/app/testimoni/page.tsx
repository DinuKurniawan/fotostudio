import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { ReviewGrid } from "@/components/public/review-grid";
import { ReviewForm } from "@/components/public/review-form";
import { ClientMarquee } from "@/components/public/client-marquee";
import { EmptyState } from "@/components/public/empty-state";
import { CtaBand } from "@/components/public/cta-band";
import { Star, ArrowRight } from "@/components/public/icons";
import { ratingSummary, reviewCategories } from "@/lib/testimonials";
import { getApprovedReviews, getPublicBrands } from "@/lib/public/queries";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Testimoni & Klien — Lenscraft Photography",
  description:
    "Ulasan klien Lenscraft Photography, logo brand yang bekerja sama, dan studi kasus singkat.",
  alternates: { canonical: "/testimoni" },
  openGraph: {
    title: "Testimoni & Klien — Lenscraft Photography",
    description: "Ulasan klien, logo brand, dan studi kasus singkat.",
    url: "/testimoni",
    images: [siteConfig.ogImage],
  },
};

export default async function TestimonialsPage() {
  const [reviews, brands] = await Promise.all([getApprovedReviews(), getPublicBrands()]);
  const summary = ratingSummary(reviews);
  const max = Math.max(...summary.distribution, 1);
  const categories = reviewCategories(reviews);
  const caseStudies = brands.filter((brand) => brand.hasil.length > 0).slice(0, 3);

  const jsonLd =
    reviews.length > 0
      ? {
          "@context": "https://schema.org",
          "@type": "LocalBusiness",
          "@id": `${siteConfig.url}/#localbusiness`,
          name: siteConfig.name,
          url: siteConfig.url,
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: summary.average,
            reviewCount: summary.count,
            bestRating: 5,
            worstRating: 1,
          },
          review: reviews.map((review) => ({
            "@type": "Review",
            author: { "@type": "Person", name: review.nama },
            datePublished: review.tanggal,
            reviewBody: review.kutipan,
            reviewRating: {
              "@type": "Rating",
              ratingValue: review.rating,
              bestRating: 5,
              worstRating: 1,
            },
          })),
        }
      : null;

  return (
    <>
      <SiteHeader />
      <main>
        {jsonLd ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
          />
        ) : null}

        <PageHero
          eyebrow="Testimoni"
          title="Kata mereka yang sudah sesi"
          description="Ulasan ditayangkan apa adanya setelah diperiksa admin. Kalau ada yang kurang, kami lebih suka tahu."
          crumbs={[{ label: "Beranda", href: "/" }, { label: "Testimoni" }]}
        />

        {reviews.length === 0 ? (
          <section className="bg-(--pub-sand-50) py-14 md:py-20">
            <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
              <EmptyState
                title="Belum ada ulasan yang tayang"
                description="Ulasan klien muncul di sini setelah dikirim lewat formulir di bawah dan disetujui admin."
                action={{ label: "Hubungi studio", href: "/kontak" }}
              />
            </div>
          </section>
        ) : (
          <>
            {/* Rating summary */}
            <section aria-labelledby="ringkasan-rating" className="bg-(--pub-sand-50) py-14 md:py-20">
              <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-6 md:grid-cols-12 md:px-10">
                <div className="md:col-span-5">
                  <h2 id="ringkasan-rating" className="sr-only">
                    Ringkasan rating
                  </h2>
                  <p className="font-display text-[clamp(56px,8vw,80px)] leading-none text-(--pub-text-on-light)">
                    {summary.average.toFixed(1)}
                  </p>
                  <div
                    className="mt-3 flex gap-1 text-(--pub-copper-500)"
                    role="img"
                    aria-label={`Rata-rata ${summary.average} dari 5 bintang`}
                  >
                    {Array.from({ length: 5 }, (_, index) => (
                      <Star
                        key={index}
                        className={`size-5 ${index < Math.round(summary.average) ? "" : "opacity-25"}`}
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-sm text-(--pub-text-on-light-muted)">
                    Dari {summary.count} ulasan terverifikasi.
                  </p>
                </div>

                <div className="md:col-span-7">
                  <table className="w-full text-sm">
                    <caption className="sr-only">Distribusi rating</caption>
                    <tbody>
                      {[5, 4, 3, 2, 1].map((star, index) => {
                        const count = summary.distribution[index];
                        return (
                          <tr key={star}>
                            <th scope="row" className="w-16 py-1.5 text-left font-normal text-(--pub-text-on-light-muted)">
                              {star} bintang
                            </th>
                            <td className="py-1.5">
                              <span className="block h-2 w-full overflow-hidden rounded-full bg-(--pub-sand-200)">
                                <span
                                  className="block h-full rounded-full bg-(--pub-copper-500)"
                                  style={{ width: `${(count / max) * 100}%` }}
                                />
                              </span>
                            </td>
                            <td className="w-10 py-1.5 pl-3 text-right tabular-nums text-(--pub-text-on-light-muted)">
                              {count}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            {/* Reviews */}
            <section aria-labelledby="ulasan" className="bg-(--pub-sand-100) py-14 md:py-20">
              <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
                <h2 id="ulasan" className="font-display text-[clamp(26px,3vw,36px)] leading-[1.15]">
                  Ulasan klien
                </h2>
                <div className="mt-8">
                  <ReviewGrid reviews={reviews} categories={categories} />
                </div>
              </div>
            </section>
          </>
        )}

        {/* Clients */}
        <section aria-labelledby="klien" className="bg-(--pub-sand-50) py-14 md:py-20">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <h2 id="klien" className="text-center text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-text-on-light-muted)">
              Dipercaya oleh
            </h2>
            <div className="mt-10">
              {brands.length > 0 ? (
                <ClientMarquee clients={brands} />
              ) : (
                <EmptyState
                  title="Belum ada klien yang ditampilkan"
                  description="Logo dan studi kasus brand muncul di sini setelah datanya ditambahkan dari dashboard studio."
                />
              )}
            </div>
          </div>
        </section>

        {caseStudies.length > 0 ? (
          <section aria-labelledby="studi-kasus" className="bg-(--pub-sand-100) py-14 md:py-20">
            <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
              <h2
                id="studi-kasus"
                className="font-display text-[clamp(26px,3vw,36px)] leading-[1.15]"
              >
                Studi kasus
              </h2>
              <ul className="mt-8 grid gap-5 md:grid-cols-3">
                {caseStudies.map((client) => (
                  <li key={client.id} className="flex flex-col border border-(--pub-sand-200) bg-white p-6">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-700)">
                      {client.sektor}
                    </p>
                    <h3 className="mt-2 font-display text-2xl text-(--pub-text-on-light)">
                      {client.nama}
                    </h3>
                    {client.pekerjaan ? (
                      <p className="mt-3 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                        {client.pekerjaan}
                      </p>
                    ) : null}
                    <p className="mt-4 border-t border-(--pub-sand-200) pt-4 text-sm leading-[1.65] text-(--pub-text-on-light)">
                      {client.hasil}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {/* Write a review */}
        <section aria-labelledby="tulis-ulasan" className="bg-(--pub-sand-50) py-14 md:py-20">
          <div className="mx-auto w-full max-w-[820px] px-6 md:px-10">
            <h2
              id="tulis-ulasan"
              className="font-display text-[clamp(26px,3vw,36px)] leading-[1.15]"
            >
              Sudah sesi bersama kami?
            </h2>
            <p className="mt-3 mb-8 max-w-[60ch] text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
              Ulasan jujur lebih berguna daripada pujian. Semua ulasan masuk antrean moderasi
              sebelum tayang.
            </p>
            <ReviewForm />
            <p className="mt-6 text-xs text-(--pub-text-on-light-muted)">
              Ingin menyampaikan keluhan langsung?{" "}
              <Link href="/kontak" className="text-(--pub-copper-700) underline underline-offset-4">
                Hubungi admin
              </Link>
              .
            </p>
          </div>
        </section>

        <CtaBand
          title="Jadi klien berikutnya"
          description="Lihat tanggal yang masih tersedia dan pesan sesi tanpa biaya konsultasi."
        />
        <div className="bg-(--pub-sand-50) pb-14">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <Link
              href="/portofolio"
              className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-700) hover:text-(--pub-ink-900)"
            >
              Lihat portofolio lengkap
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
