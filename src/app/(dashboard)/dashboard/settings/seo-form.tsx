"use client";

import { Field, inputClass, textareaClass } from "@/components/dashboard/content-ui";
import { saveSeoSettingsAction } from "@/lib/dashboard/settings-actions";
import type { SeoSettings } from "@/lib/settings";
import { SettingsForm } from "./settings-form";

export function SeoForm({ initial }: { initial: SeoSettings }) {
  return (
    <SettingsForm action={saveSeoSettingsAction}>
      <Field
        label="Judul default"
        hint="Dipakai halaman yang tidak punya judul sendiri. Maksimal 70 karakter."
      >
        <input
          name="defaultTitle"
          required
          maxLength={70}
          defaultValue={initial.defaultTitle}
          className={inputClass}
        />
      </Field>
      <Field
        label="Deskripsi default"
        hint="Maksimal 160 karakter agar tidak terpotong di hasil pencarian."
      >
        <textarea
          name="defaultDescription"
          required
          maxLength={160}
          rows={3}
          defaultValue={initial.defaultDescription}
          className={textareaClass}
        />
      </Field>
      <Field
        label="Kata kunci"
        hint="Pisahkan dengan koma. Tidak dipakai mesin pencari modern, tetap disimpan untuk metadata."
      >
        <input
          name="keywords"
          maxLength={200}
          defaultValue={initial.keywords}
          placeholder="studio foto jakarta, foto pernikahan, foto wisuda"
          className={inputClass}
        />
      </Field>
      <Field
        label="Measurement ID GA4"
        hint="Kosongkan untuk menonaktifkan analytics. Format G-XXXXXXXXXX."
      >
        <input
          name="measurementId"
          maxLength={32}
          defaultValue={initial.measurementId}
          placeholder="G-ABCDE12345"
          spellCheck={false}
          className={inputClass}
        />
      </Field>
      <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-3 text-[12px] leading-5 text-(--dash-text-secondary)">
        Google Analytics dimuat di semua halaman publik saat ID diisi. Pastikan kebijakan
        privasi menyebut penggunaan analytics sebelum mengaktifkannya.
      </p>
    </SettingsForm>
  );
}
