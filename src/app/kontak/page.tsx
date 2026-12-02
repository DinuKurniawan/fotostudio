import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { ContactInfo } from "@/components/public/contact-info";
import { ContactForm } from "@/components/public/contact-form";
import { MapEmbed } from "@/components/public/map-embed";
import { ArrowRight } from "@/components/public/icons";
import { siteConfig } from "@/lib/site-config";
import { FAQ_ITEMS } from "@/lib/faq";

export const metadata: Metadata = {
  title: "Kontak & Lokasi — Lenscraft Photography",
  description: `Hubungi Lenscraft Photography di ${siteConfig.address.street}, ${siteConfig.address.locality}. WhatsApp, email, jam operasional, dan peta.`,
  alternates: { canonical: "/kontak" },
  openGraph: {
    title: "Kontak & Lokasi — Lenscraft Photography",
    description: `Alamat, WhatsApp, email, dan jam operasional studio di ${siteConfig.address.locality}.`,
    url: "/kontak",
    images: [siteConfig.ogImage],
  },
};

const shortFaq = [
  FAQ_ITEMS.find((item) => item.id === "cara-pesan")!,
  FAQ_ITEMS.find((item) => item.id === "aturan-reschedule")!,
  FAQ_ITEMS.find((item) => item.id === "parkir")!,
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${siteConfig.url}/#localbusiness`,
  name: siteConfig.name,
  image: [`${siteConfig.url}/favicon.ico`],
  url: siteConfig.url,
  telephone: siteConfig.phone,
  email: siteConfig.email,
  priceRange: siteConfig.priceRange,
  address: {
    "@type": "PostalAddress",
    streetAddress: siteConfig.address.street,
    addressLocality: siteConfig.address.locality,
    postalCode: siteConfig.address.postalCode,
    addressCountry: siteConfig.address.country,
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: siteConfig.geo.latitude,
    longitude: siteConfig.geo.longitude,
  },
  openingHoursSpecification: siteConfig.hours.map((entry) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][
      entry.day
    ],
    opens: entry.open,
    closes: entry.close,
  })),
  sameAs: siteConfig.socials.map((social) => social.href),
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader active="/kontak" />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />

        <PageHero
          eyebrow="Kontak"
          title="Mampir atau kirim pesan"
          description="Studio terbuka untuk kunjungan pada jam operasional. Untuk pertanyaan cepat, WhatsApp admin adalah jalur tercepat."
          crumbs={[{ label: "Beranda", href: "/" }, { label: "Kontak" }]}
        />

        <section className="bg-(--pub-sand-50) py-14 md:py-20">
          <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-6 md:px-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <ContactInfo hours={siteConfig.hours} />
            </div>
            <div className="lg:col-span-7">
              <h2 className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.15]">
                Kirim pesan
              </h2>
              <p className="mt-2 mb-8 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                Ceritakan tanggal, jenis sesi, dan pertanyaanmu. Semua field bertanda wajib.
              </p>
              <ContactForm />
            </div>
          </div>
        </section>

        <section aria-labelledby="peta-title" className="bg-(--pub-sand-100) py-14 md:py-20">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <h2 id="peta-title" className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.15]">
              Lokasi & akses
            </h2>
            <div className="mt-6">
              <MapEmbed />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={siteConfig.maps.directions}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 rounded-[2px] bg-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-ink-800)"
              >
                Petunjuk arah
                <ArrowRight className="size-3.5" />
              </a>
              <Link
                href="/studio"
                className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
              >
                Lihat ruang studio
              </Link>
            </div>

            <dl className="mt-10 grid gap-8 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  Patokan
                </dt>
                <dd className="mt-2 leading-[1.65] text-(--pub-text-on-light)">
                  Seberang minimarket, di antara dua ruko. Papan nama kayu di atas pintu.
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  Parkir
                </dt>
                <dd className="mt-2 leading-[1.65] text-(--pub-text-on-light)">
                  Halaman studio muat 4 mobil dan 8 motor. Parkir gedung sebelah untuk tamu lebih.
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  Transportasi umum
                </dt>
                <dd className="mt-2 leading-[1.65] text-(--pub-text-on-light)">
                  10 menit jalan dari MRT Blok M. TransJakarta koridor 1 berhenti di Senopati.
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section aria-labelledby="faq-singkat" className="bg-(--pub-sand-50) py-14 md:py-20">
          <div className="mx-auto w-full max-w-[820px] px-6 md:px-10">
            <h2 id="faq-singkat" className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.15]">
              Pertanyaan singkat
            </h2>
            <div className="mt-6 border-t border-(--pub-sand-200)">
              {shortFaq.map((item) => (
                <details key={item.id} className="group border-b border-(--pub-sand-200)">
                  <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                    <h3 className="font-display text-lg leading-[1.3]">{item.tanya}</h3>
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-xl leading-none text-(--pub-text-on-light-muted) group-open:hidden"
                    >
                      +
                    </span>
                    <span
                      aria-hidden="true"
                      className="hidden shrink-0 text-xl leading-none text-(--pub-text-on-light-muted) group-open:block"
                    >
                      −
                    </span>
                  </summary>
                  <p className="max-w-[70ch] pb-6 text-sm leading-[1.7] text-(--pub-text-on-light-muted)">
                    {item.jawab}
                  </p>
                </details>
              ))}
            </div>
            <Link
              href="/faq"
              className="mt-6 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-700) hover:text-(--pub-ink-900)"
            >
              Lihat semua FAQ
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
