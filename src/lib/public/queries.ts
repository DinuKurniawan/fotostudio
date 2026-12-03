import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { CATEGORIES, CATEGORY_SLUGS, categoryOf, type Category } from "@/lib/categories";
import { listAddOns, listPackages } from "@/lib/packages-store";
import { STUDIO_KEY, parseStudioData, type StudioData } from "@/lib/studio";
import type { AddOn, Package } from "@/lib/packages";
import type { Photo } from "@/lib/photos";
import type { Block, Post } from "@/lib/posts";
import type { Job } from "@/lib/jobs";
import type { Client, Review } from "@/lib/testimonials";

/** Public reads are cached for a short window so the marketing site stays fast
 *  without going stale for long. Admin moderation explicitly invalidates the
 *  tag; everything else refreshes within the profile's revalidate window. */
const TAG = "public-content";

function isBlock(value: unknown): value is Block {
  if (!value || typeof value !== "object") return false;
  const record = value as Record<string, unknown>;
  return (
    (record.tipe === "p" || record.tipe === "h2" || record.tipe === "callout") &&
    typeof record.teks === "string" &&
    record.teks.trim().length > 0
  );
}

function parseBlocks(value: unknown): Block[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isBlock).map((block) => ({ ...block, teks: block.teks.trim() }));
}

function wordCount(blocks: Block[], fallback: string): number {
  const text = [...blocks.map((block) => block.teks), fallback].join(" ");
  return text.split(/\s+/).filter(Boolean).length;
}

/** YYYY-MM-DD in Asia/Jakarta. */
function jakartaDate(value: Date): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(value);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "00";
  return `${get("year")}-${get("month")}-${get("day")}`;
}

export type PublicCategory = Category & { urutan: number; tampil: boolean };

/** Portfolio categories: DB copy when present, static defaults otherwise, so a
 *  fresh database (or a failed seed) still renders the five fixed tabs. */
export async function getPublicCategories(): Promise<PublicCategory[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  const rows = await prisma.category.findMany({
    orderBy: { urutan: "asc" },
    select: { slug: true, nama: true, tab: true, eyebrow: true, deskripsi: true, urutan: true, tampil: true },
  });
  const bySlug = new Map(
    rows
      .filter((row) => (CATEGORY_SLUGS as readonly string[]).includes(row.slug))
      .map((row) => [row.slug as Category["slug"], row] as const),
  );

  return CATEGORIES.map((fallback, index) => {
    const row = bySlug.get(fallback.slug);
    return {
      slug: fallback.slug,
      name: row?.nama ?? fallback.name,
      tab: row?.tab ?? fallback.tab,
      eyebrow: row?.eyebrow ?? fallback.eyebrow,
      description: row?.deskripsi ?? fallback.description,
      urutan: row?.urutan ?? index,
      tampil: row?.tampil ?? true,
    };
  }).sort((a, b) => a.urutan - b.urutan);
}

/** Price catalog for /layanan, the home teaser and category pages. */
export async function getPublicPackages(): Promise<Package[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  return listPackages();
}

export async function getPublicAddOns(): Promise<AddOn[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  return listAddOns();
}

/** Rooms, sets, props, and equipment edited from Manage → Studio. An empty or
 *  malformed settings row renders the honest empty state on /studio. */
export async function getPublicStudio(): Promise<StudioData> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  const row = await prisma.siteSetting.findUnique({
    where: { key: STUDIO_KEY },
    select: { value: true },
  });
  return parseStudioData(row?.value);
}

export type PublicCategoryCover = { src: string; alt: string };/** Cover chosen in the dashboard for the newest published gallery per category.
 *  Used by the portfolio hero so each tab has a controlled image rather than
 *  whichever photo happened to be first in the feed. */
export async function getPublicCategoryCovers(): Promise<
  Partial<Record<Category["slug"], PublicCategoryCover>>
> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  const galleries = await prisma.gallery.findMany({
    where: { status: "PUBLISHED", sampul: { not: null } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: {
      kategori: true,
      judul: true,
      sampul: true,
      photos: { select: { src: true, alt: true } },
    },
  });

  const covers: Partial<Record<Category["slug"], PublicCategoryCover>> = {};
  for (const gallery of galleries) {
    const category = categoryOf(gallery.kategori);
    const src = gallery.sampul?.trim();
    if (!category || !src || covers[category.slug]) continue;
    // Legacy rows can point at a cover that is no longer one of the photos;
    // skip those so the hero falls back instead of rendering a broken image.
    const coverPhoto = gallery.photos.find((photo) => photo.src === src);
    if (!coverPhoto) continue;
    covers[category.slug] = { src, alt: coverPhoto.alt.trim() || gallery.judul };
  }
  return covers;
}

export async function getPublicPhotos(): Promise<Photo[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  const galleries = await prisma.gallery.findMany({
    where: { status: "PUBLISHED", photos: { some: {} } },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: {
      kategori: true,
      photos: {
        orderBy: { urutan: "asc" },
        select: { id: true, src: true, alt: true, caption: true, width: true, height: true },
      },
    },
  });

  const photos: Photo[] = [];
  for (const gallery of galleries) {
    const category = categoryOf(gallery.kategori);
    if (!category) continue;
    for (const photo of gallery.photos) {
      const src = photo.src.trim();
      const alt = photo.alt.trim();
      if (!src || !alt) continue;
      photos.push({
        id: photo.id,
        kategori: category.slug,
        src,
        alt,
        caption: photo.caption?.trim() ?? "",
        width: photo.width,
        height: photo.height,
      });
    }
  }
  return photos;
}

export async function getPublicPosts(): Promise<Post[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  const rows = await prisma.post.findMany({
    where: {
      status: "PUBLISHED",
      OR: [{ publishedAt: null }, { publishedAt: { lte: new Date() } }],
    },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    select: {
      slug: true,
      judul: true,
      kategori: true,
      ringkas: true,
      isi: true,
      sampul: true,
      sampulAlt: true,
      publishedAt: true,
      createdAt: true,
      penulis: { select: { name: true } },
    },
  });

  return rows.map((row, index) => {
    const isi = parseBlocks(row.isi);
    const firstParagraph = isi.find(
      (block) => block.tipe === "p" && block.teks.length > row.ringkas.length,
    );
    const sampul = row.sampul.trim();
    return {
      slug: row.slug,
      judul: row.judul,
      kategori: row.kategori,
      ringkas: row.ringkas,
      ringkasPanjang: (firstParagraph?.teks ?? row.ringkas).slice(0, 400),
      tanggal: (row.publishedAt ?? row.createdAt).toISOString(),
      penulis: row.penulis?.name.trim() || "Tim studio",
      waktuBacaMenit: Math.max(1, Math.ceil(wordCount(isi, row.ringkas) / 200)),
      sampul: sampul || null,
      sampulAlt: row.sampulAlt.trim() || row.judul,
      unggulan: index === 0,
      isi,
    };
  });
}

export async function getPublicJobs(): Promise<Job[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  const rows = await prisma.job.findMany({
    where: { status: { not: "DRAFT" } },
    orderBy: { ditutup: "asc" },
    select: {
      slug: true,
      posisi: true,
      tipe: true,
      lokasi: true,
      ditutup: true,
      ringkas: true,
      deskripsi: true,
      createdAt: true,
    },
  });

  return rows.map((row) => ({
    slug: row.slug,
    posisi: row.posisi,
    tipe: row.tipe,
    lokasi: row.lokasi,
    ditutup: jakartaDate(row.ditutup),
    ringkas: row.ringkas,
    deskripsi: row.deskripsi,
    createdAt: row.createdAt.toISOString(),
  }));
}

export type PublicReview = Review & { tampilDiHome: boolean };

export async function getApprovedReviews(): Promise<PublicReview[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  const rows = await prisma.testimonial.findMany({
    where: { status: "APPROVED" },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      nama: true,
      sesi: true,
      kutipan: true,
      rating: true,
      tampilDiHome: true,
      createdAt: true,
    },
  });

  return rows.map((row) => ({
    id: row.id,
    nama: row.nama,
    sesi: row.sesi,
    kategori: row.sesi,
    kutipan: row.kutipan,
    rating: row.rating,
    tanggal: row.createdAt.toISOString(),
    foto: null,
    fotoAlt: null,
    tampilDiHome: row.tampilDiHome,
  }));
}

export async function getPublicBrands(): Promise<Client[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAG);

  const rows = await prisma.brand.findMany({
    orderBy: { urutan: "asc" },
    select: { id: true, nama: true, sektor: true, logoUrl: true, studiKasus: true, hasil: true },
  });

  return rows
    .filter((row) => row.logoUrl.trim().length > 0)
    .map((row) => ({
      id: row.id,
      nama: row.nama,
      sektor: row.sektor?.trim() || "Klien",
      pekerjaan: row.studiKasus?.trim() ?? "",
      hasil: row.hasil?.trim() ?? "",
      logo: row.logoUrl,
    }));
}
