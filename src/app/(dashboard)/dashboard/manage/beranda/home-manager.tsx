"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveHomeContent } from "@/lib/dashboard/actions";
import { Badge, Card } from "@/components/dashboard/ui";
import { toast } from "@/components/dashboard/overlay";
import type { HomeContent } from "@/lib/content";
import {
  AddButton,
  Field,
  ImageField,
  RowActions,
  SaveBar,
  errorText,
  inputClass,
  moveItem,
  textareaClass,
} from "@/components/dashboard/content-ui";

const ICONS = [
  { value: "award", label: "Penghargaan" },
  { value: "heart", label: "Hati" },
  { value: "print", label: "Cetak" },
  { value: "users", label: "Orang" },
] as const;

export function HomeManager({ initial, canEdit }: { initial: HomeContent; canEdit: boolean }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [pending, start] = useTransition();

  function patch(update: (draft: HomeContent) => HomeContent) {
    setData((current) => update(structuredClone(current)));
  }

  function save() {
    start(async () => {
      const formData = new FormData();
      formData.set("payload", JSON.stringify(data));
      try {
        await saveHomeContent(formData);
        toast("success", "Halaman beranda disimpan");
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menyimpan beranda"));
      }
    });
  }

  const hero = data.hero;

  return (
    <div className="flex flex-col gap-5">
      <Card title="Hero" subtitle="Bagian pertama yang dilihat pengunjung di beranda.">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Eyebrow">
            <input
              className={inputClass}
              value={hero.eyebrow}
              onChange={(event) => patch((draft) => ({ ...draft, hero: { ...draft.hero, eyebrow: event.target.value } }))}
            />
          </Field>
          <Field label="Teks script">
            <input
              className={inputClass}
              value={hero.script}
              onChange={(event) => patch((draft) => ({ ...draft, hero: { ...draft.hero, script: event.target.value } }))}
            />
          </Field>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          <span className="text-[13px] font-medium text-(--dash-text-secondary)">Baris judul</span>
          {hero.title.map((line, index) => (
            <div key={index} className="flex items-center gap-2">
              <input
                className={inputClass}
                value={line}
                onChange={(event) =>
                  patch((draft) => {
                    draft.hero.title[index] = event.target.value;
                    return draft;
                  })
                }
              />
              <RowActions
                label={`baris ${index + 1}`}
                disabled={hero.title.length <= 1}
                onUp={index > 0 ? () => patch((draft) => ({ ...draft, hero: { ...draft.hero, title: moveItem(draft.hero.title, index, -1) } })) : undefined}
                onDown={index < hero.title.length - 1 ? () => patch((draft) => ({ ...draft, hero: { ...draft.hero, title: moveItem(draft.hero.title, index, 1) } })) : undefined}
                onDelete={hero.title.length > 1 ? () => patch((draft) => ({ ...draft, hero: { ...draft.hero, title: draft.hero.title.filter((_, i) => i !== index) } })) : undefined}
              />
            </div>
          ))}
          {hero.title.length < 3 ? (
            <AddButton label="Tambah baris" onClick={() => patch((draft) => ({ ...draft, hero: { ...draft.hero, title: [...draft.hero.title, ""] } }))} disabled={!canEdit} />
          ) : null}
        </div>

        <div className="mt-4">
          <Field label="Deskripsi">
            <textarea
              className={textareaClass}
              value={hero.description}
              onChange={(event) => patch((draft) => ({ ...draft, hero: { ...draft.hero, description: event.target.value } }))}
            />
          </Field>
        </div>

        <div className="mt-4">
          <ImageField
            value={hero.image.src}
            alt={hero.image.alt}
            onChange={(src) => patch((draft) => ({ ...draft, hero: { ...draft.hero, image: { ...draft.hero.image, src } } }))}
            label="Foto hero"
          />
          <Field label="Alt foto" className="mt-3">
            <input
              className={inputClass}
              value={hero.image.alt}
              onChange={(event) => patch((draft) => ({ ...draft, hero: { ...draft.hero, image: { ...draft.hero.image, alt: event.target.value } } }))}
            />
          </Field>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
            <p className="text-[13px] font-semibold text-(--dash-ink)">Tombol utama</p>
            <Field label="Label">
              <input
                className={inputClass}
                value={hero.primaryCta.label}
                onChange={(event) => patch((draft) => ({ ...draft, hero: { ...draft.hero, primaryCta: { ...draft.hero.primaryCta, label: event.target.value } } }))}
              />
            </Field>
            <Field label="Tautan" className="mt-2">
              <input
                className={inputClass}
                value={hero.primaryCta.href}
                onChange={(event) => patch((draft) => ({ ...draft, hero: { ...draft.hero, primaryCta: { ...draft.hero.primaryCta, href: event.target.value } } }))}
              />
            </Field>
          </div>
          <div className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
            <p className="text-[13px] font-semibold text-(--dash-ink)">Tombol kedua</p>
            <Field label="Label">
              <input
                className={inputClass}
                value={hero.secondaryCta.label}
                onChange={(event) => patch((draft) => ({ ...draft, hero: { ...draft.hero, secondaryCta: { ...draft.hero.secondaryCta, label: event.target.value } } }))}
              />
            </Field>
            <Field label="Tautan" className="mt-2">
              <input
                className={inputClass}
                value={hero.secondaryCta.href}
                onChange={(event) => patch((draft) => ({ ...draft, hero: { ...draft.hero, secondaryCta: { ...draft.hero.secondaryCta, href: event.target.value } } }))}
              />
            </Field>
          </div>
        </div>
      </Card>

      <Card
        title="Showreel"
        subtitle="Tautan video di hero. Kosongkan URL untuk menyembunyikan tombol."
      >
        <div className="grid gap-4 md:grid-cols-3">
          <Field label="URL video" hint="YouTube atau Vimeo (https)." className="md:col-span-2">
            <input
              className={inputClass}
              value={hero.showreel.url}
              placeholder="https://youtu.be/..."
              onChange={(event) =>
                patch((draft) => ({
                  ...draft,
                  hero: { ...draft.hero, showreel: { ...draft.hero.showreel, url: event.target.value } },
                }))
              }
            />
          </Field>
          <Field label="Label">
            <input
              className={inputClass}
              value={hero.showreel.label}
              onChange={(event) =>
                patch((draft) => ({
                  ...draft,
                  hero: { ...draft.hero, showreel: { ...draft.hero.showreel, label: event.target.value } },
                }))
              }
            />
          </Field>
        </div>
        <Field label="Durasi video" hint="Format m:ss, misal 1:30. Opsional." className="mt-3 max-w-[200px]">
          <input
            className={inputClass}
            value={hero.showreel.duration}
            placeholder="1:30"
            onChange={(event) =>
              patch((draft) => ({
                ...draft,
                hero: { ...draft.hero, showreel: { ...draft.hero.showreel, duration: event.target.value } },
              }))
            }
          />
        </Field>
      </Card>

      <Card
        title="Keunggulan"
        subtitle="Ditampilkan sebagai strip di bawah hero."
        action={<Badge tone="neutral">{data.valueProps.length} item</Badge>}
      >
        <ul className="flex flex-col gap-3">
          {data.valueProps.map((item, index) => (
            <li key={index} className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
              <div className="flex items-start justify-between gap-3">
                <p className="text-[13px] font-semibold text-(--dash-ink)">Item {index + 1}</p>
                <RowActions
                  label={`keunggulan ${index + 1}`}
                  disabled={!canEdit}
                  onUp={index > 0 ? () => patch((draft) => ({ ...draft, valueProps: moveItem(draft.valueProps, index, -1) })) : undefined}
                  onDown={index < data.valueProps.length - 1 ? () => patch((draft) => ({ ...draft, valueProps: moveItem(draft.valueProps, index, 1) })) : undefined}
                  onDelete={data.valueProps.length > 1 ? () => patch((draft) => ({ ...draft, valueProps: draft.valueProps.filter((_, i) => i !== index) })) : undefined}
                />
              </div>
              <div className="mt-3 grid gap-3 md:grid-cols-[180px_1fr]">
                <Field label="Ikon">
                  <select
                    className={inputClass}
                    value={item.icon}
                    onChange={(event) =>
                      patch((draft) => {
                        draft.valueProps[index].icon = event.target.value as typeof item.icon;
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
                <Field label="Judul">
                  <input
                    className={inputClass}
                    value={item.title}
                    onChange={(event) =>
                      patch((draft) => {
                        draft.valueProps[index].title = event.target.value;
                        return draft;
                      })
                    }
                  />
                </Field>
              </div>
              <Field label="Deskripsi" className="mt-3">
                <textarea
                  className={textareaClass}
                  value={item.text}
                  onChange={(event) =>
                    patch((draft) => {
                      draft.valueProps[index].text = event.target.value;
                      return draft;
                    })
                  }
                />
              </Field>
            </li>
          ))}
        </ul>
        {data.valueProps.length < 6 ? (
          <div className="mt-4">
            <AddButton
              label="Tambah keunggulan"
              disabled={!canEdit}
              onClick={() =>
                patch((draft) => ({
                  ...draft,
                  valueProps: [...draft.valueProps, { icon: "award", title: "", text: "" }],
                }))
              }
            />
          </div>
        ) : null}
      </Card>

      <Card title="CTA akhir" subtitle="Ajakan di bagian bawah beranda.">
        <Field label="Judul">
          <input
            className={inputClass}
            value={data.finalCta.title}
            onChange={(event) => patch((draft) => ({ ...draft, finalCta: { ...draft.finalCta, title: event.target.value } }))}
          />
        </Field>
        <Field label="Deskripsi" className="mt-3">
          <textarea
            className={textareaClass}
            value={data.finalCta.description}
            onChange={(event) => patch((draft) => ({ ...draft, finalCta: { ...draft.finalCta, description: event.target.value } }))}
          />
        </Field>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          <Field label="Label tombol">
            <input
              className={inputClass}
              value={data.finalCta.cta.label}
              onChange={(event) => patch((draft) => ({ ...draft, finalCta: { ...draft.finalCta, cta: { ...draft.finalCta.cta, label: event.target.value } } }))}
            />
          </Field>
          <Field label="Tautan tombol">
            <input
              className={inputClass}
              value={data.finalCta.cta.href}
              onChange={(event) => patch((draft) => ({ ...draft, finalCta: { ...draft.finalCta, cta: { ...draft.finalCta.cta, href: event.target.value } } }))}
            />
          </Field>
        </div>
      </Card>

      <SaveBar pending={pending} canEdit={canEdit} onSave={save} />
    </div>
  );
}
