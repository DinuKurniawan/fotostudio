import Link from "next/link";
import { whatsappLinkFor } from "@/lib/site-config";
import { getPublicSiteProfile } from "@/lib/content-store";
import { getPublicCategories } from "@/lib/public/queries";
import { LenscraftMark } from "@/components/brand-mark";
import { ArrowRight, Mail, MapPin, Phone } from "./icons";
import { SelectionBar } from "./booking-selection";

export async function SiteFooter() {
  const profile = await getPublicSiteProfile();
  const quickLinks = [
    { label: "Beranda", href: "/" },
    { label: "Portofolio", href: "/portofolio" },
    { label: "Layanan & Harga", href: "/layanan" },
    { label: "Studio", href: "/studio" },
    { label: "Tentang Kami", href: "/tentang-kami" },
  ];

  const visibleSlugs = new Set(
    (await getPublicCategories())
      .filter((category) => category.tampil)
      .map((category) => category.slug),
  );
  const services = [
    { label: "Wedding & Pre-wedding", href: "/portofolio/wedding" },
    { label: "Graduation", href: "/portofolio/graduation" },
    { label: "Family & Maternity", href: "/portofolio/family" },
    { label: "Product & Commercial", href: "/portofolio/product" },
    { label: "Self-Photo Studio", href: "/portofolio/studio" },
  ].filter((item) => visibleSlugs.has(item.href.slice("/portofolio/".length)));

  return (
    <>
      <footer className="on-dark bg-(--pub-ink-950) text-white/70">
      <div className="mx-auto w-full max-w-[1200px] px-6 py-16 md:px-10 md:py-20">
        <div className="grid gap-10 md:grid-cols-3 lg:grid-cols-5">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <LenscraftMark className="size-8 shrink-0 text-white" />
              <span className="flex flex-col gap-1">
                <span className="text-[13px] font-medium uppercase tracking-[0.22em] text-white">
                  Lenscraft
                </span>
                <span className="text-[9px] uppercase tracking-[0.2em] text-white/55">
                  Photography
                </span>
              </span>
            </Link>
            <p className="mt-4 text-[13px] leading-[1.65]">
              Studio fotografi di Jakarta sejak 2016. Lebih dari 400 sesi pengantin, keluarga,
              wisuda, dan brand.
            </p>
          </div>

          <nav aria-label="Tautan cepat">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-white">
              Quick Links
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-[13px]">
              {quickLinks.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Layanan">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-white">Layanan</h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-[13px]">
              {services.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-white">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Media sosial">
            <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-white">
              Ikuti Kami
            </h2>
            <ul className="mt-4 flex flex-col gap-2.5 text-[13px]">
              {profile.socials.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-white"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-[11px] font-medium uppercase tracking-[0.2em] text-white">
              Hubungi Kami
            </h2>
            <ul className="mt-4 flex flex-col gap-3 text-[13px]">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 size-4 shrink-0" />
                <a href={`mailto:${profile.email}`} className="hover:text-white">
                  {profile.email}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 size-4 shrink-0" />
                <a
                  href={whatsappLinkFor(profile.whatsapp, "Halo, saya ingin bertanya soal sesi foto.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white"
                >
                  {profile.whatsappDisplay}
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                <span>
                  {profile.address.street}, {profile.address.locality}{" "}
                  {profile.address.postalCode}
                </span>
              </li>
            </ul>
            <Link
              href="/kontak"
              className="mt-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-300) hover:text-white"
            >
              Kontak & lokasi
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 text-center text-xs text-white/50 md:flex-row md:items-center md:justify-between md:text-left">
          <p>© 2026 {profile.legalName}. Semua hak dilindungi.</p>
          <ul className="flex flex-wrap justify-center gap-4 md:justify-end">
            <li>
              <Link href="/testimoni" className="hover:text-white">
                Testimoni
              </Link>
            </li>
            <li>
              <Link href="/blog" className="hover:text-white">
                Blog
              </Link>
            </li>
            <li>
              <Link href="/faq" className="hover:text-white">
                FAQ
              </Link>
            </li>
            <li>
              <Link href="/syarat-ketentuan" className="hover:text-white">
                Syarat & Ketentuan
              </Link>
            </li>
            <li>
              <Link href="/kebijakan-privasi" className="hover:text-white">
                Kebijakan Privasi
              </Link>
            </li>
            <li>
              <Link href="/karier" className="hover:text-white">
                Karier
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
    <SelectionBar />
    </>
  );
}
