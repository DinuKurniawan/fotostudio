"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { createGallery } from "@/lib/dashboard/actions";
import { IconPlus } from "@/components/dashboard/icons";
import { Modal } from "@/components/dashboard/overlay";

const inputClass =
  "h-11 w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)";

const labelClass = "text-[13px] font-medium text-(--dash-text-secondary)";

type State = { error: string | null };

export function NewGalleryButton({
  categories,
  canEdit,
  autoOpen = false,
}: {
  categories: { slug: string; name: string }[];
  canEdit: boolean;
  autoOpen?: boolean;
}) {
  const [open, setOpen] = useState(autoOpen && canEdit);
  const router = useRouter();
  const [state, action, pending] = useActionState<State, FormData>(async (_previous, formData) => {
    try {
      const id = await createGallery(formData);
      router.push(`/dashboard/manage/portofolio/${id}`);
      return { error: null };
    } catch (cause) {
      return { error: cause instanceof Error ? cause.message : "Gagal membuat galeri" };
    }
  }, { error: null });

  if (!canEdit) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface)"
      >
        <IconPlus size={16} />
        Galeri baru
      </button>

      <Modal
        open={open}
        onClose={() => {
          if (!pending) setOpen(false);
        }}
        title="Galeri baru"
      >
        <form action={action} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Judul galeri</span>
            <input
              name="judul"
              required
              minLength={3}
              maxLength={90}
              placeholder="Mis. Pernikahan di Cahaya Senja"
              className={inputClass}
            />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Kategori</span>
            <select name="kategori" required defaultValue="" className={inputClass}>
              <option value="" disabled>
                Pilih kategori
              </option>
              {categories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name}
                </option>
              ))}
            </select>
            <span className="text-[12px] text-(--dash-text-tertiary)">
              Slug dibuat otomatis dari judul dan bisa diubah di editor.
            </span>
          </label>
          {state.error ? (
            <p role="alert" className="rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)">
              {state.error}
            </p>
          ) : null}
          <div className="mt-2 flex justify-end gap-3">
            <button
              type="button"
              disabled={pending}
              onClick={() => setOpen(false)}
              className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) disabled:opacity-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={pending}
              className="h-11 rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) disabled:opacity-50"
            >
              {pending ? "Membuat..." : "Buat galeri"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
