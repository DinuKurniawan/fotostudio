import packagesData from "@/data/packages.json";
import addonsData from "@/data/addons.json";
import { categoryOf, type CategorySlug } from "@/lib/categories";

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

// Validated at module load, so bad data fails the build instead of the browser.
export const PACKAGES: Package[] = (packagesData as Package[]).map((pkg) => {
  if (!categoryOf(pkg.kategori)) throw new Error(`Package ${pkg.id} has unknown category`);
  if (pkg.hargaCoret !== null && pkg.hargaCoret <= pkg.harga) {
    throw new Error(`Package ${pkg.id} has hargaCoret <= harga`);
  }
  if (pkg.promoBerakhir && Number.isNaN(Date.parse(pkg.promoBerakhir))) {
    throw new Error(`Package ${pkg.id} has an invalid promoBerakhir`);
  }
  return pkg;
});

export const ADDONS: AddOn[] = addonsData as AddOn[];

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

export function packagesOf(kategori?: string): Package[] {
  if (!kategori) return PACKAGES;
  return PACKAGES.filter((pkg) => pkg.kategori === kategori);
}

export function packageById(id: string): Package | undefined {
  return PACKAGES.find((pkg) => pkg.id === id);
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
