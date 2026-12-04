import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { ContactInfo } from "@/components/public/contact-info";
import { ContactForm } from "@/components/public/contact-form";
import { CtaBand } from "@/components/public/cta-band";
import { MapEmbed } from "@/components/public/map-embed";
import { ArrowRight } from "@/components/public/icons";
import { getPublicFaq, getPublicSiteProfile } from "@/lib/content-store";
import { getPublicDpPercent } from "@/lib/settings-store";
import { applyDpPercent } from "@/lib/payment-copy";
import { r2Configured } from "@/lib/r2";

/** Reads the same profile as the page, so an edited address never leaves stale metadata. */
export async function generateMetadata(): Promise<Metadata> {
  const profile = await getPublicSiteProfile();

  return {
    title: `Kontak & Lokasi — ${profile.name}`,
    description: `Hubungi ${profile.name} di ${profile.address.street}, ${profile.address.locality}. WhatsApp, email, jam operasional, dan peta.`,
    alternates: { canonical: "/kontak" },
    openGraph: {
      title: `Kontak & Lokasi — ${profile.name}`,
      description: `Alamat, WhatsApp, email, dan jam operasional studio di ${profile.address.locality}.`,
      url: "/kontak",
      images: [profile.ogImage],
    },
  };
}

export default async function ContactPage() {
  const [profile, faq, dpPercent] = await Promise.all([
    getPublicSiteProfile(),
    getPublicFaq(),
    getPublicDpPercent(),
  ]);
  const faqItems = faq
    .flatMap((group) => group.items)
    .filter((item) => item.tampil)
    .map((item) => ({ ...item, jawab: applyDpPercent(item.jawab, dpPercent) }));
  const preferred = ["cara-pesan", "aturan-reschedule", "parkir"]
    .map((id) => faqItems.find((item) => item.id === id))
    .filter((item): item is (typeof faqItems)[number] => Boolean(item));
  const shortFaq = preferred.length > 0 ? preferred : faqItems.slice(0, 3);

  const pageUrl = `${profile.url}/kontak`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": `${profile.url}/#localbusiness`,
        name: profile.name,
        image: [`${profile.url}${profile.ogImage.url}`],
        url: profile.url,
        telephone: profile.phone,
        email: profile.email,
        priceRange: profile.priceRange,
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
          dayOfWeek: [
            "Sunday",
            "Monday",
            "Tuesday",
            "Wednesday",
            "Thursday",
            "Friday",
            "Saturday",
          ][entry.day],
          opens: entry.open,
          closes: entry.close,
        })),
        sameAs: profile.socials.map((social) => social.href),
      },
      {
        "@type": "ContactPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `Kontak & Lokasi — ${profile.name}`,
        description: `Alamat, WhatsApp, email, dan jam operasional ${profile.name}.`,
        inLanguage: "id-ID",
        about: { "@id": `${profile.url}/#localbusiness` },
        primaryImageOfPage: {
          "@type": "ImageObject",
          url: `${profile.url}${profile.ogImage.url}`,
          width: profile.ogImage.width,
          height: profile.ogImage.height,
          caption: profile.ogImage.alt,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: `${profile.url}/` },
          { "@type": "ListItem", position: 2, name: "Kontak", item: pageUrl },
        ],
      },
      ...(shortFaq.length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${pageUrl}#faq`,
              mainEntity: shortFaq.map((item) => ({
                "@type": "Question",
                name: item.tanya,
                acceptedAnswer: { "@type": "Answer", text: item.jawab },
              })),
            },
          ]
        : []),
    ],
  };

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

        <section aria-labelledby="pesan-title" className="bg-(--pub-sand-50) py-14 md:py-20">
          <div className="mx-auto grid w-full max-w-[1200px] gap-12 px-6 md:px-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <ContactInfo hours={profile.hours} profile={profile} />
            </div>
            <div className="lg:col-span-7">
              <h2
                id="pesan-title"
                className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.15]"
              >
                Kirim pesan
              </h2>
              <p className="mt-2 mb-8 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                Ceritakan tanggal, jenis sesi, dan pertanyaanmu. Semua field bertanda wajib.
              </p>
              <ContactForm allowAttachments={r2Configured()} />
            </div>
          </div>
        </section>

        <section aria-labelledby="peta-title" className="bg-(--pub-sand-100) py-14 md:py-20">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <h2 id="peta-title" className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.15]">
              Lokasi & akses
            </h2>
            <div className="mt-6">
              <MapEmbed query={profile.maps.query} />
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={profile.maps.directions}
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
                  {profile.access.landmark}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  Parkir
                </dt>
                <dd className="mt-2 leading-[1.65] text-(--pub-text-on-light)">
                  {profile.access.parking}
                </dd>
              </div>
              <div>
                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  Transportasi umum
                </dt>
                <dd className="mt-2 leading-[1.65] text-(--pub-text-on-light)">
                  {profile.access.transit}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {shortFaq.length > 0 ? (
          <section aria-labelledby="faq-singkat" className="bg-(--pub-sand-50) py-14 md:py-20">
            <div className="mx-auto w-full max-w-[820px] px-6 md:px-10">
              <h2
                id="faq-singkat"
                className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.15]"
              >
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
        ) : null}

        <CtaBand
          title="Sudah tahu tanggal sesinya?"
          description="Cek slot kosong dan kunci jadwal langsung dari halaman booking, tanpa menunggu balasan admin."
          ctaLabel="Cek jadwal"
        />
      </main>
      <SiteFooter />
    </>
  );
}
