"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  createAddOn,
  createPackage,
  deleteAddOn,
  deletePackage,
  updateAddOn,
  updatePackage,
} from "@/lib/dashboard/actions";
import { Badge, Card } from "@/components/dashboard/ui";
import { Drawer, Modal, toast } from "@/components/dashboard/overlay";
import { formatRupiah } from "@/lib/packages";

export type PackageRow = {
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
  tampil: boolean;
  promoBerakhir: string | null;
  cetak: { ukuran: string; jumlah: number }[];
  fasilitas: { label: string; ada: boolean }[];
};

export type AddOnRow = { id: string; nama: string; harga: number; keterangan: string };

type CategoryOption = { slug: string; name: string };

type Dialog =
  | { mode: "create" }
  | { mode: "edit"; row: PackageRow }
  | null;

const inputClass =
  "h-11 w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)";

const labelClass = "text-[13px] font-medium text-(--dash-text-secondary)";

const primaryButton =
  "h-11 rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) disabled:opacity-50";

const secondaryButton =
  "h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) disabled:opacity-50";

const errorText = (cause: unknown, fallback: string) =>
  cause instanceof Error ? cause.message : fallback;

export function PackageManager({
  categories,
  packages,
  addons,
  canEdit,
  createOpen = false,
}: {
  categories: CategoryOption[];
  packages: PackageRow[];
  addons: AddOnRow[];
  canEdit: boolean;
  createOpen?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [dialog, setDialog] = useState<Dialog>(
    createOpen && canEdit ? { mode: "create" } : null,
  );
  const [addonDialog, setAddonDialog] = useState<AddOnRow | "new" | null>(null);
  const [deleting, setDeleting] = useState<
    { kind: "package" | "addon"; id: string; nama: string } | null
  >(null);
  const [pending, start] = useTransition();

  function closeDialog() {
    setDialog(null);
    if (createOpen) router.replace(pathname);
  }

  function confirmDelete() {
    if (!deleting) return;
    start(async () => {
      const formData = new FormData();
      formData.set("id", deleting.id);
      try {
        if (deleting.kind === "package") await deletePackage(formData);
        else await deleteAddOn(formData);
        toast("success", `${deleting.kind === "package" ? "Paket" : "Add-on"} dihapus`);
        setDeleting(null);
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menghapus. Coba lagi."));
      }
    });
  }

  return (
    <>
      {!canEdit ? (
        <Card>
          <p className="text-[13px] leading-5 text-(--dash-text-secondary)">
            Kamu dapat melihat katalog ini. Perubahan harga hanya untuk Owner dan Editor.
          </p>
        </Card>
      ) : null}

      {categories.map((category) => {
        const rows = packages.filter((pkg) => pkg.kategori === category.slug);
        return (
          <Card
            key={category.slug}
            title={category.name}
            subtitle={`${rows.length} paket di /layanan#kategori-${category.slug}`}
          >
            {rows.length === 0 ? (
              <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-6 text-[14px] text-(--dash-text-secondary)">
                Belum ada paket untuk kategori ini. Tambahkan lewat tombol Tambah paket di header
                halaman.
              </p>
            ) : (
              <ul className="divide-y divide-(--dash-border)">
                {rows.map((pkg) => (
                  <li key={pkg.id} className="flex flex-wrap items-start gap-3 py-4 first:pt-0 last:pb-0">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <p className="text-[15px] font-medium text-(--dash-ink)">{pkg.nama}</p>
                        {pkg.populer ? <Badge tone="brand">Populer</Badge> : null}
                        {pkg.hargaCoret !== null ? <Badge tone="warning">Promo</Badge> : null}
                        {pkg.tampil ? null : <Badge tone="neutral">Disembunyikan</Badge>}
                      </div>
                      <p className="mt-1 text-[13px] leading-5 text-(--dash-text-secondary)">
                        {pkg.durasiMenit} menit · {pkg.fotoEdit} file edit · maks {pkg.maxOrang} orang
                      </p>
                      <p className="mt-1 text-[12px] text-(--dash-text-tertiary)">
                        {pkg.id}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <span className="tabular text-[14px] font-medium text-(--dash-ink)">
                        {formatRupiah(pkg.harga)}
                      </span>
                      {pkg.hargaCoret !== null ? (
                        <span className="tabular text-[12px] text-(--dash-text-tertiary) line-through">
                          {formatRupiah(pkg.hargaCoret)}
                        </span>
                      ) : null}
                    </div>
                    {canEdit ? (
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDialog({ mode: "edit", row: pkg })}
                          aria-label={`Ubah ${pkg.nama}`}
                          className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3.5 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleting({ kind: "package", id: pkg.id, nama: pkg.nama })
                          }
                          aria-label={`Hapus ${pkg.nama}`}
                          className="h-9 rounded-(--dash-radius-pill) px-3.5 text-[13px] font-medium text-(--dash-danger-text) hover:bg-(--dash-danger-bg)"
                        >
                          Hapus
                        </button>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        );
      })}

      <Card
        title="Add-on"
        subtitle={`${addons.length} tambahan tersedia untuk semua paket`}
        action={
          canEdit ? (
            <button
              type="button"
              onClick={() => setAddonDialog("new")}
              className="h-10 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface)"
            >
              Tambah add-on
            </button>
          ) : null
        }
      >
        {addons.length === 0 ? (
          <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-6 text-[14px] text-(--dash-text-secondary)">
            Belum ada add-on tersimpan.
          </p>
        ) : (
          <ul className="divide-y divide-(--dash-border)">
            {addons.map((addon) => (
              <li key={addon.id} className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0">
                <div className="min-w-0 flex-1">
                  <p className="text-[15px] font-medium text-(--dash-ink)">{addon.nama}</p>
                  <p className="mt-1 text-[13px] leading-5 text-(--dash-text-secondary)">
                    {addon.keterangan}
                  </p>
                </div>
                <span className="tabular shrink-0 text-[14px] font-medium text-(--dash-ink)">
                  {formatRupiah(addon.harga)}
                </span>
                {canEdit ? (
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAddonDialog(addon)}
                      aria-label={`Ubah ${addon.nama}`}
                      className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3.5 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
                    >
                      Ubah
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleting({ kind: "addon", id: addon.id, nama: addon.nama })}
                      aria-label={`Hapus ${addon.nama}`}
                      className="h-9 rounded-(--dash-radius-pill) px-3.5 text-[13px] font-medium text-(--dash-danger-text) hover:bg-(--dash-danger-bg)"
                    >
                      Hapus
                    </button>
                  </div>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <PackageDialog
        key={dialog?.mode === "edit" ? dialog.row.id : dialog ? "create" : "closed"}
        dialog={dialog}
        categories={categories}
        onClose={closeDialog}
      />

      <AddOnDialog
        key={addonDialog === "new" ? "new" : (addonDialog?.id ?? "closed")}
        addon={addonDialog}
        onClose={() => setAddonDialog(null)}
      />

      <Modal
        open={deleting !== null}
        onClose={() => {
          if (!pending) setDeleting(null);
        }}
        title={`Hapus ${deleting?.kind === "addon" ? "add-on" : "paket"}?`}
        danger
      >
        <p>
          <strong className="text-(--dash-ink)">{deleting?.nama}</strong> akan dihapus dari katalog
          dan halaman publik. Booking lama tetap menyimpan nama dan harga saat dipesan.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={() => setDeleting(null)}
            className={secondaryButton}
          >
            Batal
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={confirmDelete}
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger) px-5 text-[14px] font-medium text-white disabled:opacity-50"
          >
            {pending ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </Modal>
    </>
  );
}

function PackageDialog({
  dialog,
  categories,
  onClose,
}: {
  dialog: Dialog;
  categories: CategoryOption[];
  onClose: () => void;
}) {
  const row = dialog?.mode === "edit" ? dialog.row : null;
  const [cetak, setCetak] = useState<{ ukuran: string; jumlah: number }[]>(row?.cetak ?? []);
  const [fasilitas, setFasilitas] = useState<{ label: string; ada: boolean }[]>(
    row?.fasilitas ?? [],
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(formData: FormData) {
    setError(null);
    start(async () => {
      try {
        if (row) await updatePackage(formData);
        else await createPackage(formData);
        toast("success", row ? "Paket diperbarui" : "Paket ditambahkan");
        onClose();
      } catch (cause) {
        setError(errorText(cause, "Gagal menyimpan paket"));
      }
    });
  }

  return (
    <Drawer
      open={dialog !== null}
      onClose={() => {
        if (!pending) onClose();
      }}
      title={row ? "Ubah paket" : "Tambah paket"}
      subtitle="Perubahan langsung tampil di halaman Layanan dan wizard booking."
    >
      {dialog ? (
        <form action={submit} className="flex flex-col gap-5">
          {row ? <input type="hidden" name="id" value={row.id} /> : null}
          <input type="hidden" name="cetak" value={JSON.stringify(cetak)} />
          <input type="hidden" name="fasilitas" value={JSON.stringify(fasilitas)} />

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 sm:col-span-2">
              <span className={labelClass}>Nama paket</span>
              <input
                name="nama"
                required
                minLength={2}
                maxLength={80}
                defaultValue={row?.nama ?? ""}
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Kategori</span>
              <select
                name="kategori"
                required
                defaultValue={row?.kategori ?? categories[0]?.slug}
                className={inputClass}
              >
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Durasi (menit)</span>
              <input
                type="number"
                name="durasiMenit"
                required
                min={15}
                max={1440}
                step={15}
                defaultValue={row?.durasiMenit ?? 60}
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Harga (Rp)</span>
              <input
                type="number"
                name="harga"
                required
                min={0}
                step={1000}
                defaultValue={row?.harga ?? 0}
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Harga coret (opsional)</span>
              <input
                type="number"
                name="hargaCoret"
                min={1}
                step={1000}
                defaultValue={row?.hargaCoret ?? ""}
                className={inputClass}
              />
              <span className="text-[12px] text-(--dash-text-tertiary)">
                Harus lebih besar dari harga. Tanggal promo wajib diisi bila kolom ini diisi.
              </span>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Promo berakhir (opsional)</span>
              <input
                type="date"
                name="promoBerakhir"
                defaultValue={row?.promoBerakhir ?? ""}
                className={inputClass}
              />
              <span className="text-[12px] text-(--dash-text-tertiary)">
                Promo berhenti tampil di situs setelah tanggal ini lewat.
              </span>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>File edit</span>
              <input
                type="number"
                name="fotoEdit"
                required
                min={0}
                max={2000}
                defaultValue={row?.fotoEdit ?? 0}
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Kostum</span>
              <input
                type="number"
                name="kostum"
                required
                min={0}
                max={50}
                defaultValue={row?.kostum ?? 0}
                className={inputClass}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Maksimal orang</span>
              <input
                type="number"
                name="maxOrang"
                required
                min={1}
                max={100}
                defaultValue={row?.maxOrang ?? 2}
                className={inputClass}
              />
            </label>
          </div>

          <fieldset className="flex flex-wrap gap-x-6 gap-y-3">
            <legend className="sr-only">Penanda paket</legend>
            <label className="flex items-center gap-3 text-[14px] text-(--dash-ink)">
              <input
                type="checkbox"
                name="populer"
                defaultChecked={row?.populer ?? false}
                className="size-5 rounded-md accent-(--dash-ink)"
              />
              Tandai populer
            </label>
            <label className="flex items-center gap-3 text-[14px] text-(--dash-ink)">
              <input
                type="checkbox"
                name="tampil"
                defaultChecked={row?.tampil ?? true}
                className="size-5 rounded-md accent-(--dash-ink)"
              />
              Tampilkan di halaman publik
            </label>
          </fieldset>

          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[14px] font-medium text-(--dash-ink)">Cetak</h3>
              <button
                type="button"
                onClick={() => setCetak((items) => [...items, { ukuran: "", jumlah: 1 }])}
                className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3.5 text-[13px] font-medium text-(--dash-ink)"
              >
                Tambah baris
              </button>
            </div>
            {cetak.length === 0 ? (
              <p className="text-[13px] text-(--dash-text-tertiary)">
                Tidak ada cetakan. Kartu paket akan menulis “Tidak termasuk”.
              </p>
            ) : (
              <ol className="flex flex-col gap-2">
                {cetak.map((item, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <input
                      aria-label={`Ukuran cetak ${index + 1}`}
                      placeholder="10R"
                      value={item.ukuran}
                      maxLength={40}
                      onChange={(event) => {
                        const value = event.target.value;
                        setCetak((items) =>
                          items.map((entry, i) =>
                            i === index ? { ...entry, ukuran: value } : entry,
                          ),
                        );
                      }}
                      className={inputClass}
                    />
                    <input
                      aria-label={`Jumlah cetak ${index + 1}`}
                      type="number"
                      min={1}
                      max={1000}
                      value={item.jumlah}
                      onChange={(event) => {
                        const value = Number(event.target.value);
                        setCetak((items) =>
                          items.map((entry, i) =>
                            i === index ? { ...entry, jumlah: value } : entry,
                          ),
                        );
                      }}
                      className={`${inputClass} w-28 shrink-0`}
                    />
                    <button
                      type="button"
                      onClick={() => setCetak((items) => items.filter((_, i) => i !== index))}
                      aria-label={`Hapus baris cetak ${index + 1}`}
                      className="grid size-9 shrink-0 place-items-center rounded-full text-(--dash-danger-text) hover:bg-(--dash-danger-bg)"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-[14px] font-medium text-(--dash-ink)">Fasilitas</h3>
              <button
                type="button"
                onClick={() => setFasilitas((items) => [...items, { label: "", ada: true }])}
                className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3.5 text-[13px] font-medium text-(--dash-ink)"
              >
                Tambah fasilitas
              </button>
            </div>
            {fasilitas.length === 0 ? (
              <p className="text-[13px] text-(--dash-text-tertiary)">
                Belum ada fasilitas. Tambahkan baris agar perbandingan paket terisi.
              </p>
            ) : (
              <ol className="flex flex-col gap-2">
                {fasilitas.map((item, index) => (
                  <li key={index} className="flex items-center gap-2">
                    <input
                      aria-label={`Label fasilitas ${index + 1}`}
                      placeholder="Album 20 halaman"
                      value={item.label}
                      maxLength={60}
                      onChange={(event) => {
                        const value = event.target.value;
                        setFasilitas((items) =>
                          items.map((entry, i) =>
                            i === index ? { ...entry, label: value } : entry,
                          ),
                        );
                      }}
                      className={inputClass}
                    />
                    <label className="flex shrink-0 items-center gap-2 text-[13px] text-(--dash-text-secondary)">
                      <input
                        type="checkbox"
                        checked={item.ada}
                        onChange={(event) => {
                          const checked = event.target.checked;
                          setFasilitas((items) =>
                            items.map((entry, i) =>
                              i === index ? { ...entry, ada: checked } : entry,
                            ),
                          );
                        }}
                        className="size-5 rounded-md accent-(--dash-ink)"
                      />
                      Ada
                    </label>
                    <button
                      type="button"
                      onClick={() => setFasilitas((items) => items.filter((_, i) => i !== index))}
                      aria-label={`Hapus fasilitas ${index + 1}`}
                      className="grid size-9 shrink-0 place-items-center rounded-full text-(--dash-danger-text) hover:bg-(--dash-danger-bg)"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>

          {error ? (
            <p
              role="alert"
              className="rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)"
            >
              {error}
            </p>
          ) : null}

          <div className="mt-2 flex justify-end gap-3">
            <button type="button" disabled={pending} onClick={onClose} className={secondaryButton}>
              Batal
            </button>
            <button type="submit" disabled={pending} className={primaryButton}>
              {pending ? "Menyimpan..." : "Simpan paket"}
            </button>
          </div>
        </form>
      ) : null}
    </Drawer>
  );
}

function AddOnDialog({
  addon,
  onClose,
}: {
  addon: AddOnRow | "new" | null;
  onClose: () => void;
}) {
  const row = addon && addon !== "new" ? addon : null;
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  function submit(formData: FormData) {
    setError(null);
    start(async () => {
      try {
        if (row) await updateAddOn(formData);
        else await createAddOn(formData);
        toast("success", row ? "Add-on diperbarui" : "Add-on ditambahkan");
        onClose();
      } catch (cause) {
        setError(errorText(cause, "Gagal menyimpan add-on"));
      }
    });
  }

  return (
    <Modal
      open={addon !== null}
      onClose={() => {
        if (!pending) onClose();
      }}
      title={row ? "Ubah add-on" : "Tambah add-on"}
    >
      {addon ? (
        <form action={submit} className="flex flex-col gap-4">
          {row ? <input type="hidden" name="id" value={row.id} /> : null}
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Nama add-on</span>
            <input
              name="nama"
              required
              minLength={2}
              maxLength={80}
              defaultValue={row?.nama ?? ""}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Harga (Rp)</span>
            <input
              type="number"
              name="harga"
              required
              min={0}
              step={1000}
              defaultValue={row?.harga ?? 0}
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Keterangan</span>
            <textarea
              name="keterangan"
              required
              minLength={3}
              maxLength={200}
              rows={3}
              defaultValue={row?.keterangan ?? ""}
              className="min-h-24 w-full resize-y rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 py-2.5 text-[14px] leading-6 text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
            />
          </label>
          {error ? (
            <p
              role="alert"
              className="rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)"
            >
              {error}
            </p>
          ) : null}
          <div className="mt-2 flex justify-end gap-3">
            <button type="button" disabled={pending} onClick={onClose} className={secondaryButton}>
              Batal
            </button>
            <button type="submit" disabled={pending} className={primaryButton}>
              {pending ? "Menyimpan..." : "Simpan add-on"}
            </button>
          </div>
        </form>
      ) : null}
    </Modal>
  );
}
