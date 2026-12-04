import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { SectionTabs } from "@/components/public/section-tabs";
import { PackageCard } from "@/components/public/package-card";
import { PackageCompare } from "@/components/public/package-compare";
import { ToggleAddonButton } from "@/components/public/booking-selection";
import { CtaBand } from "@/components/public/cta-band";
import { ArrowRight } from "@/components/public/icons";
import { siteConfig } from "@/lib/site-config";
import { getPublicAddOns, getPublicCategories, getPublicPackages, getPublicPhotos } from "@/lib/public/queries";
import { getPublicDpPercent } from "@/lib/settings-store";
import { formatRupiah } from "@/lib/packages";
import type { Package } from "@/lib/packages";

export const metadata: Metadata = {
  title: "Layanan & Harga — Lenscraft Photography",
  description:
    "Paket foto wedding, graduation, family, product, dan self-photo studio dalam Rupiah — lengkap dengan durasi, jumlah file edit, cetak, dan add-on.",
  alternates: { canonical: "/layanan" },
  openGraph: {
    title: "Layanan & Harga — Lenscraft Photography",
    description:
      "Paket foto wedding, graduation, family, product, dan self-photo studio dalam Rupiah.",
    url: "/layanan",
    images: [siteConfig.ogImage],
  },
};

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://lenscraft.example";

function buildJsonLd(
  categories: { slug: string; name: string }[],
  packages: Package[],
) {
  const breadcrumb = {
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE}/` },
      { "@type": "ListItem", position: 2, name: "Layanan & Harga", item: `${SITE}/layanan` },
    ],
  };
  const services = categories.flatMap((category) =>
    packages
      .filter((pkg) => pkg.kategori === category.slug)
      .map((pkg) => ({
        "@type": "Service",
        "@id": `${SITE}/layanan#${pkg.id}`,
        name: `${category.name} — ${pkg.nama}`,
        serviceType: category.name,
        description: `${pkg.nama} untuk ${category.name}. ${pkg.fotoEdit} file edit, ${pkg.durasiMenit} menit.`,
        provider: { "@type": "PhotographyBusiness", name: "Lenscraft Photography" },
        areaServed: { "@type": "City", name: "Jakarta" },
        offers: {
          "@type": "Offer",
          price: pkg.harga,
          priceCurrency: "IDR",
          availability: "https://schema.org/InStock",
          url: `${SITE}/booking?paket=${pkg.id}`,
          ...(pkg.hargaCoret !== null && pkg.promoBerakhir
            ? { priceValidUntil: pkg.promoBerakhir }
            : {}),
        },
      })),
  );

  return {
    "@context": "https://schema.org",
    "@graph": [breadcrumb, ...services],
  };
}

export default async function ServicesPage() {
  const [cover, packages, addons, categories, dpPercent] = await Promise.all([
    getPublicPhotos().then((photos) => photos[0]),
    getPublicPackages(),
    getPublicAddOns(),
    getPublicCategories(),
    getPublicDpPercent(),
  ]);
  const serviceCategories = categories.filter(
    (category) =>
      category.tampil && packages.some((pkg) => pkg.kategori === category.slug),
  );
  const jsonLd = buildJsonLd(serviceCategories, packages);

  return (
    <>
      <SiteHeader active="/layanan" />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />

        <PageHero
          image={cover?.src}
          imageAlt={cover?.alt}
          eyebrow="Layanan & Harga"
          title="Paket yang jelas, tanpa biaya kejutan"
          description="Harga sudah termasuk sesi, edit, dan file siap unduh. Pilih paket, tambahkan add-on bila perlu, lalu tentukan tanggal."
          crumbs={[{ label: "Beranda", href: "/" }, { label: "Layanan & Harga" }]}
        />

        <SectionTabs categories={serviceCategories} />

        {serviceCategories.map((category) => {
          const categoryPackages = packages.filter((pkg) => pkg.kategori === category.slug);
          return (
            <section
              key={category.slug}
              id={`kategori-${category.slug}`}
              aria-labelledby={`judul-${category.slug}`}
              className="scroll-mt-[136px] border-b border-(--pub-sand-200) bg-(--pub-sand-50) py-16 md:py-24"
            >
              <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div className="max-w-[62ch]">
                    <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                      {category.eyebrow}
                    </p>
                    <h2
                      id={`judul-${category.slug}`}
                      className="mt-3 font-display text-[clamp(28px,3.5vw,44px)] leading-[1.12] text-(--pub-text-on-light)"
                    >
                      {category.name}
                    </h2>
                    <p className="mt-3 text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
                      {category.description}
                    </p>
                  </div>
                  <Link
                    href={`/portofolio?kategori=${category.slug}`}
                    className="inline-flex h-11 items-center gap-2 text-[11px] font-medium uppercase tracking-[0.12em] text-(--pub-copper-700) transition-colors hover:text-(--pub-ink-900)"
                  >
                    Lihat portofolio {category.tab || category.name}
                    <ArrowRight className="size-3.5" />
                  </Link>
                </div>

                <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                  {categoryPackages.map((pkg) => (
                    <li key={pkg.id} className="flex">
                      <PackageCard pkg={pkg} />
                    </li>
                  ))}
                </ul>

                <div className="mt-14">
                  <h3 className="font-display text-xl text-(--pub-text-on-light)">
                    Bandingkan paket {category.eyebrow}
                  </h3>
                  <div className="mt-5">
                    <PackageCompare packages={categoryPackages} />
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        <section aria-labelledby="addon-title" className="bg-(--pub-sand-100) py-16 md:py-24">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
              Add-on
            </p>
            <h2
              id="addon-title"
              className="mt-3 font-display text-[clamp(28px,3.5vw,44px)] leading-[1.12]"
            >
              Tambahan sesuai <span className="font-script text-(--pub-copper-500)">kebutuhan</span>
            </h2>
            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
              Add-on ditambahkan saat konsultasi dan tercantum di invoice — tidak ada perubahan
              harga setelah DP dibayar.
            </p>

            <ul className="mt-10 grid gap-x-10 gap-y-0 md:grid-cols-2">
              {addons.map((addon) => (
                <li
                  key={addon.id}
                  className="flex items-start justify-between gap-6 border-b border-(--pub-sand-200) py-5"
                >
                  <div>
                    <p className="text-sm font-medium text-(--pub-text-on-light)">{addon.nama}</p>
                    <p className="mt-1 text-xs leading-[1.5] text-(--pub-text-on-light-muted)">
                      {addon.keterangan}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-2">
                    <p className="text-sm tabular-nums text-(--pub-text-on-light)">
                      {formatRupiah(addon.harga)}
                    </p>
                    <ToggleAddonButton
                      addon={{ id: addon.id, nama: addon.nama, harga: addon.harga }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="dp-title" className="bg-(--pub-sand-50) py-16 md:py-24">
          <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-6 md:grid-cols-2 md:px-10">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                Pembayaran
              </p>
              <h2 id="dp-title" className="mt-3 font-display text-[clamp(26px,3vw,36px)] leading-[1.15]">
                DP {dpPercent}%, pelunasan H-1 sebelum sesi
              </h2>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
                DP mengunci tanggal dan slot fotografer. Pelunasan dilakukan paling lambat H-1
                sebelum sesi, bisa transfer atau tunai di studio.
              </p>
              <dl className="mt-8 grid gap-5 sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                    DP minimum
                  </dt>
                  <dd className="mt-1 text-sm text-(--pub-text-on-light)">{dpPercent}% dari harga paket</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                    Jatuh tempo pelunasan
                  </dt>
                  <dd className="mt-1 text-sm text-(--pub-text-on-light)">H-1 sebelum sesi</dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                    Reschedule
                  </dt>
                  <dd className="mt-1 text-sm text-(--pub-text-on-light)">
                    Gratis sekali, maksimal H-3
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                    Pembatalan
                  </dt>
                  <dd className="mt-1 text-sm text-(--pub-text-on-light)">DP tidak dapat dikembalikan</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col justify-center border border-(--pub-sand-200) bg-white p-8">
              <h3 className="font-display text-2xl text-(--pub-text-on-light)">
                Masih ada pertanyaan?
              </h3>
              <p className="mt-3 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
                Kebijakan lengkap soal pembayaran, perubahan jadwal, dan hak pakai foto ada di FAQ.
              </p>
              <Link
                href="/faq"
                className="mt-6 inline-flex h-11 items-center gap-3 self-start rounded-[2px] border border-(--pub-ink-900) px-5 text-[11px] font-medium uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
              >
                Baca FAQ
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="hasil-title"
          className="border-y border-(--pub-sand-200) bg-(--pub-sand-100) py-16 md:py-24"
        >
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
              Setelah sesi
            </p>
            <h2
              id="hasil-title"
              className="mt-3 font-display text-[clamp(28px,3.5vw,44px)] leading-[1.12]"
            >
              Kapan hasil edit siap
            </h2>
            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
              Estimasi dihitung dalam hari kerja Senin–Jumat, mulai setelah sesi selesai.
            </p>

            <dl className="mt-10 grid gap-5 sm:grid-cols-3">
              <div className="border border-(--pub-sand-200) bg-white p-6">
                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  Sesi studio 45–120 menit
                </dt>
                <dd className="mt-2 font-display text-[28px] leading-none text-(--pub-text-on-light)">
                  5 hari kerja
                </dd>
              </div>
              <div className="border border-(--pub-sand-200) bg-white p-6">
                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  Sesi setengah hari
                </dt>
                <dd className="mt-2 font-display text-[28px] leading-none text-(--pub-text-on-light)">
                  7 hari kerja
                </dd>
              </div>
              <div className="border border-(--pub-sand-200) bg-white p-6">
                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  Liputan wedding
                </dt>
                <dd className="mt-2 font-display text-[28px] leading-none text-(--pub-text-on-light)">
                  14 hari kerja
                </dd>
              </div>
            </dl>

            <p className="mt-8 max-w-[80ch] text-sm leading-[1.7] text-(--pub-text-on-light-muted)">
              Hasil dikirim lewat galeri online privat dan file disimpan 90 hari setelah
              penyerahan. Penggunaan pribadi bebas dicetak dan dibagikan; penggunaan komersial
              seperti iklan, kemasan, katalog, atau penjualan memerlukan lisensi terpisah, kecuali
              paket yang dipilih sudah mencakupnya. File mentah (RAW) hanya tersedia sebagai
              add-on.{" "}
              <Link
                href="/syarat-ketentuan"
                className="text-(--pub-copper-700) underline underline-offset-4"
              >
                Baca Syarat & Ketentuan
              </Link>
              .
            </p>
          </div>
        </section>

        <CtaBand
          title="Belum yakin paket mana yang pas?"
          description="Kirim tanggal dan kebutuhanmu — kami sarankan paket paling hemat, bukan paling mahal."
        />
      </main>
      <SiteFooter />
    </>
  );
}
