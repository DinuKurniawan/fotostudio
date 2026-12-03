import { categoryOf, type CategorySlug } from "@/lib/categories";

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
  const category = categoryOf(slug);
  if (!category) throw new Error(`Kategori tidak dikenal: ${slug}`);
  return category.slug;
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
