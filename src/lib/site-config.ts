/** Single source of truth for contact details, opening hours, and socials.
 *  Footer, /kontak, JSON-LD, and WhatsApp links all read from here. */
export const siteConfig = {
  name: "Lenscraft Photography",
  legalName: "Lenscraft Photography",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://lenscraft.example",
  description:
    "Studio fotografi profesional di Jakarta untuk pernikahan, keluarga, wisuda, dan brand.",
  /** Shared Open Graph / Twitter card, served from /public. */
  ogImage: {
    url: "/brand/lenscraft/og-image.png",
    width: 1200,
    height: 630,
    alt: "Lenscraft Photography — studio fotografi sinematik di Jakarta",
  },
  email: "hello@lenscraft.example",
  /** Digits only, with country code — used for wa.me links. */
  whatsapp: "6281234567890",
  whatsappDisplay: "+62 812 3456 7890",
  phone: "+62 21 555 0123",
  address: {
    street: "Jl. Senopati No. 21",
    locality: "Kebayoran Baru, Jakarta Selatan",
    postalCode: "12190",
    country: "ID",
    countryName: "Indonesia",
  },
  geo: { latitude: -6.2383, longitude: 106.8039 },
  priceRange: "Rp 250.000 – Rp 18.500.000",
  maps: {
    query: "Jl.+Senopati+No.+21,+Jakarta+Selatan",
    directions: "https://www.google.com/maps/dir/?api=1&destination=Jl.+Senopati+No.+21,+Jakarta+Selatan",
  },
  access: {
    landmark: "Seberang minimarket, di antara dua ruko. Papan nama kayu di atas pintu.",
    parking: "Halaman studio muat 4 mobil dan 8 motor. Parkir gedung sebelah untuk tamu lebih.",
    transit: "10 menit jalan dari MRT Blok M. TransJakarta koridor 1 berhenti di Senopati.",
  },
  /** 0 = Sunday, to match Date#getDay in Asia/Jakarta. */
  hours: [
    { day: 0, label: "Minggu", open: "10:00", close: "16:00" },
    { day: 1, label: "Senin", open: "09:00", close: "18:00" },
    { day: 2, label: "Selasa", open: "09:00", close: "18:00" },
    { day: 3, label: "Rabu", open: "09:00", close: "18:00" },
    { day: 4, label: "Kamis", open: "09:00", close: "18:00" },
    { day: 5, label: "Jumat", open: "09:00", close: "20:00" },
    { day: 6, label: "Sabtu", open: "09:00", close: "20:00" },
  ],
  socials: [
    { label: "Instagram", href: "https://instagram.com" },
    { label: "Facebook", href: "https://facebook.com" },
    { label: "Pinterest", href: "https://pinterest.com" },
    { label: "YouTube", href: "https://youtube.com" },
  ],
  /** Fill in `.env` — no secrets here, only public IDs. */
  turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITEKEY ?? "",
} as const;

export function whatsappLink(message: string): string {
  return `https://wa.me/${siteConfig.whatsapp}?text=${encodeURIComponent(message)}`;
}

/** For content edited in the dashboard, where the number is not in siteConfig. */
export function whatsappLinkFor(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export type OpeningHour = { day: number; label: string; open: string; close: string };

/** Opening status in Asia/Jakarta, so a visitor abroad sees the studio's clock. */
export function openStatusFor(
  hours: readonly OpeningHour[],
  now = new Date(),
): { open: boolean; text: string } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(now);

  const weekday = parts.find((part) => part.type === "weekday")?.value ?? "Mon";
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((part) => part.type === "minute")?.value ?? "0");

  const index = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(weekday);
  const today = hours.find((entry) => entry.day === index);
  const minutes = hour * 60 + minute;

  if (!today) return { open: false, text: "Tutup hari ini" };

  const toMinutes = (value: string) => {
    const [h, m] = value.split(":").map(Number);
    return h * 60 + m;
  };

  const isOpen = minutes >= toMinutes(today.open) && minutes < toMinutes(today.close);
  const next = hours.find((entry) => entry.day === (index + 1) % 7);
  const opensAt = minutes < toMinutes(today.open) ? today.open : next?.open;

  return {
    open: isOpen,
    text: isOpen
      ? `sampai ${today.close.replace(":", ".")}`
      : opensAt
        ? `buka ${opensAt.replace(":", ".")}`
        : "Tutup hari ini",
  };
}

export function openStatus(now = new Date()): { open: boolean; text: string } {
  return openStatusFor(siteConfig.hours, now);
}
