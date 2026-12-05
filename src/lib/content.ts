import { z } from "zod";
import { HOME } from "@/lib/home";
import { ABOUT } from "@/lib/about";
import { FAQ } from "@/lib/faq";
import { PRIVACY, TERMS } from "@/data/legal";
import { siteConfig } from "@/lib/site-config";
import { showreelEmbed } from "@/lib/showreel";

/** Editable public-site content. Everything lives in the existing
 *  `site_settings` key/value table, so no schema migration is required. */

export const contentKeys = {
  site: "site-profile",
  home: "home",
  about: "about",
  faq: "faq",
  terms: "legal:terms",
  privacy: "legal:privacy",
} as const;

const text = (max: number, label = "Teks") =>
  z.string().trim().min(1, `${label} wajib diisi`).max(max, `${label} maksimal ${max} karakter`);

const internalOrHttps = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} wajib diisi`)
    .max(500)
    .refine((value) => value.startsWith("/") || value.startsWith("https://"), {
      message: `${label} harus diawali / atau https://`,
    });

const httpsUrl = (label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} wajib diisi`)
    .max(500)
    .refine((value) => value.startsWith("https://"), {
      message: `${label} harus URL https://`,
    });

const imageSrc = z
  .string()
  .trim()
  .min(1, "Foto wajib diisi")
  .max(500)
  .refine(
    (value) => {
      const local = value.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
      const base = process.env.R2_PUBLIC_URL?.replace(/\/+$/, "");
      const remote = base ? value.startsWith(`${base}/`) : false;
      return local || remote;
    },
    { message: "Foto harus path lokal (/) atau URL storage studio" },
  );

const CTA = z.object({
  label: text(60, "Label tombol"),
  href: internalOrHttps("Tautan tombol"),
});

export const DEFAULT_FOOTER_TAGLINE =
  "Studio fotografi di Jakarta sejak 2016. Lebih dari 400 sesi pengantin, keluarga, wisuda, dan brand.";

export const siteProfileSchema = z.object({
  name: text(120, "Nama situs"),
  legalName: text(120, "Nama legal"),
  description: text(300, "Deskripsi"),
  footerTagline: text(200, "Tagline footer").default(DEFAULT_FOOTER_TAGLINE),
  email: z.string().trim().email("Email tidak valid").max(160),
  whatsapp: z
    .string()
    .trim()
    .regex(/^\d{8,15}$/, "WhatsApp harus digit dengan kode negara, tanpa +"),
  whatsappDisplay: text(30, "Nomor WhatsApp tampil"),
  phone: text(30, "Telepon"),
  address: z.object({
    street: text(160, "Alamat"),
    locality: text(120, "Kecamatan/kota"),
    postalCode: text(10, "Kode pos"),
    country: z.string().trim().length(2, "Kode negara 2 huruf").toUpperCase(),
    countryName: text(60, "Nama negara"),
  }),
  geo: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
  }),
  priceRange: text(60, "Rentang harga"),
  maps: z.object({
    query: text(300, "Query peta"),
    directions: httpsUrl("Tautan petunjuk arah"),
  }),
  access: z.object({
    landmark: text(240, "Patokan"),
    parking: text(240, "Parkir"),
    transit: text(240, "Transportasi umum"),
  }),
  hours: z
    .array(
      z.object({
        day: z.number().int().min(0).max(6),
        label: text(20, "Nama hari"),
        open: z.string().regex(/^\d{2}:\d{2}$/, "Jam buka harus HH:MM"),
        close: z.string().regex(/^\d{2}:\d{2}$/, "Jam tutup harus HH:MM"),
      }),
    )
    .length(7, "Jam operasional harus tujuh hari"),
  socials: z
    .array(z.object({ label: text(40, "Label sosial"), href: httpsUrl("URL sosial") }))
    .max(10, "Maksimal 10 akun sosial"),
});

export type SiteProfileData = z.infer<typeof siteProfileSchema>;
export type SiteProfile = SiteProfileData & {
  url: string;
  ogImage: { url: string; width: number; height: number; alt: string };
  turnstileSiteKey: string;
};

export const DEFAULT_SITE_PROFILE: SiteProfileData = siteProfileSchema.parse(siteConfig);

export function withStaticSiteFields(profile: SiteProfileData): SiteProfile {
  return {
    ...profile,
    url: siteConfig.url,
    ogImage: siteConfig.ogImage,
    turnstileSiteKey: siteConfig.turnstileSiteKey,
  };
}

const homeIcon = z.enum(["award", "heart", "print", "users"]);

export const homeSchema = z.object({
  hero: z.object({
    eyebrow: text(80, "Eyebrow"),
    title: z.array(text(80, "Judul")).min(1, "Minimal satu baris judul").max(3, "Maksimal tiga baris judul"),
    script: text(60, "Teks script"),
    description: text(300, "Deskripsi hero"),
    primaryCta: CTA,
    secondaryCta: CTA,
    showreel: z.object({
      url: z
        .string()
        .trim()
        .max(500)
        .refine((value) => value === "" || showreelEmbed(value) !== null, {
          message: "URL showreel harus tautan YouTube atau Vimeo (https)",
        }),
      label: text(40, "Label showreel"),
      duration: z
        .string()
        .trim()
        .max(10)
        .regex(/^$|^\d{1,2}:\d{2}$/, "Durasi harus format m:ss"),
    })
      .default({ url: "", label: "Watch Showreel", duration: "" }),
    image: z.object({ src: imageSrc, alt: text(200, "Alt foto") }),
  }),
  valueProps: z
    .array(
      z.object({
        icon: homeIcon,
        title: text(80, "Judul keunggulan"),
        text: text(240, "Deskripsi keunggulan"),
      }),
    )
    .min(1, "Minimal satu keunggulan")
    .max(6, "Maksimal enam keunggulan"),
  finalCta: z.object({
    title: text(140, "Judul CTA"),
    description: text(240, "Deskripsi CTA"),
    cta: CTA,
  }),
});

export type HomeContent = z.infer<typeof homeSchema>;

export const DEFAULT_HOME: HomeContent = homeSchema.parse({
  ...HOME,
  hero: {
    ...HOME.hero,
    image: {
      src: "/images/hero-wedding-hallway.webp",
      alt: "Pengantin pria dan wanita berhadapan di lorong kayu yang diterangi cahaya keemasan",
    },
  },
});

const aboutIcon = z.enum(["authentic", "personal", "detail", "professional", "warm", "consistent"]);

export const aboutSchema = z.object({
  hero: z.object({
    eyebrow: text(80, "Eyebrow"),
    title: text(140, "Judul"),
    description: text(320, "Deskripsi"),
  }),
  visi: text(500, "Visi"),
  misi: z.array(z.string().trim().min(1, "Misi tidak boleh kosong").max(240)).min(1, "Minimal satu misi").max(12),
  nilai: z
    .array(
      z.object({
        icon: aboutIcon,
        nama: text(60, "Nama nilai"),
        teks: text(240, "Deskripsi nilai"),
      }),
    )
    .min(1, "Minimal satu nilai")
    .max(12),
  lokasi: z.object({
    eyebrow: text(80, "Eyebrow"),
    title: text(140, "Judul"),
    description: text(320, "Deskripsi"),
  }),
});

export type AboutContent = z.infer<typeof aboutSchema>;

export const DEFAULT_ABOUT: AboutContent = aboutSchema.parse({
  ...ABOUT,
  hero: {
    eyebrow: "Tentang Kami",
    title: "Studio kecil, standar yang dijaga",
    description:
      "Kami bukan studio besar dengan puluhan fotografer. Justru karena kecil, setiap sesi ditangani orang yang sama dari awal sampai file dikirim.",
  },
  lokasi: {
    eyebrow: "Studio",
    title: "Mampir sebelum memesan",
    description:
      "Lihat ruang, properti, dan pencahayaan langsung. Konsultasi awal tanpa biaya dan tanpa kewajiban memesan di hari yang sama.",
  },
});

export const faqItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  tanya: text(240, "Pertanyaan"),
  jawab: text(2000, "Jawaban"),
  tampil: z.boolean().default(true),
});

export const faqGroupSchema = z.object({
  id: z.string().trim().min(1).max(80),
  nama: text(80, "Nama kelompok"),
  items: z.array(faqItemSchema).max(80),
});

export const faqContentSchema = z.array(faqGroupSchema).max(20);
export type FaqContent = z.infer<typeof faqContentSchema>;

export const DEFAULT_FAQ: FaqContent = faqContentSchema.parse(FAQ);

const legalSectionSchema = z.object({
  id: z.string().trim().min(1).max(80),
  judul: text(160, "Judul bagian"),
  paragraf: z.array(z.string().trim().max(2000)).max(40),
  poin: z.array(z.string().trim().max(500)).max(40).optional(),
});

export const legalDocSchema = z.object({
  slug: z.enum(["syarat-ketentuan", "kebijakan-privasi"]),
  judul: text(120, "Judul dokumen"),
  ringkas: text(300, "Ringkasan"),
  diperbarui: text(40, "Tanggal diperbarui"),
  sections: z.array(legalSectionSchema).max(40),
});

export type EditableLegalDoc = z.infer<typeof legalDocSchema>;

export const DEFAULT_TERMS: EditableLegalDoc = legalDocSchema.parse(TERMS);
export const DEFAULT_PRIVACY: EditableLegalDoc = legalDocSchema.parse(PRIVACY);
