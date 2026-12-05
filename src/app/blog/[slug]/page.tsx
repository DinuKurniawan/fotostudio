import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { ShareButtons } from "@/components/public/share-buttons";
import { CtaBand } from "@/components/public/cta-band";
import { ArrowRight } from "@/components/public/icons";
import { formatDate, headings, readingTime, slugify } from "@/lib/posts";
import { getPublicPosts } from "@/lib/public/queries";
import { siteConfig } from "@/lib/site-config";

type Params = { slug: string };

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = (await getPublicPosts()).find((item) => item.slug === slug);
  if (!post) return {};
  const seoTitle = post.seoTitle || `${post.judul} — Journal Lenscraft`;
  const seoDescription = post.seoDescription || post.ringkas;
  const seoImage = post.seoImage || post.sampul;
  return {
    title: seoTitle,
    description: seoDescription,
    alternates: { canonical: `/blog/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.seoTitle || post.judul,
      description: seoDescription,
      url: `/blog/${post.slug}`,
      publishedTime: post.tanggal,
      images: seoImage ? [{ url: seoImage, alt: post.sampulAlt }] : undefined,
    },
  };
}

export default async function PostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const posts = await getPublicPosts();
  const post = posts.find((item) => item.slug === slug);
  if (!post) notFound();

  const toc = headings(post);
  const related = posts.filter((item) => item.slug !== post.slug).slice(0, 3);

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: post.judul,
        description: post.ringkas,
        ...(post.sampul ? { image: post.sampul } : {}),
        datePublished: post.tanggal,
        dateModified: post.tanggal,
        author: { "@type": "Person", name: post.penulis },
        publisher: {
          "@type": "Organization",
          name: siteConfig.name,
          url: siteConfig.url,
        },
        mainEntityOfPage: `${siteConfig.url}/blog/${post.slug}`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: siteConfig.url },
          { "@type": "ListItem", position: 2, name: "Journal", item: `${siteConfig.url}/blog` },
          {
            "@type": "ListItem",
            position: 3,
            name: post.judul,
            item: `${siteConfig.url}/blog/${post.slug}`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <SiteHeader />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />

        {/* Hero */}
        <section className="relative isolate flex min-h-[320px] items-end overflow-hidden bg-(--pub-ink-950) text-white md:min-h-[420px]">
          {post.sampul ? (
            <Image
              src={post.sampul}
              alt={post.sampulAlt}
              fill
              preload
              sizes="100vw"
              className="hero-drift -z-10 object-cover"
            />
          ) : null}
          {post.sampul ? (
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10"
              style={{ background: "var(--pub-overlay-hero)" }}
            />
          ) : null}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 -z-10 h-2/5"
            style={{ background: "var(--pub-overlay-hero-top)" }}
          />

          <div className="mx-auto w-full max-w-[820px] px-6 pb-12 pt-28 md:px-10 md:pb-16">
            <nav aria-label="Breadcrumb" className="reveal">
              <ol className="flex flex-wrap items-center gap-2 text-xs text-white/70">
                <li>
                  <Link href="/" className="hover:text-white">
                    Beranda
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li>
                  <Link href="/blog" className="hover:text-white">
                    Journal
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-white">
                  {post.kategori}
                </li>
              </ol>
            </nav>
            <p className="reveal mt-5 text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-300)">
              {post.kategori}
            </p>
            <h1 className="mt-3 font-display text-[clamp(30px,4vw,48px)] leading-[1.12]">
              {post.judul}
            </h1>
            <p className="reveal mt-4 text-sm text-(--pub-text-on-dark-muted)">
              {post.penulis} ·{" "}
              <time dateTime={post.tanggal}>{formatDate(post.tanggal)}</time> ·{" "}
              {readingTime(post)}
            </p>
          </div>
        </section>

        <div className="mx-auto flex w-full max-w-[1200px] gap-12 px-6 py-14 md:px-10 md:py-20">
          {toc.length > 0 ? (
            <aside className="hidden w-[240px] shrink-0 lg:block">
              <div className="sticky top-24">
                <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-(--pub-text-on-light-muted)">
                  Daftar isi
                </p>
                <ol className="mt-4 flex flex-col gap-1 border-l border-(--pub-sand-200)">
                  {toc.map((item) => (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className="block py-1.5 pl-4 text-[13px] leading-[1.45] text-(--pub-text-on-light-muted) hover:text-(--pub-ink-900)"
                      >
                        {item.teks}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </aside>
          ) : null}

          <article className="reveal-on-scroll min-w-0 flex-1">
            <div className="max-w-[680px] text-[17px] leading-[1.75] text-(--pub-text-on-light-muted)">
              {post.isi.length === 0 ? (
                <>
                  <p>{post.ringkas}</p>
                  <p className="mt-6 border-l-2 border-(--pub-copper-500) bg-(--pub-sand-100) px-5 py-4 text-[15px] leading-[1.7]">
                    Isi lengkap artikel ini belum tersedia. Hubungi studio bila kamu butuh
                    detailnya.
                  </p>
                </>
              ) : (
                post.isi.map((block, index) => {
                  if (block.tipe === "h2") {
                    return (
                      <h2
                        key={`${block.teks}-${index}`}
                        id={slugify(block.teks)}
                        className="mt-10 scroll-mt-24 font-display text-[clamp(22px,2.4vw,28px)] leading-[1.25] text-(--pub-text-on-light)"
                      >
                        {block.teks}
                      </h2>
                    );
                  }
                  if (block.tipe === "callout") {
                    return (
                      <aside
                        key={`${block.teks}-${index}`}
                        className="my-8 border-l-2 border-(--pub-copper-500) bg-(--pub-sand-100) px-5 py-4 text-[15px] leading-[1.7]"
                      >
                        {block.teks}
                      </aside>
                    );
                  }
                  return (
                    <p key={`${block.teks}-${index}`} className="mt-5">
                      {block.teks}
                    </p>
                  );
                })
              )}
            </div>

            {/* Mid-article CTA */}
            <div className="mt-12 max-w-[680px] border border-(--pub-sand-200) bg-(--pub-sand-100) p-6">
              <h2 className="font-display text-xl text-(--pub-text-on-light)">
                Mau coba sendiri di studio?
              </h2>
              <p className="mt-2 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                Lihat paket dan tanggal yang masih kosong.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/booking"
                  className="inline-flex h-11 items-center gap-2 rounded-[2px] bg-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-white hover:bg-(--pub-ink-800)"
                >
                  Pesan sesi
                  <ArrowRight className="size-3.5" />
                </Link>
                <Link
                  href="/layanan"
                  className="inline-flex h-11 items-center rounded-[2px] border border-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) hover:bg-(--pub-ink-900) hover:text-white"
                >
                  Lihat paket
                </Link>
              </div>
            </div>

            <div className="mt-10 max-w-[680px]">
              <ShareButtons title={post.judul} url={`${siteConfig.url}/blog/${post.slug}`} />
            </div>
          </article>
        </div>

        {related.length > 0 ? (
          <section aria-labelledby="terkait" className="bg-(--pub-sand-100) py-14 md:py-20">
            <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
              <h2 id="terkait" className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.15]">
                Artikel terkait
              </h2>
              <ul className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {related.map((item) => (
                  <li key={item.slug}>
                    <Link href={`/blog/${item.slug}`} className="group block">
                      <div className="relative aspect-[3/2] overflow-hidden rounded-[2px] bg-(--pub-sand-200)">
                        {item.sampul ? (
                          <Image
                            src={item.sampul}
                            alt={item.sampulAlt}
                            fill
                            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                            loading="lazy"
                            className="object-cover transition-transform duration-[600ms] group-hover:scale-[1.03]"
                          />
                        ) : (
                          <span className="absolute inset-0 flex items-end bg-(--pub-ink-900) p-4 text-[10px] uppercase tracking-[0.2em] text-white/70">
                            Journal
                          </span>
                        )}
                      </div>
                      <p className="mt-4 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-700)">
                        {item.kategori}
                      </p>
                      <h3 className="mt-2 font-display text-xl leading-[1.3] text-(--pub-text-on-light) group-hover:underline group-hover:decoration-(--pub-copper-500) group-hover:underline-offset-4">
                        {item.judul}
                      </h3>
                      <p className="mt-2 text-xs text-(--pub-text-on-light-muted)">
                        <time dateTime={item.tanggal}>{formatDate(item.tanggal)}</time> ·{" "}
                        {readingTime(item)}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        <CtaBand
          title="Siap mengabadikan momenmu?"
          description="Pilih paket dan tanggal yang masih kosong — konsultasi awal tanpa biaya."
        />
      </main>
      <SiteFooter />
    </>
  );
}
