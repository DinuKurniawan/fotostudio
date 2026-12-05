import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SiteHeader } from "@/components/public/site-header";
import { SiteFooter } from "@/components/public/site-footer";
import { CtaBand } from "@/components/public/cta-band";
import { EmptyState } from "@/components/public/empty-state";
import { OpenBadge } from "@/components/public/contact-info";
import { MapEmbed } from "@/components/public/map-embed";
import { ArrowRight, MapPin } from "@/components/public/icons";
import { ROOMS } from "@/lib/booking";
import { getPublicCategoryCovers, getPublicPhotos, getPublicStudio } from "@/lib/public/queries";
import { getPublicSiteProfile } from "@/lib/content-store";
import { getPublicBookingPolicy } from "@/lib/settings-store";
import { sortStudioItems } from "@/lib/studio";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Studio & Lokasi — Lenscraft Photography",
  description: `Alamat, jam kunjungan, ruang sesi, dan akses ke studio Lenscraft Photography di ${siteConfig.address.locality}.`,
  alternates: { canonical: "/studio" },
  openGraph: {
    title: "Studio & Lokasi — Lenscraft Photography",
    description: `Alamat, jam kunjungan, ruang sesi, dan akses ke studio di ${siteConfig.address.locality}.`,
    url: "/studio",
    images: [siteConfig.ogImage],
  },
};

const DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
/** Monday-first order used for the session-day summary. */
const SESSION_DAY_ORDER = [1, 2, 3, 4, 5, 6, 0];
const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://lenscraft.example";
/** Shipped studio photo used only until Manage → Studio has a documented room. */
const STUDIO_HERO = {
  src: "/images/portofolio/studio/mirror-selfie.webp",
  alt: "Fotografer memotret di ruang studio Lenscraft Photography",
};

export default async function StudioPage() {
  const [studio, profile, policy, covers, photos] = await Promise.all([
    getPublicStudio(),
    getPublicSiteProfile(),
    getPublicBookingPolicy(),
    getPublicCategoryCovers(),
    getPublicPhotos(),
  ]);
  const rooms = sortStudioItems(studio.ruang);
  const sets = sortStudioItems(studio.tema);
  const props = sortStudioItems(studio.properti);
  const equipment = sortStudioItems(studio.peralatan);
  const hasDocumentation = rooms.length + sets.length + props.length + equipment.length > 0;

  const documentedPhoto = rooms.find((room) => room.foto) ?? sets.find((set) => set.foto);
  const studioPhoto = photos.find((photo) => photo.kategori === "studio");
  const cover = documentedPhoto
    ? { src: documentedPhoto.foto, alt: documentedPhoto.nama }
    : covers.studio
      ? { src: covers.studio.src, alt: covers.studio.alt }
      : studioPhoto
        ? { src: studioPhoto.src, alt: studioPhoto.alt }
        : STUDIO_HERO;

  const sessionDays = SESSION_DAY_ORDER.filter(
    (day) => !policy.closedWeekdays.includes(day),
  ).map((day) => DAYS[day]);
  const sessionHours = `${String(policy.openHour).padStart(2, "0")}:00–${String(policy.closeHour).padStart(2, "0")}:00`;
  const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": `${profile.url}/#localbusiness`,
        name: profile.name,
        image: [`${profile.url}${siteConfig.ogImage.url}`],
        url: `${profile.url}/studio`,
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
          dayOfWeek: dayNames[entry.day],
          opens: entry.open,
          closes: entry.close,
        })),
        sameAs: profile.socials.map((social) => social.href),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Beranda", item: `${SITE}/` },
          { "@type": "ListItem", position: 2, name: "Studio", item: `${SITE}/studio` },
        ],
      },
    ],
  };

  return (
    <>
      <SiteHeader active="/studio" />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <section className="on-dark relative bg-(--pub-ink-950) text-white">
          <div className="mx-auto grid w-full max-w-[1200px] items-center gap-10 px-6 pb-12 pt-28 md:grid-cols-[1.05fr_0.95fr] md:gap-14 md:px-10 md:pb-16 md:pt-36">
            <div className="reveal">
              <nav aria-label="Breadcrumb">
                <ol className="flex flex-wrap items-center gap-2 text-xs text-white/70">
                  <li>
                    <Link href="/" className="transition-colors hover:text-white">
                      Beranda
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="text-white">
                    Studio
                  </li>
                </ol>
              </nav>

              <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-300)">
                Studio
              </p>
              <h1 className="mt-3 font-display text-[clamp(40px,5vw,56px)] leading-[1.1]">
                Ruang yang siap dipakai
              </h1>
              <p className="mt-4 max-w-[46ch] text-[15px] leading-[1.65] text-(--pub-text-on-dark-muted)">
                Alamat, jam buka, kontak, dan dokumentasi ruang studio. Datang untuk melihat
                langsung sebelum memutuskan.
              </p>
              <p className="mt-4 text-[11px] uppercase tracking-[0.22em] text-white/55">
                {profile.address.street} &middot; {profile.address.locality}
              </p>
            </div>

            <div className="relative aspect-[4/3] w-full overflow-hidden bg-(--pub-ink-900)">
              <Image
                src={cover.src}
                alt={cover.alt}
                fill
                preload
                sizes="(min-width: 768px) 45vw, 100vw"
                className="hero-drift object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 ring-1 ring-inset ring-white/10"
              />
            </div>
          </div>
        </section>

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
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl text-(--pub-text-on-light)">Jam kunjungan</h2>
                <OpenBadge hours={profile.hours} />
              </div>
              <table className="mt-4 w-full text-left text-sm">
                <caption className="sr-only">Jam kunjungan studio per hari</caption>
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
                Kunjungan di luar jam ini bisa diatur lewat admin selama slot tersedia.
              </p>

              <div className="mt-6 border-t border-(--pub-sand-200) pt-5">
                <p className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  Jam sesi foto
                </p>
                {sessionDays.length > 0 ? (
                  <>
                    <p className="mt-1 text-sm text-(--pub-text-on-light)">
                      {sessionDays.join(", ")} · {sessionHours} WIB
                    </p>
                    <p className="mt-2 text-xs leading-[1.6] text-(--pub-text-on-light-muted)">
                      Maksimal {policy.maxPeople} orang per sesi.{" "}
                      <Link
                        href="/syarat-ketentuan"
                        className="underline underline-offset-4 hover:text-(--pub-copper-700)"
                      >
                        Aturan sesi
                      </Link>
                      .
                    </p>
                  </>
                ) : (
                  <p className="mt-1 text-sm text-(--pub-text-on-light)">
                    Belum ada hari sesi yang dibuka. Hubungi admin untuk penjadwalan khusus.
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="mx-auto mt-10 w-full max-w-[1200px] px-6 md:px-10">
            <dl className="grid gap-8 border-t border-(--pub-sand-200) pt-8 text-sm sm:grid-cols-3">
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
            <div className="mt-10">
              <MapEmbed query={profile.maps.query} />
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

            <div className="mt-8 grid gap-3 sm:grid-cols-3">
              {ROOMS.map((room) => (
                <Link
                  key={room.id}
                  href={`/booking?ruang=${room.id}`}
                  className="group flex min-h-14 items-center justify-between gap-4 border border-(--pub-sand-200) bg-white px-5 py-4 transition-colors hover:border-(--pub-ink-900)"
                >
                  <span className="text-sm font-medium text-(--pub-text-on-light)">{room.nama}</span>
                  <span className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-700)">
                    Pilih
                    <ArrowRight className="size-3.5" />
                  </span>
                </Link>
              ))}
            </div>
            <p className="mt-3 text-xs leading-[1.6] text-(--pub-text-on-light-muted)">
              Tiga ruang ini yang bisa dipilih saat memesan. Bandingkan{" "}
              <Link
                href="/layanan"
                className="underline underline-offset-4 hover:text-(--pub-copper-700)"
              >
                paket &amp; harga
              </Link>{" "}
              sebelum menentukan ruang.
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
