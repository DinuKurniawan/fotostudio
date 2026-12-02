"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  addPhoto,
  deleteGallery,
  deletePhoto,
  movePhoto,
  setPhotoCover,
  updateGallery,
  updatePhoto,
} from "@/lib/dashboard/actions";
import { CATEGORIES } from "@/lib/categories";
import { Badge, Card, EmptyState } from "@/components/dashboard/ui";
import { IconArrowDown, IconArrowUp, IconCheck, IconClose, IconImage, IconPlus } from "@/components/dashboard/icons";
import { Modal, toast } from "@/components/dashboard/overlay";

export type GalleryPhoto = {
  id: string;
  src: string;
  alt: string;
  caption: string | null;
  width: number;
  height: number;
  urutan: number;
};

export type GalleryDetail = {
  id: string;
  judul: string;
  slug: string;
  kategori: string;
  deskripsi: string | null;
  sampul: string | null;
  status: string;
};

const inputClass =
  "h-11 w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)";

const labelClass = "text-[13px] font-medium text-(--dash-text-secondary)";

const hintClass = "text-[12px] text-(--dash-text-tertiary)";

const UPLOAD_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
const UPLOAD_MAX_BYTES = 15 * 1024 * 1024;

/** Dimensions are stored for layout hints, so read them before uploading. */
function imageSize(file: File): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = document.createElement("img");
    image.onload = () => {
      resolve({ width: image.naturalWidth, height: image.naturalHeight });
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      reject(new Error("File tidak bisa dibaca sebagai gambar."));
      URL.revokeObjectURL(url);
    };
    image.src = url;
  });
}

export function GalleryEditor({
  gallery,
  photos,
  canEdit,
}: {
  gallery: GalleryDetail;
  photos: GalleryPhoto[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [photoForm, setPhotoForm] = useState<{ photo?: GalleryPhoto } | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [photoToDelete, setPhotoToDelete] = useState<GalleryPhoto | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const altMissing = photos.filter((photo) => photo.alt.trim().length === 0).length;
  const coverValid = Boolean(gallery.sampul && photos.some((photo) => photo.src === gallery.sampul));
  const ready = photos.length > 0 && coverValid && altMissing === 0;

  function run(task: () => Promise<unknown>, success: string, done?: () => void) {
    startTransition(async () => {
      try {
        await task();
        toast("success", success);
        router.refresh();
        done?.();
      } catch (cause) {
        toast("danger", cause instanceof Error ? cause.message : "Gagal menyimpan perubahan");
      }
    });
  }

  function withData(entries: Record<string, string>): FormData {
    const formData = new FormData();
    for (const [key, value] of Object.entries(entries)) formData.set(key, value);
    return formData;
  }

  function saveSettings(formData: FormData) {
    run(() => updateGallery(formData), "Pengaturan galeri disimpan");
  }

  function openPhotoForm(photo?: GalleryPhoto) {
    setUploadFile(null);
    setPhotoForm(photo ? { photo } : {});
  }

  function closePhotoForm() {
    setPhotoForm(null);
    setUploadFile(null);
  }

  function submitPhoto(formData: FormData) {
    const editing = photoForm?.photo;
    if (editing) {
      formData.set("id", editing.id);
      run(() => updatePhoto(formData), "Foto diperbarui", () => closePhotoForm());
      return;
    }

    formData.set("galleryId", gallery.id);
    run(
      async () => {
        if (uploadFile) {
          if (uploadFile.size > UPLOAD_MAX_BYTES) throw new Error("Ukuran foto maksimal 15 MB.");
          const size = await imageSize(uploadFile);
          const body = new FormData();
          body.set("file", uploadFile);
          body.set("kategori", gallery.kategori);
          const response = await fetch("/api/dashboard/photo-upload", { method: "POST", body });
          const payload = (await response.json().catch(() => null)) as
            | { ok?: boolean; src?: string; message?: string }
            | null;
          if (!response.ok || !payload?.ok || !payload.src) {
            throw new Error(payload?.message ?? "Upload foto gagal.");
          }
          formData.set("src", payload.src);
          formData.set("width", String(size.width));
          formData.set("height", String(size.height));
        }
        await addPhoto(formData);
      },
      "Foto ditambahkan",
      () => closePhotoForm(),
    );
  }

  return (
    <div className="grid gap-5 xl:grid-cols-12">
      <div className="flex flex-col gap-5 xl:col-span-8">
        <Card
          title="Foto galeri"
          subtitle={`${photos.length} foto · ${altMissing} belum punya alt text`}
          action={
            canEdit ? (
              <button
                type="button"
                onClick={() => openPhotoForm()}
                className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface)"
              >
                <IconPlus size={15} />
                Tambah foto
              </button>
            ) : null
          }
        >
          {photos.length === 0 ? (
            <EmptyState
              icon={<IconImage size={32} />}
              title="Galeri masih kosong"
              description="Unggah foto dari perangkat atau tempel path file di repo. Sampul galeri dipakai sebagai gambar tab kategori."
              action={
                canEdit ? (
                  <button
                    type="button"
                    onClick={() => openPhotoForm()}
                    className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface)"
                  >
                    <IconPlus size={15} />
                    Tambah foto
                  </button>
                ) : null
              }
            />
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
              {photos.map((photo, index) => {
                const isCover = gallery.sampul === photo.src;
                return (
                  <li
                    key={photo.id}
                    className="overflow-hidden rounded-(--dash-radius-inner) border border-(--dash-border) bg-(--dash-surface)"
                  >
                    <div className="relative aspect-[4/5] bg-(--dash-surface-muted)">
                      <Image
                        src={photo.src}
                        alt={photo.alt || `Foto ${index + 1}`}
                        fill
                        loading={index === 0 ? "eager" : "lazy"}
                        sizes="(min-width: 1536px) 25vw, (min-width: 640px) 40vw, 100vw"
                        className="object-cover"
                      />
                      {isCover ? (
                        <span className="absolute left-3 top-3">
                          <Badge tone="brand">Sampul</Badge>
                        </span>
                      ) : null}
                    </div>
                    <div className="p-3">
                      <p className="line-clamp-2 text-[13px] leading-5 text-(--dash-text-secondary)">
                        {photo.alt || "Alt text belum diisi"}
                      </p>
                      {canEdit ? (
                        <div className="mt-3 flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            disabled={pending || isCover}
                            onClick={() =>
                              run(
                                () => setPhotoCover(withData({ id: photo.id })),
                                "Sampul galeri diperbarui",
                              )
                            }
                            className="h-8 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3 text-[12px] font-medium text-(--dash-ink) disabled:opacity-40"
                          >
                            Jadikan sampul
                          </button>
                          <button
                            type="button"
                            disabled={pending || index === 0}
                            onClick={() =>
                              run(
                                () => movePhoto(withData({ id: photo.id, arah: "naik" })),
                                "Urutan foto diperbarui",
                              )
                            }
                            aria-label={`Naikkan foto ${index + 1}`}
                            className="grid size-8 place-items-center rounded-full border border-(--dash-border) text-(--dash-text-secondary) disabled:opacity-40"
                          >
                            <IconArrowUp size={14} />
                          </button>
                          <button
                            type="button"
                            disabled={pending || index === photos.length - 1}
                            onClick={() =>
                              run(
                                () => movePhoto(withData({ id: photo.id, arah: "turun" })),
                                "Urutan foto diperbarui",
                              )
                            }
                            aria-label={`Turunkan foto ${index + 1}`}
                            className="grid size-8 place-items-center rounded-full border border-(--dash-border) text-(--dash-text-secondary) disabled:opacity-40"
                          >
                            <IconArrowDown size={14} />
                          </button>
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => openPhotoForm(photo)}
                            className="h-8 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3 text-[12px] font-medium text-(--dash-ink) disabled:opacity-40"
                          >
                            Ubah
                          </button>
                          <button
                            type="button"
                            disabled={pending}
                            onClick={() => setPhotoToDelete(photo)}
                            className="h-8 rounded-(--dash-radius-pill) px-2.5 text-[12px] font-medium text-(--dash-danger-text) disabled:opacity-40"
                          >
                            Hapus
                          </button>
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="flex flex-col gap-5 xl:col-span-4">
        <Card title="Pengaturan" subtitle="Slug galeri tidak memengaruhi URL kategori publik.">
          <form action={saveSettings} className="flex flex-col gap-4">
            <input type="hidden" name="id" value={gallery.id} />
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Judul</span>
              <input
                name="judul"
                required
                minLength={3}
                maxLength={90}
                defaultValue={gallery.judul}
                disabled={!canEdit}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Slug</span>
              <input
                name="slug"
                required
                minLength={3}
                maxLength={80}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                defaultValue={gallery.slug}
                disabled={!canEdit}
                className={inputClass}
              />
              <span className={hintClass}>Huruf kecil, angka, dan tanda hubung.</span>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Kategori</span>
              <select
                name="kategori"
                required
                defaultValue={gallery.kategori}
                disabled={!canEdit}
                className={inputClass}
              >
                {CATEGORIES.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Deskripsi</span>
              <textarea
                name="deskripsi"
                rows={4}
                maxLength={600}
                defaultValue={gallery.deskripsi ?? ""}
                disabled={!canEdit}
                className="min-h-24 w-full resize-y rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 py-2.5 text-[14px] leading-6 text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Status</span>
              <select
                name="status"
                defaultValue={gallery.status === "PUBLISHED" ? "PUBLISHED" : "DRAFT"}
                disabled={!canEdit}
                className={inputClass}
              >
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Terbit</option>
              </select>
              <span className={hintClass}>Hanya galeri terbit yang tampil di situs publik.</span>
            </label>
            {canEdit ? (
              <button
                type="submit"
                disabled={pending}
                className="mt-1 h-11 rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) disabled:opacity-50"
              >
                {pending ? "Menyimpan..." : "Simpan pengaturan"}
              </button>
            ) : (
              <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-3 text-[13px] text-(--dash-text-secondary)">
                Kamu dapat melihat galeri ini. Perubahan hanya untuk Owner dan Editor.
              </p>
            )}
          </form>
        </Card>

        <Card title="Kesiapan terbit">
          <ul className="flex flex-col gap-2.5">
            <ChecklistRow ok={photos.length > 0} label="Minimal satu foto" detail={`${photos.length} foto`} />
            <ChecklistRow ok={coverValid} label="Sampul dipilih" detail={coverValid ? "Sampul valid" : "Belum dipilih"} />
            <ChecklistRow
              ok={altMissing === 0}
              label="Alt text lengkap"
              detail={altMissing === 0 ? "Semua foto terisi" : `${altMissing} foto belum terisi`}
            />
          </ul>
          <p className={`mt-4 text-[12px] leading-5 ${ready ? "text-(--dash-success-text)" : "text-(--dash-text-tertiary)"}`}>
            {ready
              ? "Galeri siap diterbitkan dan tampil di tab kategori."
              : "Lengkapi semua syarat sebelum menyimpan status Terbit."}
          </p>
        </Card>

        {canEdit ? (
          <Card title="Hapus galeri" subtitle="Foto di dalamnya ikut terhapus.">
            <button
              type="button"
              onClick={() => {
                setConfirmText("");
                setDeleteOpen(true);
              }}
              className="h-11 rounded-(--dash-radius-pill) border border-(--dash-border-strong) px-4 text-[14px] font-medium text-(--dash-danger-text)"
            >
              Hapus galeri ini
            </button>
          </Card>
        ) : null}
      </div>

      <Modal
        open={photoForm !== null}
        onClose={() => {
          if (!pending) closePhotoForm();
        }}
        title={photoForm?.photo ? "Ubah foto" : "Tambah foto"}
      >
        {photoForm ? (
          <form action={submitPhoto} className="flex flex-col gap-4">
            {photoForm.photo ? (
              <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 py-2 text-[13px] text-(--dash-text-secondary)">
                {photoForm.photo.src}
              </p>
            ) : (
              <>
                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>Unggah foto</span>
                  <input
                    type="file"
                    accept={UPLOAD_ACCEPT}
                    onChange={(event) => setUploadFile(event.target.files?.[0] ?? null)}
                    className="block w-full text-[13px] text-(--dash-text-secondary) file:mr-3 file:h-9 file:rounded-(--dash-radius-pill) file:border-0 file:bg-(--dash-surface-muted) file:px-3 file:text-[13px] file:font-medium file:text-(--dash-ink)"
                  />
                  <span className={hintClass}>
                    JPEG, PNG, WebP, atau AVIF. Maksimal 15 MB. Dimensi dan URL diisi otomatis.
                  </span>
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>Path atau URL gambar</span>
                  <input
                    name="src"
                    required={!uploadFile}
                    maxLength={500}
                    placeholder="/images/portofolio/wedding/foto.webp"
                    className={inputClass}
                  />
                  <span className={hintClass}>
                    {uploadFile
                      ? `File dipilih: ${uploadFile.name}. Kolom path diabaikan.`
                      : "Atau tempel path file di repo (diawali /) atau URL storage studio."}
                  </span>
                </label>
              </>
            )}
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Alt text</span>
              <input
                name="alt"
                required
                minLength={3}
                maxLength={200}
                defaultValue={photoForm.photo?.alt ?? ""}
                placeholder="Deskripsi singkat isi foto"
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Caption</span>
              <input
                name="caption"
                maxLength={200}
                defaultValue={photoForm.photo?.caption ?? ""}
                className={inputClass}
              />
            </label>
            {photoForm.photo || uploadFile ? null : (
              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>Lebar (px)</span>
                  <input
                    name="width"
                    type="number"
                    min={1}
                    max={20000}
                    defaultValue={1600}
                    className={inputClass}
                  />
                </label>
                <label className="flex flex-col gap-1.5">
                  <span className={labelClass}>Tinggi (px)</span>
                  <input
                    name="height"
                    type="number"
                    min={1}
                    max={20000}
                    defaultValue={2000}
                    className={inputClass}
                  />
                </label>
              </div>
            )}
            <div className="mt-2 flex justify-end gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={closePhotoForm}
                className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pending}
                className="h-11 rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) disabled:opacity-50"
              >
                {pending ? "Menyimpan..." : "Simpan foto"}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>

      <Modal
        open={photoToDelete !== null}
        onClose={() => {
          if (!pending) setPhotoToDelete(null);
        }}
        title="Hapus foto?"
        danger
      >
        {photoToDelete ? (
          <div className="flex flex-col gap-4">
            <p>Foto ini akan dihapus dari galeri. Tindakan ini tidak bisa dibatalkan.</p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => setPhotoToDelete(null)}
                className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={pending}
                onClick={() =>
                  run(
                    () => deletePhoto(withData({ id: photoToDelete.id })),
                    "Foto dihapus",
                    () => setPhotoToDelete(null),
                  )
                }
                className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger) px-5 text-[14px] font-medium text-white disabled:opacity-50"
              >
                {pending ? "Menghapus..." : "Hapus foto"}
              </button>
            </div>
          </div>
        ) : null}
      </Modal>

      <Modal
        open={deleteOpen}
        onClose={() => {
          if (!pending) setDeleteOpen(false);
        }}
        title="Hapus galeri?"
        danger
      >
        <p>
          Galeri <strong className="text-(--dash-ink)">{gallery.judul}</strong> beserta seluruh fotonya akan
          dihapus permanen. Ketik <strong className="text-(--dash-ink)">HAPUS</strong> untuk melanjutkan.
        </p>
        <input
          value={confirmText}
          onChange={(event) => setConfirmText(event.target.value)}
          aria-label="Ketik HAPUS untuk mengonfirmasi"
          className={`${inputClass} mt-4`}
        />
        <div className="mt-4 flex justify-end gap-3">
          <button
            type="button"
            disabled={pending}
            onClick={() => setDeleteOpen(false)}
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={pending || confirmText !== "HAPUS"}
            onClick={() =>
              run(
                () => deleteGallery(withData({ id: gallery.id })),
                "Galeri dihapus",
                () => {
                  setDeleteOpen(false);
                  router.push("/dashboard/manage/portofolio");
                },
              )
            }
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger) px-5 text-[14px] font-medium text-white disabled:opacity-40"
          >
            {pending ? "Menghapus..." : "Hapus galeri"}
          </button>
        </div>
      </Modal>
    </div>
  );
}

function ChecklistRow({ ok, label, detail }: { ok: boolean; label: string; detail: string }) {
  return (
    <li className="flex items-start gap-2.5 text-[13px]">
      <span
        aria-hidden="true"
        className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${
          ok ? "bg-(--dash-success-bg) text-(--dash-success-text)" : "bg-(--dash-danger-bg) text-(--dash-danger-text)"
        }`}
      >
        {ok ? <IconCheck size={12} /> : <IconClose size={12} />}
      </span>
      <span className="min-w-0">
        <span className="block font-medium text-(--dash-ink)">{label}</span>
        <span className="text-[12px] text-(--dash-text-secondary)">{detail}</span>
      </span>
    </li>
  );
}
