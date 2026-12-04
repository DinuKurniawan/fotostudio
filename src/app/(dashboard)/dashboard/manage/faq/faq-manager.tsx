"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { saveFaqContent, saveLegalDoc } from "@/lib/dashboard/actions";
import { Badge, Card } from "@/components/dashboard/ui";
import { Modal, toast } from "@/components/dashboard/overlay";
import { IconPlus } from "@/components/dashboard/icons";
import type { EditableLegalDoc, FaqContent } from "@/lib/content";
import {
  AddButton,
  Field,
  RowActions,
  SaveBar,
  errorText,
  inputClass,
  moveItem,
  primaryButton,
  secondaryButton,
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
  const [quick, setQuick] = useState<{
    groupId: string;
    tanya: string;
    jawab: string;
    tampil: boolean;
  } | null>(null);
  const [deletingGroup, setDeletingGroup] = useState<string | null>(null);

  const deleting = deletingGroup ? data.find((group) => group.id === deletingGroup) : undefined;

  const quickGroup = quick ? data.find((group) => group.id === quick.groupId) : undefined;
  const quickValid =
    quick !== null &&
    quick.tanya.trim() !== "" &&
    quick.jawab.trim() !== "" &&
    (quickGroup?.items.length ?? 80) < 80;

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

  function addQuickQuestion() {
    if (!quick || !quickValid) return;
    const id = uid();
    const { groupId, tanya, jawab, tampil } = quick;
    patchFaq((draft) => {
      draft.find((group) => group.id === groupId)?.items.push({ id, tanya: tanya.trim(), jawab: jawab.trim(), tampil });
      return draft;
    });
    setQuick(null);
    reveal(`faq-item-${id}`, 'input[placeholder="Pertanyaan"]');
  }

  function removeGroup() {
    if (!deletingGroup) return;
    patchFaq((draft) => draft.filter((group) => group.id !== deletingGroup));
    setDeletingGroup(null);
  }

  return (
    <div className="flex flex-col gap-5">
      <Card
        title="Pertanyaan"
        subtitle="Kelompok dan pertanyaan yang tampil di halaman FAQ serta Kontak. Persentase DP mengikuti Pengaturan Pembayaran."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <AddButton
              label="Tambah kelompok"
              disabled={!canEdit || data.length >= 20}
              onClick={() => {
                const id = uid();
                patchFaq((draft) => [...draft, { id, nama: "Kelompok baru", items: [] }]);
                reveal(`faq-group-${id}`);
              }}
            />
            <button
              type="button"
              className={`${primaryButton} inline-flex items-center gap-2`}
              disabled={!canEdit || data.length === 0}
              title={data.length === 0 ? "Buat kelompok terlebih dahulu" : undefined}
              onClick={() =>
                setQuick({ groupId: data[0]?.id ?? "", tanya: "", jawab: "", tampil: true })
              }
            >
              <IconPlus size={16} />
              Tambah pertanyaan
            </button>
          </div>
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
                  onDelete={() => setDeletingGroup(group.id)}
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
            </li>
          ))}
        </ul>
        {data.length === 0 ? <p className="text-[13px] text-(--dash-text-secondary)">Belum ada kelompok FAQ.</p> : null}
      </Card>

      <Modal
        open={quick !== null}
        onClose={() => setQuick(null)}
        title="Tambah pertanyaan"
        footer={
          <>
            <button type="button" className={secondaryButton} onClick={() => setQuick(null)}>
              Batal
            </button>
            <button type="submit" form="faq-quick-add" className={primaryButton} disabled={!quickValid}>
              Tambahkan
            </button>
          </>
        }
      >
        {quick ? (
          <form
            id="faq-quick-add"
            className="flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              addQuickQuestion();
            }}
          >
            <Field label="Kelompok" hint="Pilih kategori tempat pertanyaan ini akan disimpan.">
              <select
                className={inputClass}
                value={quick.groupId}
                onChange={(event) => setQuick({ ...quick, groupId: event.target.value })}
              >
                {data.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.nama}
                  </option>
                ))}
              </select>
            </Field>
            {quickGroup && quickGroup.items.length >= 80 ? (
              <p className="text-[13px] text-(--dash-danger-text)">
                Kelompok ini sudah mencapai 80 pertanyaan. Pilih kelompok lain.
              </p>
            ) : null}
            <Field label="Pertanyaan">
              <input
                className={inputClass}
                value={quick.tanya}
                maxLength={240}
                required
                autoFocus
                placeholder="Contoh: Berapa lama proses edit foto?"
                onChange={(event) => setQuick({ ...quick, tanya: event.target.value })}
              />
            </Field>
            <Field label="Jawaban">
              <textarea
                className={textareaClass}
                value={quick.jawab}
                maxLength={2000}
                required
                placeholder="Jawaban yang tampil di situs publik."
                onChange={(event) => setQuick({ ...quick, jawab: event.target.value })}
              />
            </Field>
            <label className="flex items-center gap-2 text-[13px] text-(--dash-text-secondary)">
              <input
                type="checkbox"
                checked={quick.tampil}
                onChange={(event) => setQuick({ ...quick, tampil: event.target.checked })}
              />
              Tampilkan di situs publik
            </label>
          </form>
        ) : null}
      </Modal>

      <Modal
        open={Boolean(deleting)}
        onClose={() => setDeletingGroup(null)}
        title="Hapus kelompok?"
        danger
        footer={
          <>
            <button type="button" className={secondaryButton} onClick={() => setDeletingGroup(null)}>
              Batal
            </button>
            <button
              type="button"
              className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger) px-5 text-[14px] font-medium text-white disabled:opacity-50"
              onClick={removeGroup}
            >
              Hapus kelompok
            </button>
          </>
        }
      >
        <p>
          Kelompok <strong className="text-(--dash-ink)">{deleting?.nama}</strong>{" "}
          {deleting && deleting.items.length > 0
            ? `beserta ${deleting.items.length} pertanyaan di dalamnya akan dihapus.`
            : "akan dihapus."}
        </p>
        <p className="mt-2">Perubahan baru tersimpan di situs publik setelah kamu menekan Simpan perubahan.</p>
      </Modal>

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
  const [quick, setQuick] = useState<{ judul: string; paragraf: string; poin: string } | null>(null);
  const quickValid = quick !== null && quick.judul.trim() !== "" && data.sections.length < 40;
  const formId = `legal-quick-${data.slug}`;

  function patch(update: (draft: EditableLegalDoc) => EditableLegalDoc) {
    setData((current) => update(structuredClone(current)));
  }

  function addSection() {
    if (!quick || !quickValid) return;
    const id = uid();
    const paragraf = quick.paragraf
      .split(/\n{2,}/)
      .map((part) => part.trim())
      .filter(Boolean);
    const poin = quick.poin
      .split("\n")
      .map((part) => part.trim())
      .filter(Boolean);
    patch((draft) => ({
      ...draft,
      sections: [
        ...draft.sections,
        { id, judul: quick.judul.trim(), paragraf, ...(poin.length > 0 ? { poin } : {}) },
      ],
    }));
    setQuick(null);
    reveal(`legal-${data.slug}-${id}`);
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
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="neutral">{data.sections.length} bagian</Badge>
          <AddButton
            label="Tambah bagian"
            disabled={!canEdit || data.sections.length >= 40}
            onClick={() => setQuick({ judul: "", paragraf: "", poin: "" })}
          />
        </div>
      }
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

      <Modal
        open={quick !== null}
        onClose={() => setQuick(null)}
        title={`Tambah bagian — ${data.judul}`}
        footer={
          <>
            <button type="button" className={secondaryButton} onClick={() => setQuick(null)}>
              Batal
            </button>
            <button type="submit" form={formId} className={primaryButton} disabled={!quickValid}>
              Tambahkan
            </button>
          </>
        }
      >
        {quick ? (
          <>
            <p className="mb-3 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 py-2 text-[13px] text-(--dash-text-secondary)">
              Bagian baru akan ditambahkan ke{" "}
              <strong className="font-medium text-(--dash-ink)">{data.judul}</strong>.
            </p>
            <form
              id={formId}
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault();
                addSection();
              }}
            >
              <Field label="Judul bagian">
                <input
                  className={inputClass}
                  value={quick.judul}
                  maxLength={160}
                  required
                  autoFocus
                  placeholder="Contoh: Pembayaran dan DP"
                  onChange={(event) => setQuick({ ...quick, judul: event.target.value })}
                />
              </Field>
              <Field label="Paragraf" hint="Pisahkan paragraf dengan satu baris kosong. Opsional.">
                <textarea
                  className={textareaClass}
                  value={quick.paragraf}
                  placeholder="Isi bagian dokumen."
                  onChange={(event) => setQuick({ ...quick, paragraf: event.target.value })}
                />
              </Field>
              <Field label="Poin" hint="Satu poin per baris. Opsional.">
                <textarea
                  className={`${textareaClass} min-h-20`}
                  value={quick.poin}
                  placeholder="Poin tambahan bila diperlukan."
                  onChange={(event) => setQuick({ ...quick, poin: event.target.value })}
                />
              </Field>
            </form>
          </>
        ) : null}
      </Modal>

      <div className="mt-4">
        <SaveBar pending={pending} canEdit={canEdit} label={`Simpan ${data.judul}`} onSave={save} />
      </div>
    </Card>
  );
}
