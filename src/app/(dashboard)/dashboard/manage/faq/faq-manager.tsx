"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveFaqContent, saveLegalDoc } from "@/lib/dashboard/actions";
import { Badge, Card } from "@/components/dashboard/ui";
import { toast } from "@/components/dashboard/overlay";
import type { EditableLegalDoc, FaqContent } from "@/lib/content";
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

const uid = () => crypto.randomUUID();

/** New rows are appended below a long list; bring the fresh field into view so
 *  the click visibly does something. */
function reveal(id: string, selector = "input, textarea") {
  requestAnimationFrame(() => {
    const row = document.getElementById(id);
    if (!row) return;
    row.scrollIntoView({ block: "center" });
    row.querySelector<HTMLElement>(selector)?.focus({ preventScroll: true });
  });
}

export function FaqManager({
  faq,
  terms,
  privacy,
  canEdit,
}: {
  faq: FaqContent;
  terms: EditableLegalDoc;
  privacy: EditableLegalDoc;
  canEdit: boolean;
}) {
  const router = useRouter();
  const [data, setData] = useState(faq);
  const [faqPending, startFaq] = useTransition();

  function patchFaq(update: (draft: FaqContent) => FaqContent) {
    setData((current) => update(structuredClone(current)));
  }

  function saveFaq() {
    startFaq(async () => {
      const formData = new FormData();
      formData.set("payload", JSON.stringify(data));
      try {
        await saveFaqContent(formData);
        toast("success", "FAQ disimpan");
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menyimpan FAQ"));
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <Card
        title="Pertanyaan"
        subtitle="Kelompok dan pertanyaan yang tampil di halaman FAQ serta halaman Kontak."
        action={
          <AddButton
            label="Tambah kelompok"
            disabled={!canEdit || data.length >= 20}
            onClick={() => {
              const id = uid();
              patchFaq((draft) => [...draft, { id, nama: "Kelompok baru", items: [] }]);
              reveal(`faq-group-${id}`);
            }}
          />
        }
      >
        <ul className="flex flex-col gap-4">
          {data.map((group, groupIndex) => (
            <li
              key={group.id}
              id={`faq-group-${group.id}`}
              className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4"
            >
              <div className="flex items-start gap-2">
                <input
                  className={inputClass}
                  value={group.nama}
                  aria-label={`Nama kelompok ${groupIndex + 1}`}
                  onChange={(event) =>
                    patchFaq((draft) => {
                      draft[groupIndex].nama = event.target.value;
                      return draft;
                    })
                  }
                />
                <RowActions
                  label={`kelompok ${group.nama}`}
                  disabled={!canEdit}
                  onUp={groupIndex > 0 ? () => patchFaq((draft) => moveItem(draft, groupIndex, -1)) : undefined}
                  onDown={groupIndex < data.length - 1 ? () => patchFaq((draft) => moveItem(draft, groupIndex, 1)) : undefined}
                  onDelete={() => patchFaq((draft) => draft.filter((_, i) => i !== groupIndex))}
                />
              </div>

              <ul className="mt-3 flex flex-col gap-3">
                {group.items.map((item, itemIndex) => (
                  <li key={item.id} id={`faq-item-${item.id}`} className="rounded-(--dash-radius-sm) bg-(--dash-surface-muted) p-3">
                    <div className="flex items-start gap-2">
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <input
                          className={inputClass}
                          value={item.tanya}
                          placeholder="Pertanyaan"
                          aria-label={`Pertanyaan ${itemIndex + 1}`}
                          onChange={(event) =>
                            patchFaq((draft) => {
                              draft[groupIndex].items[itemIndex].tanya = event.target.value;
                              return draft;
                            })
                          }
                        />
                        <textarea
                          className={textareaClass}
                          value={item.jawab}
                          placeholder="Jawaban"
                          aria-label={`Jawaban ${itemIndex + 1}`}
                          onChange={(event) =>
                            patchFaq((draft) => {
                              draft[groupIndex].items[itemIndex].jawab = event.target.value;
                              return draft;
                            })
                          }
                        />
                        <label className="flex items-center gap-2 text-[13px] text-(--dash-text-secondary)">
                          <input
                            type="checkbox"
                            checked={item.tampil}
                            disabled={!canEdit}
                            onChange={(event) =>
                              patchFaq((draft) => {
                                draft[groupIndex].items[itemIndex].tampil = event.target.checked;
                                return draft;
                              })
                            }
                          />
                          Tampilkan di situs publik
                        </label>
                      </div>
                      <RowActions
                        label={`pertanyaan ${itemIndex + 1}`}
                        disabled={!canEdit}
                        onUp={itemIndex > 0 ? () => patchFaq((draft) => {
                          draft[groupIndex].items = moveItem(draft[groupIndex].items, itemIndex, -1);
                          return draft;
                        }) : undefined}
                        onDown={itemIndex < group.items.length - 1 ? () => patchFaq((draft) => {
                          draft[groupIndex].items = moveItem(draft[groupIndex].items, itemIndex, 1);
                          return draft;
                        }) : undefined}
                        onDelete={() => patchFaq((draft) => {
                          draft[groupIndex].items = draft[groupIndex].items.filter((_, i) => i !== itemIndex);
                          return draft;
                        })}
                      />
                    </div>
                  </li>
                ))}
              </ul>

              <div className="mt-3">
                <AddButton
                  label="Tambah pertanyaan"
                  disabled={!canEdit || group.items.length >= 80}
                  onClick={() => {
                    const id = uid();
                    patchFaq((draft) => {
                      draft[groupIndex].items.push({ id, tanya: "", jawab: "", tampil: true });
                      return draft;
                    });
                    reveal(`faq-item-${id}`, 'input[placeholder="Pertanyaan"]');
                  }}
                />
              </div>
            </li>
          ))}
        </ul>
        {data.length === 0 ? <p className="text-[13px] text-(--dash-text-secondary)">Belum ada kelompok FAQ.</p> : null}
      </Card>

      <SaveBar pending={faqPending} canEdit={canEdit} onSave={saveFaq} />

      <LegalManager initial={terms} canEdit={canEdit} />
      <LegalManager initial={privacy} canEdit={canEdit} />
    </div>
  );
}

function LegalManager({ initial, canEdit }: { initial: EditableLegalDoc; canEdit: boolean }) {
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [pending, start] = useTransition();

  function patch(update: (draft: EditableLegalDoc) => EditableLegalDoc) {
    setData((current) => update(structuredClone(current)));
  }

  function save() {
    start(async () => {
      const formData = new FormData();
      formData.set("payload", JSON.stringify(data));
      try {
        await saveLegalDoc(formData);
        toast("success", `${data.judul} disimpan`);
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menyimpan dokumen"));
      }
    });
  }

  return (
    <Card
      title={data.judul}
      subtitle={`Dokumen hukum /${data.slug}. Tanggal "diperbarui" diisi otomatis saat disimpan.`}
      action={<Badge tone="neutral">{data.sections.length} bagian</Badge>}
    >
      <div className="grid gap-3 md:grid-cols-2">
        <Field label="Judul">
          <input className={inputClass} value={data.judul} onChange={(event) => patch((draft) => ({ ...draft, judul: event.target.value }))} />
        </Field>
        <Field label="Ringkasan">
          <input className={inputClass} value={data.ringkas} onChange={(event) => patch((draft) => ({ ...draft, ringkas: event.target.value }))} />
        </Field>
      </div>

      <ul className="mt-4 flex flex-col gap-3">
        {data.sections.map((section, index) => (
          <li key={section.id} id={`legal-${data.slug}-${section.id}`} className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
            <div className="flex items-start gap-2">
              <input
                className={inputClass}
                value={section.judul}
                aria-label={`Judul bagian ${index + 1}`}
                onChange={(event) =>
                  patch((draft) => {
                    draft.sections[index].judul = event.target.value;
                    return draft;
                  })
                }
              />
              <RowActions
                label={`bagian ${index + 1}`}
                disabled={!canEdit}
                onUp={index > 0 ? () => patch((draft) => ({ ...draft, sections: moveItem(draft.sections, index, -1) })) : undefined}
                onDown={index < data.sections.length - 1 ? () => patch((draft) => ({ ...draft, sections: moveItem(draft.sections, index, 1) })) : undefined}
                onDelete={() => patch((draft) => ({ ...draft, sections: draft.sections.filter((_, i) => i !== index) }))}
              />
            </div>
            <Field label="Paragraf (satu per baris kosong)" className="mt-3">
              <textarea
                className={textareaClass}
                value={section.paragraf.join("\n\n")}
                onChange={(event) =>
                  patch((draft) => {
                    draft.sections[index].paragraf = event.target.value.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
                    return draft;
                  })
                }
              />
            </Field>
            <Field label="Poin (satu per baris, opsional)" className="mt-3">
              <textarea
                className={textareaClass}
                value={(section.poin ?? []).join("\n")}
                onChange={(event) =>
                  patch((draft) => {
                    const poin = event.target.value.split("\n").map((part) => part.trim()).filter(Boolean);
                    if (poin.length > 0) draft.sections[index].poin = poin;
                    else delete draft.sections[index].poin;
                    return draft;
                  })
                }
              />
            </Field>
          </li>
        ))}
      </ul>

      <div className="mt-3">
        <AddButton
          label="Tambah bagian"
          disabled={!canEdit}
          onClick={() => {
            const id = uid();
            patch((draft) => ({
              ...draft,
              sections: [...draft.sections, { id, judul: "Bagian baru", paragraf: [""] }],
            }));
            reveal(`legal-${data.slug}-${id}`);
          }}
        />
      </div>

      <div className="mt-4">
        <SaveBar pending={pending} canEdit={canEdit} label={`Simpan ${data.judul}`} onSave={save} />
      </div>
    </Card>
  );
}
