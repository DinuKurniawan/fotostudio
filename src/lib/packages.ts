import { CATEGORY_SLUG_RE, type CategorySlug } from "@/lib/categories";

/** Catalog shapes are safe on client and server; DB access lives in
 *  packages-store.ts (server-only) so the dashboard and API can keep prices
 *  fresh while public pages use the cached public queries. */
export type PrintItem = { ukuran: string; jumlah: number };
export type Facility = { label: string; ada: boolean };

export type Package = {
  id: string;
  kategori: CategorySlug;
  nama: string;
  harga: number;
  hargaCoret: number | null;
  durasiMenit: number;
  fotoEdit: number;
  cetak: PrintItem[];
  kostum: number;
  maxOrang: number;
  fasilitas: Facility[];
  populer: boolean;
  promoBerakhir: string | null;
};

export type AddOn = { id: string; nama: string; harga: number; keterangan: string };

export function assertCategory(slug: string): CategorySlug {
  if (!CATEGORY_SLUG_RE.test(slug)) throw new Error(`Kategori tidak dikenal: ${slug}`);
  return slug;
}

const rupiah = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 });

export function formatRupiah(value: number): string {
  return `Rp ${rupiah.format(value)}`;
}

export function formatDurasi(menit: number): string {
  if (menit < 60) return `${menit} menit`;
  const jam = menit / 60;
  return `${Number.isInteger(jam) ? jam : jam.toFixed(1).replace(".", ",")} jam`;
}

export function formatCetak(items: PrintItem[]): string {
  if (items.length === 0) return "Tidak termasuk";
  return items.map((item) => `${item.ukuran} × ${item.jumlah}`).join(", ");
}

/** ISO end date when the promo is still valid. A discount without an end date
 *  is treated as inactive so the public site never advertises an open-ended
 *  "promo"; an expired date is hidden by the same rule. Callers pass a clock
 *  from a cached scope so prerendering stays deterministic. */
export function activePromoUntil(
  pkg: Pick<Package, "hargaCoret" | "promoBerakhir">,
  now: number,
): string | null {
  if (pkg.hargaCoret === null || !pkg.promoBerakhir) return null;
  const end = Date.parse(pkg.promoBerakhir);
  return Number.isFinite(end) && end > now ? pkg.promoBerakhir : null;
}

/** Facilility list sorted present-first, so ✓ rows always lead. */
export function sortedFacilities(facilities: Facility[]): Facility[] {
  return [...facilities].sort((a, b) => Number(b.ada) - Number(a.ada));
}

/** The comparison table lists every facility label used by the category. */
export function facilityLabels(items: Package[]): string[] {
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const pkg of items) {
    for (const facility of pkg.fasilitas) {
      if (seen.has(facility.label)) continue;
      seen.add(facility.label);
      labels.push(facility.label);
    }
  }
  return labels;
}
