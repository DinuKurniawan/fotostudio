"use client";

import { useId, useState, useTransition } from "react";
import { createCategory } from "@/lib/dashboard/actions";
import {
  AddButton,
  Field,
  errorText,
  inputClass,
  primaryButton,
  secondaryButton,
  textareaClass,
} from "@/components/dashboard/content-ui";
import { Modal, toast } from "@/components/dashboard/overlay";

/** One shared "add category" flow so Portofolio and Layanan stay in sync. */
export function NewCategoryButton({ canEdit }: { canEdit: boolean }) {
  const formId = useId();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  if (!canEdit) return null;

  function submit(formData: FormData) {
    setError(null);
    start(async () => {
      try {
        await createCategory(formData);
        toast("success", "Kategori ditambahkan");
        setOpen(false);
      } catch (cause) {
        setError(errorText(cause, "Gagal menambah kategori"));
      }
    });
  }

  return (
    <>
      <AddButton
        label="Tambah kategori"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
      />
      <Modal
        open={open}
        onClose={() => {
          if (!pending) setOpen(false);
        }}
        title="Tambah kategori"
        footer={
          <>
            <button type="button" className={secondaryButton} disabled={pending} onClick={() => setOpen(false)}>
              Batal
            </button>
            <button type="submit" form={formId} className={primaryButton} disabled={pending}>
              {pending ? "Menambahkan..." : "Tambah kategori"}
            </button>
          </>
        }
      >
        <form id={formId} action={submit} className="flex flex-col gap-4">
          <Field
            label="Nama kategori"
            hint="Slug URL dibuat otomatis dari nama, mis. /portofolio/maternity."
          >
            <input
              name="nama"
              required
              minLength={2}
              maxLength={60}
              autoFocus
              placeholder="Mis. Maternity"
              className={inputClass}
            />
          </Field>
          <Field label="Label tab" hint="Teks pendek di filter portofolio.">
            <input
              name="tab"
              required
              maxLength={24}
              placeholder="Mis. Maternity"
              className={inputClass}
            />
          </Field>
          <Field label="Eyebrow">
            <input
              name="eyebrow"
              required
              maxLength={32}
              placeholder="Mis. Maternity"
              className={inputClass}
            />
          </Field>
          <Field label="Deskripsi">
            <textarea
              name="deskripsi"
              required
              minLength={10}
              maxLength={400}
              rows={4}
              placeholder="Deskripsi yang tampil di halaman kategori dan layanan."
              className={textareaClass}
            />
          </Field>
          <label className="flex items-center gap-3 text-[14px] text-(--dash-ink)">
            <input
              type="checkbox"
              name="tampil"
              defaultChecked
              className="size-5 rounded-md accent-(--dash-ink)"
            />
            Tampilkan di tab portofolio
          </label>
          {error ? (
            <p role="alert" className="rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)">
              {error}
            </p>
          ) : null}
        </form>
      </Modal>
    </>
  );
}
