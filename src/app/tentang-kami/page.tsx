import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { CtaBand } from "@/components/public/cta-band";
import { MapEmbed } from "@/components/public/map-embed";
import { OpenBadge } from "@/components/public/contact-info";
import {
  ArrowRight,
  Award,
  Camera,
  Heart,
  Mail,
  MapPin,
  Phone,
  Shield,
  Users,
  Users2,
} from "@/components/public/icons";
import { getPublicAbout, getPublicSiteProfile } from "@/lib/content-store";
import { ABOUT } from "@/lib/about";
import { whatsappLinkFor } from "@/lib/site-config";

const VALUE_ICONS = {
  authentic: Heart,
  personal: Users,
  detail: Camera,
  professional: Shield,
  warm: Users2,
  consistent: Award,
} as const;

const OG_IMAGE = {
  url: "/images/og/tentang-kami.jpg",
  width: 1200,
  height: 630,
  alt: "Fotografer Lenscraft memotret di ruang studio",
};

export const metadata: Metadata = {
  title: "Tentang Kami — Lenscraft Photography",
  description:
    "Studio fotografi di Jakarta Selatan. Visi, misi, tim, cerita, dan standar kerja yang kami pegang di setiap sesi.",
  alternates: { canonical: "/tentang-kami" },
  openGraph: {
    title: "Tentang Kami — Lenscraft Photography",
    description: "Tim, cerita, dan standar kerja studio Lenscraft Photography.",
    url: "/tentang-kami",
    images: [OG_IMAGE],
  },
};

const DAY_NAMES = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default async function AboutPage() {
  const [content, profile] = await Promise.all([getPublicAbout(), getPublicSiteProfile()]);
  const { page } = ABOUT;
  const whatsappHref = whatsappLinkFor(
    profile.whatsapp,
    "Halo, saya ingin bertanya soal sesi foto.",
  );
  const city = profile.address.locality.split(",").at(-1)?.trim() || profile.address.locality;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "LocalBusiness"],
        "@id": `${profile.url}/#localbusiness`,
        name: profile.name,
        url: profile.url,
        logo: `${profile.url}/brand/lenscraft/lenscraft-icon.svg`,
        image: [`${profile.url}${page.hero.src}`],
        description: profile.description,
        telephone: profile.phone,
        email: profile.email,
        priceRange: profile.priceRange,
        foundingDate: "2016",
        address: {
          "@type": "PostalAddress",
          streetAddress: profile.address.street,
          addressLocality: profile.address.locality,
          postalCode: profile.address.postalCode,
          addressCountry: profile.address.country,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: profile.geo.latitude,
          longitude: profile.geo.longitude,
        },
        openingHoursSpecification: profile.hours.map((entry) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: DAY_NAMES[entry.day],
          opens: entry.open,
          closes: entry.close,
        })),
        sameAs: profile.socials.map((social) => social.href),
      },
      {
        "@type": "AboutPage",
        "@id": `${profile.url}/tentang-kami#aboutpage`,
        url: `${profile.url}/tentang-kami`,
        name: "Tentang Kami — Lenscraft Photography",
        description: profile.description,
        about: { "@id": `${profile.url}/#localbusiness` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${profile.url}${page.hero.src}`,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${profile.url}/tentang-kami#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: `${profile.url}/` },
          {
            "@type": "ListItem",
            position: 2,
            name: "Tentang Kami",
            item: `${profile.url}/tentang-kami`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <SiteHeader active="/tentang-kami" />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />

        {/* Hero: magazine masthead, deliberately not the studio page's split panel. */}
        <section className="on-dark relative bg-(--pub-ink-950) text-white">
          <div className="mx-auto w-full max-w-[1200px] px-6 pb-10 pt-28 md:px-10 md:pb-14 md:pt-32">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-2 text-xs text-white/70">
                <li>
                  <Link href="/" className="transition-colors hover:text-white">
                    Beranda
                  </Link>
                </li>
                <li aria-hidden="true">/</li>
                <li aria-current="page" className="text-white">
                  Tentang Kami
                </li>
              </ol>
            </nav>

            <div className="reveal mt-6 grid gap-6 md:grid-cols-[1.15fr_0.85fr] md:items-end md:gap-14">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-300)">
                  {content.hero.eyebrow}
                </p>
                <h1 className="mt-3 max-w-[16ch] font-display text-[clamp(42px,5.5vw,68px)] leading-[1.05] tracking-[-0.01em]">
                  {content.hero.title}
                </h1>
              </div>

              <div className="md:pb-1">
                <p className="max-w-[46ch] text-[15px] leading-[1.65] text-(--pub-text-on-dark-muted)">
                  {content.hero.description}
                </p>
                <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-white/55">
                  {profile.address.street} &middot; {city}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    href="/booking"
                    className="inline-flex h-11 items-center gap-3 rounded-[2px] bg-(--pub-copper-600) px-5 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-copper-700)"
                  >
                    Pesan sesi
                    <ArrowRight className="size-4" />
                  </Link>
                  <Link
                    href="/portofolio"
                    className="inline-flex h-11 items-center border border-white/60 px-5 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-white/10"
                  >
                    Lihat portofolio
                  </Link>
                </div>
              </div>
            </div>

            <figure className="mt-10 md:mt-12">
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-(--pub-ink-900) md:aspect-[2.5/1]">
                <Image
                  src={page.hero.src}
                  alt={page.hero.alt}
                  fill
                  preload
                  sizes="(min-width: 1200px) 1120px, 100vw"
                  className="hero-drift object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 ring-1 ring-inset ring-white/10"
                />
              </div>
              <figcaption className="mt-3 text-[10px] uppercase tracking-[0.18em] text-white/50">
                Ruang studio &middot; Jl. Senopati 21
              </figcaption>
            </figure>
          </div>
        </section>

        {/* Stats */}
        <section aria-label="Studio dalam angka" className="border-b border-(--pub-sand-200) bg-(--pub-sand-50)">
          <dl className="mx-auto grid w-full max-w-[1200px] grid-cols-2 gap-px bg-(--pub-sand-200) md:grid-cols-4">
            {page.stats.map((stat) => (
              <div key={stat.label} className="bg-(--pub-sand-50) px-6 py-7 md:px-8 md:py-9">
                <dt className="text-[11px] uppercase tracking-[0.12em] text-(--pub-text-on-light-muted)">
                  {stat.label}
                </dt>
                <dd className="mt-2 font-display text-[clamp(30px,4vw,44px)] leading-none text-(--pub-text-on-light)">
                  {stat.value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Cerita */}
        <section aria-labelledby="cerita-title" className="bg-white py-16 md:py-24">
          <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-6 md:grid-cols-[0.85fr_1.15fr] md:gap-16 md:px-10">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                Cerita
              </p>
              <h2
                id="cerita-title"
                className="mt-3 font-display text-[clamp(28px,3.5vw,44px)] leading-[1.12]"
              >
                Sepuluh tahun di{" "}
                <span className="font-script text-(--pub-copper-500)">ruang yang sama</span>
              </h2>
              <p className="mt-4 max-w-[44ch] text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
                Kami tidak pindah untuk terlihat lebih besar. Ruang, alamat, dan orang yang
                mengerjakan sesi tetap bisa kamu temui langsung.
              </p>
              <Link
                href="/portofolio"
                className="mt-7 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-700) hover:text-(--pub-ink-900)"
              >
                Lihat hasil kerja
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <ol className="border-l border-(--pub-sand-200)">
              {page.timeline.map((entry) => (
                <li key={entry.year} className="relative pb-8 pl-8 last:pb-0">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[5px] top-2 size-2.5 rounded-full bg-(--pub-copper-500) ring-4 ring-white"
                  />
                  <p className="font-display text-2xl leading-none text-(--pub-copper-700)">
                    {entry.year}
                  </p>
                  <h3 className="mt-2 text-sm font-medium text-(--pub-text-on-light)">
                    {entry.title}
                  </h3>
                  <p className="mt-2 max-w-[52ch] text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                    {entry.text}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Ruang */}
        <section aria-labelledby="ruang-title" className="bg-(--pub-sand-100) py-16 md:py-24">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                  Ruang
                </p>
                <h2
                  id="ruang-title"
                  className="mt-3 font-display text-[clamp(26px,3vw,36px)] leading-[1.15]"
                >
                  Yang akan kamu pakai
                </h2>
              </div>
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-700) hover:text-(--pub-ink-900)"
              >
                Dokumentasi & akses studio
                <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-5">
              {page.gallery.map((photo, index) => (
                <figure key={photo.src} className={index % 2 === 1 ? "md:mt-10" : undefined}>
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-(--pub-sand-200)">
                    <Image
                      src={photo.src}
                      alt={photo.alt}
                      fill
                      sizes="(min-width: 768px) 25vw, 50vw"
                      className="object-cover"
                    />
                  </div>
                  <figcaption className="mt-3 text-[11px] uppercase tracking-[0.16em] text-(--pub-text-on-light-muted)">
                    {photo.label}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Tim */}
        <section aria-labelledby="tim-title" className="bg-white py-16 md:py-24">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
              Tim
            </p>
            <h2
              id="tim-title"
              className="mt-3 max-w-[22ch] font-display text-[clamp(28px,3.5vw,44px)] leading-[1.12]"
            >
              Orang yang akan kamu temui
            </h2>
            <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
              Tim kecil yang menangani sesi dari persiapan ruang sampai edit akhir. Bukan
              freelancer yang berganti tiap bulan.
            </p>

            <ul className="mt-10 border-t border-(--pub-sand-200)">
              {page.team.map((person) => (
                <li
                  key={person.name}
                  className="grid gap-4 border-b border-(--pub-sand-200) py-7 md:grid-cols-[auto_0.9fr_1.1fr] md:items-start md:gap-8"
                >
                  <span
                    aria-hidden="true"
                    className="flex size-12 items-center justify-center rounded-full bg-(--pub-sand-100) font-display text-base tracking-[0.08em] text-(--pub-copper-700)"
                  >
                    {person.initials}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl leading-[1.2] text-(--pub-text-on-light)">
                      {person.name}
                    </h3>
                    <p className="mt-1 text-sm text-(--pub-text-on-light-muted)">
                      {person.role} &middot; {person.experience}
                    </p>
                  </div>
                  <p className="max-w-[52ch] text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                    {person.bio}
                  </p>
                </li>
              ))}
            </ul>

            <p className="mt-5 text-xs leading-[1.6] text-(--pub-text-on-light-muted)">
              Mau kenalan sebelum memesan?{" "}
              <Link
                href="/kontak"
                className="underline underline-offset-4 hover:text-(--pub-copper-700)"
              >
                Hubungi admin
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Cara kerja */}
        <section aria-labelledby="cara-title" className="bg-(--pub-sand-50) py-16 md:py-24">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
              Cara kerja
            </p>
            <h2
              id="cara-title"
              className="mt-3 max-w-[24ch] font-display text-[clamp(28px,3.5vw,44px)] leading-[1.12]"
            >
              Yang bisa kamu cek sebelum bayar
            </h2>
            <p className="mt-4 max-w-[58ch] text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
              Angka di bawah mengikuti paket, FAQ, dan syarat layanan—bukan janji mulut.
            </p>

            <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {page.workflow.map((step, index) => (
                <li key={step.title} className="border-t border-(--pub-sand-200) pt-5">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-(--pub-copper-700)">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-3 font-display text-2xl leading-[1.2] text-(--pub-text-on-light)">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                    {step.text}
                  </p>
                </li>
              ))}
            </ol>

            <dl className="mt-12 grid gap-px bg-(--pub-sand-200) sm:grid-cols-2 lg:grid-cols-3">
              {page.facts.map((fact) => (
                <div key={fact.label} className="bg-(--pub-sand-50) px-5 py-4">
                  <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                    {fact.label}
                  </dt>
                  <dd className="mt-1 font-display text-xl leading-[1.3] text-(--pub-text-on-light)">
                    {fact.value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs leading-[1.6] text-(--pub-text-on-light-muted)">
              Rincian per paket ada di{" "}
              <Link
                href="/layanan"
                className="underline underline-offset-4 hover:text-(--pub-copper-700)"
              >
                layanan &amp; harga
              </Link>{" "}
              dan{" "}
              <Link
                href="/faq"
                className="underline underline-offset-4 hover:text-(--pub-copper-700)"
              >
                FAQ
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Visi & Misi */}
        <section aria-labelledby="visi-title" className="bg-(--pub-sand-100) py-16 md:py-24">
          <div className="mx-auto grid w-full max-w-[1200px] gap-5 px-6 md:grid-cols-2 md:items-start md:px-10">
            <article className="border border-(--pub-sand-200) bg-white p-8 md:p-10">
              <h2
                id="visi-title"
                className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)"
              >
                Visi
              </h2>
              <p className="mt-5 font-display text-[clamp(22px,2.6vw,30px)] leading-[1.35] text-(--pub-text-on-light)">
                {content.visi}
              </p>
            </article>

            <article className="border border-(--pub-sand-200) bg-white p-8 md:p-10">
              <h2 className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                Misi
              </h2>
              <ul className="mt-5 flex flex-col gap-3">
                {content.misi.map((item) => (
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
        <section aria-labelledby="nilai-title" className="bg-(--pub-sand-50) py-16 md:py-24">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <h2
              id="nilai-title"
              className="font-display text-[clamp(26px,3vw,36px)] leading-[1.15]"
            >
              Nilai yang kami pegang
            </h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {content.nilai.map((nilai) => {
                const Icon = VALUE_ICONS[nilai.icon] ?? Camera;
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

        {/* Klien */}
        <section aria-labelledby="klien-title" className="bg-white py-16 md:py-24">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
              Klien
            </p>
            <h2
              id="klien-title"
              className="mt-3 max-w-[24ch] font-display text-[clamp(26px,3vw,36px)] leading-[1.15]"
            >
              Sebagian yang pernah kami foto
            </h2>
            <ul className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 sm:grid-cols-3">
              {page.clients.map((client) => (
                <li key={client.name} className="border-t border-(--pub-sand-200) pt-4">
                  <p className="font-display text-2xl leading-[1.2] text-(--pub-text-on-light)">
                    {client.name}
                  </p>
                  <p className="mt-1 text-[11px] uppercase tracking-[0.12em] text-(--pub-text-on-light-muted)">
                    {client.sector}
                  </p>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
              Klien bisa mengirim ulasan lewat{" "}
              <Link
                href="/testimoni"
                className="underline underline-offset-4 hover:text-(--pub-copper-700)"
              >
                halaman testimoni
              </Link>
              .
            </p>
          </div>
        </section>

        {/* Lokasi */}
        <section aria-labelledby="lokasi-title" className="bg-(--pub-sand-50) py-16 md:py-24">
          <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-6 md:grid-cols-[1.05fr_0.95fr] md:px-10">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                {content.lokasi.eyebrow}
              </p>
              <h2
                id="lokasi-title"
                className="mt-3 font-display text-[clamp(28px,3.5vw,44px)] leading-[1.12]"
              >
                {content.lokasi.title}
              </h2>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
                {content.lokasi.description}
              </p>

              <ul className="mt-8 flex flex-col gap-5 text-sm">
                <li className="flex gap-3">
                  <MapPin className="mt-0.5 size-4 shrink-0 text-(--pub-copper-700)" aria-hidden="true" />
                  <div>
                    <a
                      href={profile.maps.directions}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="leading-[1.6] text-(--pub-text-on-light) underline decoration-(--pub-sand-200) underline-offset-4 hover:decoration-(--pub-copper-700)"
                    >
                      {profile.address.street}
                      <br />
                      {profile.address.locality} {profile.address.postalCode}
                    </a>
                  </div>
                </li>
                <li className="flex gap-3">
                  <Phone className="mt-0.5 size-4 shrink-0 text-(--pub-copper-700)" aria-hidden="true" />
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-(--pub-text-on-light) underline decoration-(--pub-sand-200) underline-offset-4 hover:decoration-(--pub-copper-700)"
                  >
                    {profile.whatsappDisplay}
                  </a>
                </li>
                <li className="flex gap-3">
                  <Mail className="mt-0.5 size-4 shrink-0 text-(--pub-copper-700)" />
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-(--pub-text-on-light) underline decoration-(--pub-sand-200) underline-offset-4 hover:decoration-(--pub-copper-700)"
                  >
                    {profile.email}
                  </a>
                </li>
              </ul>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/layanan"
                  className="inline-flex h-12 items-center gap-3 rounded-[2px] bg-(--pub-ink-900) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-ink-800)"
                >
                  Paket &amp; harga
                  <ArrowRight className="size-4" />
                </Link>
                <Link
                  href="/studio"
                  className="inline-flex h-12 items-center border border-(--pub-ink-900) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
                >
                  Info akses studio
                </Link>
              </div>
            </div>

            <div className="border border-(--pub-sand-200) bg-white p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="font-display text-2xl text-(--pub-text-on-light)">
                  Jam kunjungan
                </h3>
                <OpenBadge hours={profile.hours} />
              </div>
              <table className="mt-4 w-full text-left text-sm">
                <caption className="sr-only">Jam kunjungan studio per hari</caption>
                <tbody>
                  {profile.hours.map((entry) => (
                    <tr key={entry.day} className="border-b border-(--pub-sand-200) last:border-0">
                      <th scope="row" className="py-2.5 font-normal text-(--pub-text-on-light-muted)">
                        {entry.label}
                      </th>
                      <td className="py-2.5 text-right tabular-nums text-(--pub-text-on-light)">
                        {entry.open.replace(":", ".")}–{entry.close.replace(":", ".")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-5 text-xs leading-[1.65] text-(--pub-text-on-light-muted)">
                Kunjungan pada jam ini tidak perlu janji. Untuk konsultasi paket, hubungi admin
                dulu supaya ada yang mendampingi.
              </p>
              <Link
                href="/studio"
                className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-700) hover:text-(--pub-ink-900)"
              >
                Jam sesi, parkir & transportasi
                <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>

          <div className="mx-auto mt-10 w-full max-w-[1200px] px-6 md:px-10">
            <MapEmbed query={profile.maps.query} />
          </div>
        </section>

        <CtaBand
          title="Kami senang kalau kamu mampir dulu"
          description="Kunjungi studio, lihat ruang dan properti, lalu putuskan paket tanpa buru-buru."
          ctaLabel="Pesan sesi"
        />
      </main>
      <SiteFooter />
    </>
  );
}
