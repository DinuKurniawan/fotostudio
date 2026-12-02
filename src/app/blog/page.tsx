import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { PostList } from "@/components/public/post-list";
import { EmptyState } from "@/components/public/empty-state";
import { ArrowRight } from "@/components/public/icons";
import { formatDate, postCategories, readingTime } from "@/lib/posts";
import { siteConfig } from "@/lib/site-config";
import { getPublicPosts } from "@/lib/public/queries";

const BLUR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='8' height='8' fill='%23e6e0d8'/%3E%3C/svg%3E";

export const metadata: Metadata = {
  title: "Journal — Lenscraft Photography",
  description:
    "Catatan studio soal persiapan sesi, inspirasi pose, rekomendasi outfit, dan di balik layar liputan.",
  alternates: { canonical: "/blog" },
  openGraph: {
    title: "Journal — Lenscraft Photography",
    description: "Catatan studio soal persiapan sesi, pose, outfit, dan di balik layar.",
    url: "/blog",
    images: [siteConfig.ogImage],
  },
};

export default async function BlogPage() {
  const posts = await getPublicPosts();
  const featured = posts[0];
  const rest = posts.slice(1);

  return (
    <>
      <SiteHeader />
      <main>
        <PageHero
          image={featured?.sampul ?? undefined}
          imageAlt={featured?.sampulAlt}
          eyebrow="Journal"
          title="Catatan dari studio"
          description="Hal-hal yang kami pelajari dari sesi nyata — ditulis tanpa istilah teknis yang bikin pusing."
          crumbs={[{ label: "Beranda", href: "/" }, { label: "Journal" }]}
        />

        {!featured ? (
          <section className="bg-(--pub-sand-50) py-14 md:py-20">
            <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
              <EmptyState
                title="Belum ada artikel yang terbit"
                description="Tulisan baru akan muncul di sini setelah artikel diterbitkan dari dashboard studio."
                action={{ label: "Hubungi studio", href: "/kontak" }}
              />
            </div>
          </section>
        ) : (
          <>
            {/* Featured */}
            <section className="bg-(--pub-sand-50) py-14 md:py-20">
              <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
                <article className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
                  <Link
                    href={`/blog/${featured.slug}`}
                    className="group relative block aspect-[3/2] overflow-hidden rounded-[2px] bg-(--pub-sand-100) lg:col-span-7"
                  >
                    {featured.sampul ? (
                      <Image
                        src={featured.sampul}
                        alt={featured.sampulAlt}
                        fill
                        preload
                        sizes="(min-width: 1024px) 58vw, 100vw"
                        placeholder="blur"
                        blurDataURL={BLUR}
                        className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.02]"
                      />
                    ) : (
                      <span className="absolute inset-0 flex items-end bg-(--pub-ink-900) p-6 text-[11px] uppercase tracking-[0.22em] text-white/70">
                        Journal
                      </span>
                    )}
                  </Link>
                  <div className="lg:col-span-5">
                    <p className="text-[11px] uppercase tracking-[0.22em] text-(--pub-copper-700)">
                      Artikel unggulan · {featured.kategori}
                    </p>
                    <h2 className="mt-4 font-display text-[clamp(28px,3.4vw,40px)] leading-[1.15] text-(--pub-text-on-light)">
                      <Link
                        href={`/blog/${featured.slug}`}
                        className="hover:underline hover:decoration-(--pub-copper-500) hover:underline-offset-4"
                      >
                        {featured.judul}
                      </Link>
                    </h2>
                    <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
                      {featured.ringkasPanjang}
                    </p>
                    <p className="mt-5 text-xs text-(--pub-text-on-light-muted)">
                      <time dateTime={featured.tanggal}>{formatDate(featured.tanggal)}</time> ·{" "}
                      {readingTime(featured)}
                    </p>
                    <Link
                      href={`/blog/${featured.slug}`}
                      className="mt-7 inline-flex h-12 items-center gap-3 rounded-[2px] bg-(--pub-ink-900) px-6 text-[11px] uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-ink-800)"
                    >
                      Baca artikel
                      <ArrowRight className="size-4" />
                    </Link>
                  </div>
                </article>
              </div>
            </section>

            {rest.length > 0 ? (
              <section aria-labelledby="semua-artikel" className="bg-(--pub-sand-100) py-14 md:py-20">
                <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
                  <h2
                    id="semua-artikel"
                    className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.15]"
                  >
                    Semua artikel
                  </h2>
                  <div className="mt-8">
                    <PostList posts={rest} categories={postCategories(rest)} />
                  </div>
                </div>
              </section>
            ) : null}
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
