import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { FaqSearch } from "@/components/public/faq-search";
import { ArrowRight, Mail } from "@/components/public/icons";
import { getPublicFaq, getPublicSiteProfile } from "@/lib/content-store";
import { getPublicDpPercent } from "@/lib/settings-store";
import { applyDpPercent } from "@/lib/payment-copy";
import { siteConfig, whatsappLinkFor } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "FAQ — Lenscraft Photography",
  description:
    "Jawaban soal pemesanan, DP, reschedule, keterlambatan, waktu edit, refund, dan fasilitas studio.",
  alternates: { canonical: "/faq" },
  openGraph: {
    title: "FAQ — Lenscraft Photography",
    description: "Jawaban soal pemesanan, DP, reschedule, waktu edit, refund, dan fasilitas.",
    url: "/faq",
    images: [siteConfig.ogImage],
  },
};

export default async function FaqPage() {
  const [content, profile, dpPercent] = await Promise.all([
    getPublicFaq(),
    getPublicSiteProfile(),
    getPublicDpPercent(),
  ]);
  const groups = content
    .map((group) => ({
      ...group,
      items: group.items
        .filter((item) => item.tampil)
        .map((item) => ({ ...item, jawab: applyDpPercent(item.jawab, dpPercent) })),
    }))
    .filter((group) => group.items.length > 0);
  const items = groups.flatMap((group) => group.items);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.tanya,
      acceptedAnswer: { "@type": "Answer", text: item.jawab },
    })),
  };

  return (
    <>
      <SiteHeader />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />

        <PageHero
          eyebrow="FAQ"
          title="Pertanyaan yang sering muncul"
          description="Kalau jawabannya tidak ada di sini, admin kami membalas lewat WhatsApp pada jam operasional."
          crumbs={[{ label: "Beranda", href: "/" }, { label: "FAQ" }]}
        />

        <section className="bg-(--pub-sand-50) py-14 md:py-20">
          <div className="mx-auto w-full max-w-[900px] px-6 md:px-10">
            <FaqSearch groups={groups} />
          </div>
        </section>

        <section className="bg-(--pub-sand-100) py-16 md:py-20">
          <div className="mx-auto flex w-full max-w-[900px] flex-col items-start gap-6 px-6 md:flex-row md:items-center md:justify-between md:px-10">
            <div>
              <h2 className="font-display text-[clamp(24px,2.6vw,32px)] leading-[1.15]">
                Tidak menemukan jawaban?
              </h2>
              <p className="mt-2 max-w-[52ch] text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                Tanya langsung ke admin — biasanya dibalas dalam satu jam pada jam operasional.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={whatsappLinkFor(profile.whatsapp, "Halo, saya punya pertanyaan yang belum ada di FAQ.")}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-3 rounded-[2px] bg-(--pub-ink-900) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-ink-800)"
              >
                Chat via WhatsApp
                <ArrowRight className="size-4" />
              </a>
              <Link
                href="/kontak"
                className="inline-flex h-12 items-center gap-3 rounded-[2px] border border-(--pub-ink-900) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
              >
                <Mail className="size-4" />
                Kirim pesan
              </Link>
            </div>
          </div>
        </section>

        <section className="bg-(--pub-sand-50) py-12">
          <div className="mx-auto w-full max-w-[900px] px-6 md:px-10">
            <p className="text-xs leading-[1.7] text-(--pub-text-on-light-muted)">
              Angka pada halaman ini (persentase DP, biaya reschedule, masa edit) mengikuti
              kebijakan resmi di{" "}
              <Link href="/syarat-ketentuan" className="text-(--pub-copper-700) underline underline-offset-4">
                Syarat & Ketentuan
              </Link>
              . Bila ada perbedaan, dokumen Syarat & Ketentuan yang berlaku. Hubungi{" "}
              <a href={`mailto:${profile.email}`} className="text-(--pub-copper-700) underline underline-offset-4">
                {profile.email}
              </a>{" "}
              untuk klarifikasi.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
