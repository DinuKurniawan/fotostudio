"use client";

import { useState, useTransition } from "react";
import { createCategory, moveCategory, updateCategory } from "@/lib/dashboard/actions";
import { Badge, Card } from "@/components/dashboard/ui";
import { Modal, toast } from "@/components/dashboard/overlay";
import { AddButton } from "@/components/dashboard/content-ui";
import { IconArrowDown, IconArrowUp } from "@/components/dashboard/icons";

export type CategoryRow = {
  slug: string;
  nama: string;
  tab: string;
  eyebrow: string;
  deskripsi: string;
  urutan: number;
  tampil: boolean;
};

const inputClass =
  "h-11 w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)";

const labelClass = "text-[13px] font-medium text-(--dash-text-secondary)";

export function CategoryManager({
  categories,
  counts,
  canEdit,
}: {
  categories: CategoryRow[];
  counts: Record<string, number>;
  canEdit: boolean;
}) {
  const [editing, setEditing] = useState<CategoryRow | null>(null);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [createPending, startCreate] = useTransition();

  function move(category: CategoryRow, arah: "naik" | "turun") {
    const formData = new FormData();
    formData.set("slug", category.slug);
    formData.set("arah", arah);
    start(async () => {
      try {
        await moveCategory(formData);
        toast("success", "Urutan tab diperbarui");
      } catch {
        toast("danger", "Gagal mengubah urutan. Coba lagi.");
      }
    });
  }

  function submit(formData: FormData) {
    setError(null);
    start(async () => {
      try {
        await updateCategory(formData);
        toast("success", "Perubahan kategori disimpan");
        setEditing(null);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Gagal menyimpan kategori");
      }
    });
  }

  function submitCreate(formData: FormData) {
    setCreateError(null);
    startCreate(async () => {
      try {
        await createCategory(formData);
        toast("success", "Kategori ditambahkan");
        setAdding(false);
      } catch (cause) {
        setCreateError(cause instanceof Error ? cause.message : "Gagal menambah kategori");
      }
    });
  }

  return (
    <Card
      title="Kategori tab"
      subtitle="Label, judul, dan deskripsi kategori di halaman portofolio."
      action={
        <AddButton
          label="Tambah kategori"
          disabled={!canEdit}
          onClick={() => {
            setCreateError(null);
            setAdding(true);
          }}
        />
      }
    >
      {!canEdit ? (
        <p className="mb-4 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-3 text-[13px] text-(--dash-text-secondary)">
          Kamu dapat melihat kategori ini. Perubahan hanya untuk Owner dan Editor.
        </p>
      ) : null}

      {categories.length === 0 ? (
        <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-6 text-[14px] text-(--dash-text-secondary)">
          Belum ada kategori tersimpan. Tambahkan kategori pertama lewat tombol di atas.
        </p>
      ) : (
        <ol className="divide-y divide-(--dash-border)">
          {categories.map((category, index) => (
            <li key={category.slug} className="flex flex-wrap items-start gap-3 py-4 first:pt-0 last:pb-0">
              <span className="tabular mt-0.5 w-6 shrink-0 text-[13px] text-(--dash-text-tertiary)">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <p className="text-[15px] font-medium text-(--dash-ink)">{category.tab}</p>
                  <span className="text-[13px] text-(--dash-text-secondary)">{category.nama}</span>
                  <Badge tone={category.tampil ? "success" : "neutral"}>
                    {category.tampil ? "Tampil" : "Disembunyikan"}
                  </Badge>
                </div>
                <p className="mt-1 line-clamp-2 text-[13px] leading-5 text-(--dash-text-secondary)">
                  {category.deskripsi}
                </p>
                <p className="mt-1 text-[12px] text-(--dash-text-tertiary)">
                  {counts[category.slug] ?? 0} galeri · /portofolio/{category.slug}
                </p>
              </div>
              {canEdit ? (
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    disabled={pending || index === 0}
                    onClick={() => move(category, "naik")}
                    aria-label={`Naikkan ${category.nama}`}
                    className="grid size-9 place-items-center rounded-full border border-(--dash-border) text-(--dash-text-secondary) hover:bg-(--dash-surface-muted) disabled:opacity-40"
                  >
                    <IconArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={pending || index === categories.length - 1}
                    onClick={() => move(category, "turun")}
                    aria-label={`Turunkan ${category.nama}`}
                    className="grid size-9 place-items-center rounded-full border border-(--dash-border) text-(--dash-text-secondary) hover:bg-(--dash-surface-muted) disabled:opacity-40"
                  >
                    <IconArrowDown size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setError(null);
                      setEditing(category);
                    }}
                    aria-label={`Ubah ${category.nama}`}
                    className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3.5 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
                  >
                    Ubah
                  </button>
                </div>
              ) : null}
            </li>
          ))}
        </ol>
      )}

      <p className="mt-4 text-[12px] leading-5 text-(--dash-text-tertiary)">
        Kategori yang tidak dicentang tidak muncul di tab, tetapi halamannya tetap dapat dibuka
        lewat URL. Slug tetap agar paket, booking, dan tautan lama tidak berubah.
      </p>

      <Modal
        open={editing !== null}
        onClose={() => {
          if (!pending) setEditing(null);
        }}
        title="Ubah kategori"
      >
        {editing ? (
          <form action={submit} className="flex flex-col gap-4">
            <input type="hidden" name="slug" value={editing.slug} />
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Label tab</span>
              <input
                name="tab"
                required
                maxLength={24}
                defaultValue={editing.tab}
                className={inputClass}
              />
              <span className="text-[12px] text-(--dash-text-tertiary)">Teks pendek di filter portofolio.</span>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Nama kategori</span>
              <input
                name="nama"
                required
                maxLength={60}
                defaultValue={editing.nama}
                className={inputClass}
              />
              <span className="text-[12px] text-(--dash-text-tertiary)">Judul di halaman kategori.</span>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Eyebrow</span>
              <input
                name="eyebrow"
                required
                maxLength={32}
                defaultValue={editing.eyebrow}
                className={inputClass}
              />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Deskripsi</span>
              <textarea
                name="deskripsi"
                required
                minLength={10}
                maxLength={400}
                rows={4}
                defaultValue={editing.deskripsi}
                className="min-h-28 w-full resize-y rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 py-2.5 text-[14px] leading-6 text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
              />
            </label>
            <label className="flex items-center gap-3 text-[14px] text-(--dash-ink)">
              <input
                type="checkbox"
                name="tampil"
                defaultChecked={editing.tampil}
                className="size-5 rounded-md accent-(--dash-ink)"
              />
              Tampilkan di tab portofolio
            </label>
            {error ? (
              <p role="alert" className="rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)">
                {error}
              </p>
            ) : null}
            <div className="mt-2 flex justify-end gap-3">
              <button
                type="button"
                disabled={pending}
                onClick={() => setEditing(null)}
                className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={pending}
                className="h-11 rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) disabled:opacity-50"
              >
                {pending ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        ) : null}
      </Modal>

      <Modal
        open={adding}
        onClose={() => {
          if (!createPending) setAdding(false);
        }}
        title="Tambah kategori"
      >
        <form action={submitCreate} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Nama kategori</span>
            <input
              name="nama"
              required
              minLength={2}
              maxLength={60}
              autoFocus
              placeholder="Mis. Maternity"
              className={inputClass}
            />
            <span className="text-[12px] text-(--dash-text-tertiary)">
              Slug URL dibuat otomatis dari nama, mis. /portofolio/maternity.
            </span>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Label tab</span>
            <input
              name="tab"
              required
              maxLength={24}
              placeholder="Mis. Maternity"
              className={inputClass}
            />
            <span className="text-[12px] text-(--dash-text-tertiary)">Teks pendek di filter portofolio.</span>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Eyebrow</span>
            <input
              name="eyebrow"
              required
              maxLength={32}
              placeholder="Mis. Maternity"
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Deskripsi</span>
            <textarea
              name="deskripsi"
              required
              minLength={10}
              maxLength={400}
              rows={4}
              placeholder="Deskripsi yang tampil di halaman kategori dan layanan."
              className="min-h-28 w-full resize-y rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 py-2.5 text-[14px] leading-6 text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
            />
          </label>
          <label className="flex items-center gap-3 text-[14px] text-(--dash-ink)">
            <input
              type="checkbox"
              name="tampil"
              defaultChecked
              className="size-5 rounded-md accent-(--dash-ink)"
            />
            Tampilkan di tab portofolio
          </label>
          {createError ? (
            <p role="alert" className="rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)">
              {createError}
            </p>
          ) : null}
          <div className="mt-2 flex justify-end gap-3">
            <button
              type="button"
              disabled={createPending}
              onClick={() => setAdding(false)}
              className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={createPending}
              className="h-11 rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) disabled:opacity-50"
            >
              {createPending ? "Menambahkan..." : "Tambah kategori"}
            </button>
          </div>
        </form>
      </Modal>
    </Card>
  );
}
