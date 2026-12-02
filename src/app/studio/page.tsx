import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { CtaBand } from "@/components/public/cta-band";
import { EmptyState } from "@/components/public/empty-state";
import { ArrowRight, MapPin } from "@/components/public/icons";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Studio & Lokasi — Lenscraft Photography",
  description: `Alamat, jam operasional, dan kontak studio Lenscraft Photography di ${siteConfig.address.locality}.`,
  alternates: { canonical: "/studio" },
  openGraph: {
    title: "Studio & Lokasi — Lenscraft Photography",
    description: `Alamat, jam operasional, dan kontak studio di ${siteConfig.address.locality}.`,
    url: "/studio",
    images: [siteConfig.ogImage],
  },
};

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];

export default function StudioPage() {
  return (
    <>
      <SiteHeader active="/studio" />
      <main>
        <PageHero
          eyebrow="Studio"
          title="Ruang yang siap dipakai"
          description="Alamat, jam buka, dan kontak studio. Dokumentasi ruang dan peralatan menyusul setelah foto asli studio diunggah."
          meta={`${siteConfig.address.street} · ${siteConfig.address.locality}`}
          crumbs={[{ label: "Beranda", href: "/" }, { label: "Studio" }]}
        />

        <section aria-labelledby="lokasi-title" className="bg-(--pub-sand-50) py-14 md:py-20">
          <div className="mx-auto grid w-full max-w-[1200px] gap-10 px-6 md:grid-cols-2 md:px-10">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)">
                Lokasi
              </p>
              <h2
                id="lokasi-title"
                className="mt-3 font-display text-[clamp(28px,3.5vw,44px)] leading-[1.12]"
              >
                Datang, lihat, lalu <span className="font-script text-(--pub-copper-500)">putuskan</span>
              </h2>
              <p className="mt-4 max-w-[52ch] text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
                Kunjungan pada jam operasional tidak perlu janji. Untuk konsultasi paket, sebaiknya
                hubungi admin dulu supaya ada yang mendampingi.
              </p>

              <dl className="mt-8 flex flex-col gap-5">
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                    Alamat
                  </dt>
                  <dd className="mt-1 text-sm leading-[1.65] text-(--pub-text-on-light)">
                    {siteConfig.address.street}
                    <br />
                    {siteConfig.address.locality} {siteConfig.address.postalCode}
                    <br />
                    {siteConfig.address.countryName}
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

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={siteConfig.maps.directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-[2px] bg-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-ink-800)"
                >
                  <MapPin className="size-3.5" />
                  Petunjuk arah
                </a>
                <Link
                  href="/kontak"
                  className="inline-flex h-11 items-center gap-2 rounded-[2px] border border-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
                >
                  Kirim pesan
                  <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>

            <div className="border border-(--pub-sand-200) bg-white p-8">
              <h2 className="font-display text-2xl text-(--pub-text-on-light)">Jam operasional</h2>
              <table className="mt-5 w-full text-left text-sm">
                <caption className="sr-only">Jam buka studio</caption>
                <tbody>
                  {siteConfig.hours.map((entry) => (
                    <tr key={entry.day} className="border-b border-(--pub-sand-200) last:border-0">
                      <th scope="row" className="py-3 font-normal text-(--pub-text-on-light-muted)">
                        {DAYS[entry.day]}
                      </th>
                      <td className="py-3 text-right tabular-nums text-(--pub-text-on-light)">
                        {entry.open}–{entry.close}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-5 text-xs leading-[1.6] text-(--pub-text-on-light-muted)">
                Sesi di luar jam buka bisa diatur lewat admin selama slot tersedia.
              </p>
            </div>
          </div>
        </section>

        <section aria-labelledby="dokumentasi-title" className="bg-(--pub-sand-100) py-14 md:py-20">
          <div className="mx-auto w-full max-w-[1200px] px-6 md:px-10">
            <h2
              id="dokumentasi-title"
              className="font-display text-[clamp(26px,3vw,36px)] leading-[1.15]"
            >
              Dokumentasi ruang
            </h2>
            <p className="mt-3 max-w-[62ch] text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
              Foto ruang, daftar peralatan, dan tema latar akan ditampilkan setelah aset asli
              studio tersedia.
            </p>
            <div className="mt-8">
              <EmptyState
                title="Dokumentasi studio belum tersedia"
                description="Kami tidak menampilkan foto atau inventaris contoh. Hubungi admin untuk melihat ruang secara langsung atau menjadwalkan kunjungan."
                action={{ label: "Jadwalkan kunjungan", href: "/kontak" }}
              />
            </div>
          </div>
        </section>

        <CtaBand
          title="Cek jadwal kosong studio"
          description="Slot akhir pekan cepat penuh. Lihat tanggal yang masih tersedia."
          ctaLabel="Lihat jadwal"
        />
      </main>
      <SiteFooter />
    </>
  );
}
