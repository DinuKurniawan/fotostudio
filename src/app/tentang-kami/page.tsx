import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { CtaBand } from "@/components/public/cta-band";
import { ArrowRight, Heart, Sparkle, Shield, Users2, Award } from "@/components/public/icons";
import { ABOUT } from "@/lib/about";
import { siteConfig } from "@/lib/site-config";

const VALUE_ICONS = {
  authentic: Heart,
  personal: Users2,
  detail: Sparkle,
  professional: Shield,
  warm: Heart,
  consistent: Award,
} as const;

export const metadata: Metadata = {
  title: "Tentang Kami — Lenscraft Photography",
  description:
    "Studio fotografi di Jakarta Selatan. Visi, misi, dan nilai yang kami pegang saat menangani setiap sesi.",
  alternates: { canonical: "/tentang-kami" },
  openGraph: {
    title: "Tentang Kami — Lenscraft Photography",
    description: "Visi, misi, dan nilai studio Lenscraft Photography.",
    url: "/tentang-kami",
    images: [siteConfig.ogImage],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${siteConfig.url}/#organization`,
  name: siteConfig.name,
  url: siteConfig.url,
  logo: `${siteConfig.url}/favicon.ico`,
  description: siteConfig.description,
  address: {
    "@type": "PostalAddress",
    streetAddress: siteConfig.address.street,
    addressLocality: siteConfig.address.locality,
    postalCode: siteConfig.address.postalCode,
    addressCountry: siteConfig.address.country,
  },
};

export default function AboutPage() {
  return (
    <>
      <SiteHeader active="/tentang-kami" />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />

        <PageHero
          eyebrow="Tentang Kami"
          title="Studio kecil, standar yang dijaga"
          description="Kami bukan studio besar dengan puluhan fotografer. Justru karena kecil, setiap sesi ditangani orang yang sama dari awal sampai file dikirim."
          meta={`${siteConfig.address.street} · ${siteConfig.address.locality}`}
          crumbs={[{ label: "Beranda", href: "/" }, { label: "Tentang Kami" }]}
        />

        {/* Visi & Misi */}
        <section aria-labelledby="visi-title" className="bg-(--pub-sand-50) py-16 md:py-24">
          <div className="mx-auto grid w-full max-w-[1200px] gap-5 px-6 md:grid-cols-2 md:px-10">
            <article className="border border-(--pub-sand-200) bg-white p-8 md:p-10">
              <h2
                id="visi-title"
                className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)"
              >
                Visi
              </h2>
              <p className="mt-5 font-display text-[clamp(22px,2.6vw,30px)] leading-[1.35] text-(--pub-text-on-light)">
                {ABOUT.visi}
              </p>
            </article>

            <article className="border border-(--pub-sand-200) bg-white p-8 md:p-10">
              <h2 className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                Misi
              </h2>
              <ul className="mt-5 flex flex-col gap-3">
                {ABOUT.misi.map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 text-sm leading-[1.6] text-(--pub-text-on-light-muted)"
                  >
                    <span aria-hidden="true" className="text-(--pub-copper-600)">
                      —
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </section>

        {/* Nilai */}
        <section aria-labelledby="nilai-title" className="bg-(--pub-sand-100) py-16 md:py-24">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <h2
              id="nilai-title"
              className="font-display text-[clamp(26px,3vw,36px)] leading-[1.15]"
            >
              Nilai yang kami pegang
            </h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {ABOUT.nilai.map((nilai) => {
                const Icon = VALUE_ICONS[nilai.icon] ?? Sparkle;
                return (
                  <li key={nilai.nama} className="border-t border-(--pub-sand-200) pt-6">
                    <Icon className="size-7 text-(--pub-ink-900)" />
                    <h3 className="mt-4 text-sm font-medium text-(--pub-text-on-light)">
                      {nilai.nama}
                    </h3>
                    <p className="mt-2 max-w-[38ch] text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                      {nilai.teks}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* Lokasi */}
        <section aria-labelledby="lokasi-title" className="bg-(--pub-sand-50) py-16 md:py-24">
          <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-6 md:grid-cols-2 md:items-center md:px-10">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                Studio
              </p>
              <h2
                id="lokasi-title"
                className="mt-3 font-display text-[clamp(28px,3.5vw,44px)] leading-[1.12]"
              >
                Mampir sebelum <span className="font-script text-(--pub-copper-500)">memesan</span>
              </h2>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
                Lihat ruang, properti, dan pencahayaan langsung. Konsultasi awal tanpa biaya dan
                tanpa kewajiban memesan di hari yang sama.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/studio"
                  className="inline-flex h-12 items-center gap-3 rounded-[2px] bg-(--pub-ink-900) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-ink-800)"
                >
                  Info studio
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/kontak"
                  className="inline-flex h-12 items-center gap-3 rounded-[2px] border border-(--pub-ink-900) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
                >
                  Kontak & peta
                </Link>
              </div>
            </div>

            <dl className="grid gap-6 border border-(--pub-sand-200) bg-white p-8">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  Alamat
                </dt>
                <dd className="mt-1 text-sm leading-[1.6] text-(--pub-text-on-light)">
                  {siteConfig.address.street}, {siteConfig.address.locality}{" "}
                  {siteConfig.address.postalCode}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  WhatsApp
                </dt>
                <dd className="mt-1 text-sm text-(--pub-text-on-light)">
                  {siteConfig.whatsappDisplay}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  Email
                </dt>
                <dd className="mt-1 text-sm text-(--pub-text-on-light)">{siteConfig.email}</dd>
              </div>
            </dl>
          </div>
        </section>

        <CtaBand
          title="Kami senang kalau kamu mampir dulu"
          description="Kunjungi studio, lihat ruang dan properti, lalu putuskan paket tanpa buru-buru."
        />
      </main>
      <SiteFooter />
    </>
  );
}
