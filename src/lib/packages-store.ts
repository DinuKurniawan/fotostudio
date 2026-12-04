import "server-only";

import { prisma } from "@/lib/prisma";
import { assertCategory, type AddOn, type Package } from "@/lib/packages";

const packageInclude = {
  cetak: { orderBy: { urutan: "asc" as const } },
  fasilitas: { orderBy: { urutan: "asc" as const } },
} as const;

type PackageRow = {
  id: string;
  kategori: string;
  nama: string;
  harga: number;
  hargaCoret: number | null;
  durasiMenit: number;
  fotoEdit: number;
  kostum: number;
  maxOrang: number;
  populer: boolean;
  promoBerakhir: Date | null;
  cetak: { ukuran: string; jumlah: number }[];
  fasilitas: { label: string; ada: boolean }[];
};

function toPackage(row: PackageRow): Package {
  return {
    id: row.id,
    kategori: assertCategory(row.kategori),
    nama: row.nama,
    harga: row.harga,
    hargaCoret: row.hargaCoret,
    durasiMenit: row.durasiMenit,
    fotoEdit: row.fotoEdit,
    kostum: row.kostum,
    maxOrang: row.maxOrang,
    populer: row.populer,
    promoBerakhir: row.promoBerakhir?.toISOString() ?? null,
    cetak: row.cetak.map((item) => ({ ukuran: item.ukuran, jumlah: item.jumlah })),
    fasilitas: row.fasilitas.map((item) => ({ label: item.label, ada: item.ada })),
  };
}

/** Dashboard and booking-API reads are uncached: an edited price must be the
 *  price a visitor is charged, without waiting for a cache window. */
export async function listPackages(kategori?: string): Promise<Package[]> {
  const rows = await prisma.package.findMany({
    where: { ...(kategori ? { kategori } : {}), tampil: true },
    orderBy: [{ urutan: "asc" }, { nama: "asc" }],
    include: packageInclude,
  });
  return rows.map(toPackage);
}

export async function getPackage(id: string): Promise<Package | null> {
  const row = await prisma.package.findFirst({ where: { id, tampil: true }, include: packageInclude });
  return row ? toPackage(row) : null;
}

/** Duration lookup for calendar slots, including packages hidden from the public site. */
export async function listPackageDurations() {
  return prisma.package.findMany({ select: { id: true, nama: true, durasiMenit: true } });
}

export async function listAddOns(): Promise<AddOn[]> {
  return prisma.addOn.findMany({
    orderBy: [{ urutan: "asc" }, { nama: "asc" }],
    select: { id: true, nama: true, harga: true, keterangan: true },
  });
}
