import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { PageHeader } from "@/components/dashboard/ui";
import { NewCategoryButton } from "@/components/dashboard/new-category-button";
import { IconChevronLeft } from "@/components/dashboard/icons";
import { ManageTabs } from "@/components/dashboard/manage-tabs";
import {
  listAddOnsForManage,
  listCategories,
  listPackagesForManage,
  requireScope,
} from "@/lib/dashboard/queries";
import { PackageManager, type AddOnRow, type PackageRow } from "./package-manager";

export const instant = false;

export const metadata: Metadata = { title: "Layanan & Paket — Lenscraft" };

/** @db.Date-ish dates are rendered in Jakarta so the input shows the day the
 *  editor picked, not the UTC day stored. */
const jakartaDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export default async function ServicesManagePage({
  searchParams,
}: {
  searchParams: Promise<{ tambah?: string }>;
}) {
  const { tambah } = await searchParams;
  const user = await requireScope("manage");
  const [packages, addons, categories] = await Promise.all([
    listPackagesForManage(),
    listAddOnsForManage(),
    listCategories(),
  ]);
  const categoryOptions =
    categories.length > 0
      ? categories.map((category) => ({ slug: category.slug, name: category.nama }))
      : CATEGORIES.map((category) => ({ slug: category.slug, name: category.name }));
  const canEdit = user.role === "OWNER" || user.role === "EDITOR";

  const rows: PackageRow[] = packages.map((pkg) => ({
    id: pkg.id,
    kategori: pkg.kategori,
    nama: pkg.nama,
    harga: pkg.harga,
    hargaCoret: pkg.hargaCoret,
    durasiMenit: pkg.durasiMenit,
    fotoEdit: pkg.fotoEdit,
    kostum: pkg.kostum,
    maxOrang: pkg.maxOrang,
    populer: pkg.populer,
    tampil: pkg.tampil,
    promoBerakhir: pkg.promoBerakhir ? jakartaDate.format(pkg.promoBerakhir) : null,
    cetak: pkg.cetak.map((item) => ({ ukuran: item.ukuran, jumlah: item.jumlah })),
    fasilitas: pkg.fasilitas.map((item) => ({ label: item.label, ada: item.ada })),
  }));

  const addonRows: AddOnRow[] = addons.map((addon) => ({
    id: addon.id,
    nama: addon.nama,
    harga: addon.harga,
    keterangan: addon.keterangan,
  }));

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Layanan & Paket"
        description="Harga, fasilitas, dan add-on yang tampil di halaman Layanan serta dipakai saat booking."
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/dashboard/manage"
              className="inline-flex h-11 items-center gap-1.5 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[14px] font-medium text-(--dash-ink)"
            >
              <IconChevronLeft size={16} />
              Kembali
            </Link>
            <NewCategoryButton canEdit={canEdit} />
            {canEdit ? (
              <Link
                href="/dashboard/manage/layanan?tambah=paket"
                className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface)"
              >
                Tambah paket
              </Link>
            ) : null}
          </div>
        }
      />
      <ManageTabs />
      <PackageManager
        key={tambah ?? "closed"}
        categories={categoryOptions}
        packages={rows}
        addons={addonRows}
        canEdit={canEdit}
        createOpen={tambah === "paket"}
      />
    </div>
  );
}
