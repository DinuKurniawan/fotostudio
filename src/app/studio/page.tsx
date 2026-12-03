import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/public/page-hero";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { CtaBand } from "@/components/public/cta-band";
import { EmptyState } from "@/components/public/empty-state";
import { ArrowRight, MapPin } from "@/components/public/icons";
import { getPublicStudio } from "@/lib/public/queries";
import { getPublicSiteProfile } from "@/lib/content-store";
import { sortStudioItems } from "@/lib/studio";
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

export default async function StudioPage() {
  const [studio, profile] = await Promise.all([getPublicStudio(), getPublicSiteProfile()]);
  const rooms = sortStudioItems(studio.ruang);
  const sets = sortStudioItems(studio.tema);
  const props = sortStudioItems(studio.properti);
  const equipment = sortStudioItems(studio.peralatan);
  const hasDocumentation = rooms.length + sets.length + props.length + equipment.length > 0;

  return (
    <>
      <SiteHeader active="/studio" />
      <main>
        <PageHero
          eyebrow="Studio"
          title="Ruang yang siap dipakai"
          description="Alamat, jam buka, kontak, dan dokumentasi ruang studio. Datang untuk melihat langsung sebelum memutuskan."
          meta={`${profile.address.street} \u00b7 ${profile.address.locality}`}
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
                    {profile.address.street}
                    <br />
                    {profile.address.locality} {profile.address.postalCode}
                    <br />
                    {profile.address.countryName}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                    WhatsApp
                  </dt>
                  <dd className="mt-1 text-sm text-(--pub-text-on-light)">
                    {profile.whatsappDisplay}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                    Email
                  </dt>
                  <dd className="mt-1 text-sm text-(--pub-text-on-light)">{profile.email}</dd>
                </div>
              </dl>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={profile.maps.directions}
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
                  {profile.hours.map((entry) => (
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
              {hasDocumentation
                ? "Ruang, tema set, properti, dan peralatan yang bisa dipakai selama sesi di studio."
                : "Foto ruang, daftar peralatan, dan tema latar akan ditampilkan setelah aset asli studio tersedia."}
            </p>

            {hasDocumentation ? (
              <div className="mt-12 flex flex-col gap-16">
                {rooms.length > 0 ? (
                  <div>
                    <h3 className="font-display text-[clamp(22px,2.4vw,30px)] leading-[1.2]">Ruang</h3>
                    <div className="mt-6 flex flex-col gap-10">
                      {rooms.map((room, index) => (
                        <article key={room.id} className="grid items-center gap-6 md:grid-cols-12">
                          {room.foto ? (
                            <div
                              className={`relative aspect-[4/3] w-full overflow-hidden bg-(--pub-sand-200) ${
                                index % 2 === 1 ? "md:order-2 md:col-span-5" : "md:col-span-7"
                              }`}
                            >
                              <Image
                                src={room.foto}
                                alt={room.nama}
                                fill
                                sizes="(min-width: 768px) 58vw, 100vw"
                                className="object-cover"
                              />
                            </div>
                          ) : null}
                          <div className={room.foto ? (index % 2 === 1 ? "md:col-span-7" : "md:col-span-5") : "md:col-span-12"}>
                            <p className="text-[11px] uppercase tracking-[0.16em] text-(--pub-copper-700)">
                              Ruang {String(index + 1).padStart(2, "0")}
                            </p>
                            <h4 className="mt-2 font-display text-[clamp(22px,2.4vw,30px)] leading-[1.2]">
                              {room.nama}
                            </h4>
                            {room.deskripsi ? (
                              <p className="mt-3 text-[15px] leading-[1.65] text-(--pub-text-on-light-muted)">
                                {room.deskripsi}
                              </p>
                            ) : null}
                            <dl className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-[13px]">
                              {room.ukuran ? (
                                <div>
                                  <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                                    Ukuran
                                  </dt>
                                  <dd className="mt-1 text-(--pub-text-on-light)">{room.ukuran}</dd>
                                </div>
                              ) : null}
                              <div>
                                <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                                  Kapasitas
                                </dt>
                                <dd className="mt-1 text-(--pub-text-on-light)">{room.kapasitas} orang</dd>
                              </div>
                              {room.jam ? (
                                <div>
                                  <dt className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                                    Jam
                                  </dt>
                                  <dd className="mt-1 text-(--pub-text-on-light)">{room.jam}</dd>
                                </div>
                              ) : null}
                            </dl>
                            {room.dapatDipesan ? null : (
                              <p className="mt-4 text-[13px] text-(--pub-text-on-light-muted)">
                                Ruang ini sedang tidak dapat dipesan untuk sesi baru.
                              </p>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ) : null}

                {sets.length > 0 ? (
                  <div>
                    <h3 className="font-display text-[clamp(22px,2.4vw,30px)] leading-[1.2]">Tema set</h3>
                    <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                      {sets.map((set) => (
                        <article key={set.id} className="border border-(--pub-sand-200) bg-white">
                          {set.foto ? (
                            <div className="relative aspect-[4/3] w-full overflow-hidden bg-(--pub-sand-200)">
                              <Image
                                src={set.foto}
                                alt={set.nama}
                                fill
                                sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                                className="object-cover"
                              />
                            </div>
                          ) : null}
                          <div className="p-5">
                            {set.tag ? (
                              <p className="text-[11px] uppercase tracking-[0.14em] text-(--pub-copper-700)">
                                {set.tag}
                              </p>
                            ) : null}
                            <h4 className="mt-1 font-display text-xl leading-[1.25]">{set.nama}</h4>
                            {set.deskripsi ? (
                              <p className="mt-2 text-[13px] leading-[1.6] text-(--pub-text-on-light-muted)">
                                {set.deskripsi}
                              </p>
                            ) : null}
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ) : null}

                {props.length > 0 ? (
                  <div>
                    <h3 className="font-display text-[clamp(22px,2.4vw,30px)] leading-[1.2]">Properti</h3>
                    <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
                      {props.map((prop) => (
                        <article key={prop.id} className="border border-(--pub-sand-200) bg-white">
                          {prop.foto ? (
                            <div className="relative aspect-square w-full overflow-hidden bg-(--pub-sand-200)">
                              <Image
                                src={prop.foto}
                                alt={prop.nama}
                                fill
                                sizes="(min-width: 1024px) 17vw, (min-width: 640px) 25vw, 50vw"
                                className="object-cover"
                              />
                            </div>
                          ) : null}
                          <div className="p-3">
                            <h4 className="text-[13px] font-medium leading-5 text-(--pub-text-on-light)">
                              {prop.nama}
                            </h4>
                            <p className="mt-0.5 text-[11px] text-(--pub-text-on-light-muted)">
                              {prop.tag ? `${prop.tag} · ` : ""}
                              {prop.jumlah > 0 ? `${prop.jumlah} unit` : "Habis"}
                            </p>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                ) : null}

                {equipment.length > 0 ? (
                  <div>
                    <h3 className="font-display text-[clamp(22px,2.4vw,30px)] leading-[1.2]">Peralatan</h3>
                    <ul className="mt-6 grid gap-x-10 md:grid-cols-2">
                      {equipment.map((item) => (
                        <li
                          key={item.id}
                          className="flex items-start justify-between gap-4 border-b border-(--pub-sand-200) py-3.5"
                        >
                          <div>
                            <p className="text-[14px] text-(--pub-text-on-light)">{item.nama}</p>
                            {item.keterangan ? (
                              <p className="mt-0.5 text-[12px] leading-[1.55] text-(--pub-text-on-light-muted)">
                                {item.keterangan}
                              </p>
                            ) : null}
                          </div>
                          <span className="shrink-0 text-[12px] text-(--pub-text-on-light-muted)">
                            {item.tersedia ? `${item.jumlah} unit` : "Tidak tersedia"}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            ) : (
              <div className="mt-8">
                <EmptyState
                  title="Dokumentasi studio belum tersedia"
                  description="Kami tidak menampilkan foto atau inventaris contoh. Hubungi admin untuk melihat ruang secara langsung atau menjadwalkan kunjungan."
                  action={{ label: "Jadwalkan kunjungan", href: "/kontak" }}
                />
              </div>
            )}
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
