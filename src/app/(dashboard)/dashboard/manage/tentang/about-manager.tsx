"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveAboutContent } from "@/lib/dashboard/actions";
import { Card } from "@/components/dashboard/ui";
import { toast } from "@/components/dashboard/overlay";
import type { AboutContent } from "@/lib/content";
import {
  AddButton,
  Field,
  RowActions,
  SaveBar,
  errorText,
  inputClass,
  moveItem,
  textareaClass,
} from "@/components/dashboard/content-ui";

const ICONS = [
  { value: "authentic", label: "Autentik" },
  { value: "personal", label: "Personal" },
  { value: "detail", label: "Detail" },
  { value: "professional", label: "Profesional" },
  { value: "warm", label: "Hangat" },
  { value: "consistent", label: "Konsisten" },
] as const;

export function AboutManager({ initial, canEdit }: { initial: AboutContent; canEdit: boolean }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [pending, start] = useTransition();

  function patch(update: (draft: AboutContent) => AboutContent) {
    setData((current) => update(structuredClone(current)));
  }

  function save() {
    start(async () => {
      const formData = new FormData();
      formData.set("payload", JSON.stringify(data));
      try {
        await saveAboutContent(formData);
        toast("success", "Halaman tentang kami disimpan");
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menyimpan halaman"));
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <Card title="Hero" subtitle="Pembuka halaman Tentang Kami.">
        <Field label="Eyebrow">
          <input
            className={inputClass}
            value={data.hero.eyebrow}
            onChange={(event) => patch((draft) => ({ ...draft, hero: { ...draft.hero, eyebrow: event.target.value } }))}
          />
        </Field>
        <Field label="Judul" className="mt-3">
          <input
            className={inputClass}
            value={data.hero.title}
            onChange={(event) => patch((draft) => ({ ...draft, hero: { ...draft.hero, title: event.target.value } }))}
          />
        </Field>
        <Field label="Deskripsi" className="mt-3">
          <textarea
            className={textareaClass}
            value={data.hero.description}
            onChange={(event) => patch((draft) => ({ ...draft, hero: { ...draft.hero, description: event.target.value } }))}
          />
        </Field>
      </Card>

      <Card title="Visi & Misi" subtitle="Ditampilkan sebagai dua kartu.">
        <Field label="Visi">
          <textarea
            className={textareaClass}
            value={data.visi}
            onChange={(event) => patch((draft) => ({ ...draft, visi: event.target.value }))}
          />
        </Field>
        <div className="mt-4 flex items-center justify-between gap-3">
          <p className="text-[13px] font-medium text-(--dash-text-secondary)">Misi</p>
          <AddButton
            label="Tambah misi"
            disabled={!canEdit || data.misi.length >= 12}
            onClick={() => patch((draft) => ({ ...draft, misi: [...draft.misi, ""] }))}
          />
        </div>
        <ul className="mt-3 flex flex-col gap-2">
          {data.misi.map((item, index) => (
            <li key={index} className="flex items-start gap-2">
              <textarea
                className={textareaClass}
                value={item}
                onChange={(event) =>
                  patch((draft) => {
                    draft.misi[index] = event.target.value;
                    return draft;
                  })
                }
              />
              <RowActions
                label={`misi ${index + 1}`}
                disabled={!canEdit}
                onUp={index > 0 ? () => patch((draft) => ({ ...draft, misi: moveItem(draft.misi, index, -1) })) : undefined}
                onDown={index < data.misi.length - 1 ? () => patch((draft) => ({ ...draft, misi: moveItem(draft.misi, index, 1) })) : undefined}
                onDelete={data.misi.length > 1 ? () => patch((draft) => ({ ...draft, misi: draft.misi.filter((_, i) => i !== index) })) : undefined}
              />
            </li>
          ))}
        </ul>
      </Card>

      <Card
        title="Nilai"
        subtitle="Kartu nilai yang ditampilkan di halaman publik."
        action={
          <AddButton
            label="Tambah nilai"
            disabled={!canEdit || data.nilai.length >= 12}
            onClick={() => patch((draft) => ({ ...draft, nilai: [...draft.nilai, { icon: "authentic", nama: "", teks: "" }] }))}
          />
        }
      >
        <ul className="flex flex-col gap-3">
          {data.nilai.map((nilai, index) => (
            <li key={index} className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-semibold text-(--dash-ink)">Nilai {index + 1}</p>
                <RowActions
                  label={`nilai ${index + 1}`}
                  disabled={!canEdit}
                  onUp={index > 0 ? () => patch((draft) => ({ ...draft, nilai: moveItem(draft.nilai, index, -1) })) : undefined}
                  onDown={index < data.nilai.length - 1 ? () => patch((draft) => ({ ...draft, nilai: moveItem(draft.nilai, index, 1) })) : undefined}
                  onDelete={data.nilai.length > 1 ? () => patch((draft) => ({ ...draft, nilai: draft.nilai.filter((_, i) => i !== index) })) : undefined}
                />
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-[180px_1fr]">
                <Field label="Ikon">
                  <select
                    className={inputClass}
                    value={nilai.icon}
                    onChange={(event) =>
                      patch((draft) => {
                        draft.nilai[index].icon = event.target.value as typeof nilai.icon;
                        return draft;
                      })
                    }
                  >
                    {ICONS.map((icon) => (
                      <option key={icon.value} value={icon.value}>
                        {icon.label}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Nama">
                  <input
                    className={inputClass}
                    value={nilai.nama}
                    onChange={(event) =>
                      patch((draft) => {
                        draft.nilai[index].nama = event.target.value;
                        return draft;
                      })
                    }
                  />
                </Field>
              </div>
              <Field label="Deskripsi" className="mt-3">
                <textarea
                  className={textareaClass}
                  value={nilai.teks}
                  onChange={(event) =>
                    patch((draft) => {
                      draft.nilai[index].teks = event.target.value;
                      return draft;
                    })
                  }
                />
              </Field>
            </li>
          ))}
        </ul>
      </Card>

      <Card title="Blok lokasi" subtitle="Ajakan mampir ke studio di bagian bawah halaman.">
        <Field label="Eyebrow">
          <input
            className={inputClass}
            value={data.lokasi.eyebrow}
            onChange={(event) => patch((draft) => ({ ...draft, lokasi: { ...draft.lokasi, eyebrow: event.target.value } }))}
          />
        </Field>
        <Field label="Judul" className="mt-3">
          <input
            className={inputClass}
            value={data.lokasi.title}
            onChange={(event) => patch((draft) => ({ ...draft, lokasi: { ...draft.lokasi, title: event.target.value } }))}
          />
        </Field>
        <Field label="Deskripsi" className="mt-3">
          <textarea
            className={textareaClass}
            value={data.lokasi.description}
            onChange={(event) => patch((draft) => ({ ...draft, lokasi: { ...draft.lokasi, description: event.target.value } }))}
          />
        </Field>
      </Card>

      <SaveBar pending={pending} canEdit={canEdit} onSave={save} />
    </div>
  );
}
