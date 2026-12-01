export const CATEGORY_SLUGS = ["wedding", "graduation", "family", "product", "studio"] as const;

export type CategorySlug = (typeof CATEGORY_SLUGS)[number];

export type Category = {
  slug: CategorySlug;
  name: string;
  /** Short label for the sticky filter tabs; the full name stays in headings. */
  tab: string;
  eyebrow: string;
  description: string;
};

export const CATEGORIES: Category[] = [
  {
    slug: "wedding",
    name: "Wedding & Pre-wedding",
    tab: "Wedding",
    eyebrow: "Wedding",
    description:
      "Dari akad yang tenang sampai resepsi yang riuh — kami mengikuti alur hari tanpa mengganggu momennya.",
  },
  {
    slug: "graduation",
    name: "Graduation",
    tab: "Graduation",
    eyebrow: "Graduation",
    description:
      "Sesi wisuda yang rapi dan cepat: potret toga, foto keluarga, dan momen lempar topi dalam satu jadwal.",
  },
  {
    slug: "family",
    name: "Family & Maternity",
    tab: "Family",
    eyebrow: "Family",
    description:
      "Sesi keluarga dan kehamilan dengan arahan santai, cocok untuk anak yang sulit duduk diam.",
  },
  {
    slug: "product",
    name: "Product & Commercial",
    tab: "Product",
    eyebrow: "Commercial",
    description:
      "Foto produk dan katalog dengan latar bersih, warna akurat, dan file siap pakai untuk toko online.",
  },
  {
    slug: "studio",
    name: "Self-Photo Studio",
    tab: "Studio",
    eyebrow: "Studio",
    description:
      "Booth self-photo dan potret studio dengan properti, latar warna, dan timer yang bisa kamu atur sendiri.",
  },
];

export function categoryOf(slug: string): Category | undefined {
  return CATEGORIES.find((category) => category.slug === slug);
}
