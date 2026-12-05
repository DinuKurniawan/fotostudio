"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deleteBrand, moveBrand, saveBrand, saveTestimonial } from "@/lib/dashboard/actions";
import { Badge, Card, EmptyState } from "@/components/dashboard/ui";
import { toast } from "@/components/dashboard/overlay";
import { REVIEW_STATUS, formatDate } from "@/lib/dashboard/format";
import { IconStar } from "@/components/dashboard/icons";
import {
  AddButton,
  Field,
  ImageField,
  RowActions,
  SaveBar,
  errorText,
  inputClass,
  textareaClass,
} from "@/components/dashboard/content-ui";
import { ModerationButtons } from "./buttons";

export type TestimonialRow = {
  id: string;
  nama: string;
  sesi: string;
  kutipan: string;
  rating: number;
  status: string;
  tampilDiHome: boolean;
  createdAt: string;
};

export type BrandRow = {
  id: string;
  nama: string;
  sektor: string;
  logoUrl: string;
  studiKasus: string;
  hasil: string;
};

type Draft = Omit<TestimonialRow, "createdAt" | "status" | "tampilDiHome"> & {
  status: "PENDING" | "APPROVED" | "HIDDEN";
  tampilDiHome: boolean;
};

const emptyDraft = (): Draft => ({
  id: "",
  nama: "",
  sesi: "",
  kutipan: "",
  rating: 5,
  status: "APPROVED",
  tampilDiHome: false,
});

type ReviewFilter = "ALL" | keyof typeof REVIEW_STATUS;

export function TestimonialManager({
  testimonials,
  brands,
  canEdit,
  canModerate,
  initialStatus,
}: {
  testimonials: TestimonialRow[];
  brands: BrandRow[];
  canEdit: boolean;
  canModerate: boolean;
  initialStatus?: string;
}) {
  const router = useRouter();
  const [filter, setFilter] = useState<ReviewFilter>(() =>
    initialStatus && initialStatus in REVIEW_STATUS ? (initialStatus as ReviewFilter) : "ALL",
  );
  const [draft, setDraft] = useState<Draft | null>(null);
  const [brandDraft, setBrandDraft] = useState<BrandRow | null>(null);
  const [pending, start] = useTransition();
  const [brandPending, startBrand] = useTransition();

  function saveTestimonialDraft() {
    if (!draft) return;
    start(async () => {
      const formData = new FormData();
      formData.set("payload", JSON.stringify({ ...draft, id: draft.id || undefined }));
      try {
        await saveTestimonial(formData);
        toast("success", draft.id ? "Testimoni diperbarui" : "Testimoni ditambahkan");
        setDraft(null);
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menyimpan testimoni"));
      }
    });
  }

  function saveBrandDraft() {
    if (!brandDraft) return;
    startBrand(async () => {
      const formData = new FormData();
      formData.set("payload", JSON.stringify({ ...brandDraft, id: brandDraft.id || undefined }));
      try {
        await saveBrand(formData);
        toast("success", brandDraft.id ? "Brand diperbarui" : "Brand ditambahkan");
        setBrandDraft(null);
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menyimpan brand"));
      }
    });
  }

  function removeBrand(id: string) {
    startBrand(async () => {
      const formData = new FormData();
      formData.set("id", id);
      try {
        await deleteBrand(formData);
        toast("success", "Brand dihapus");
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menghapus brand"));
      }
    });
  }

  function reorderBrand(id: string, arah: "naik" | "turun") {
    startBrand(async () => {
      const formData = new FormData();
      formData.set("id", id);
      formData.set("arah", arah);
      try {
        await moveBrand(formData);
        router.refresh();
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal mengurutkan brand"));
      }
    });
  }

  function patchDraft(update: (value: Draft) => Draft) {
    setDraft((current) => (current ? update(structuredClone(current)) : current));
  }

  function patchBrand(update: (value: BrandRow) => BrandRow) {
    setBrandDraft((current) => (current ? update(structuredClone(current)) : current));
  }

  const grouped = Object.keys(REVIEW_STATUS) as (keyof typeof REVIEW_STATUS)[];
  const pendingCount = testimonials.filter((review) => review.status === "PENDING").length;
  const filters: ReviewFilter[] = ["ALL", ...grouped];
  const visible = filter === "ALL" ? testimonials : testimonials.filter((review) => review.status === filter);
  const countFor = (value: ReviewFilter) =>
    value === "ALL" ? testimonials.length : testimonials.filter((review) => review.status === value).length;

  return (
    <div className="flex flex-col gap-5">
      <Card
        title="Ulasan"
        subtitle={`${testimonials.length} ulasan · ${pendingCount} menunggu moderasi.`}
        action={
          <AddButton label="Tulis testimoni" disabled={!canEdit} onClick={() => setDraft(emptyDraft())} />
        }
      >
        {testimonials.length > 0 ? (
          <div role="group" aria-label="Filter status ulasan" className="mb-4 flex flex-wrap gap-2">
            {filters.map((value) => {
              const selected = filter === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setFilter(value)}
                  className={`inline-flex h-9 items-center rounded-(--dash-radius-pill) px-3.5 text-[13px] font-medium transition-colors ${
                    selected
                      ? "bg-(--dash-ink) text-(--dash-surface)"
                      : "bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
                  }`}
                >
                  {value === "ALL" ? "Semua" : REVIEW_STATUS[value].label}
                  <span className={`tabular ml-2 text-[11px] ${selected ? "text-(--dash-surface)" : "text-(--dash-text-secondary)"}`}>
                    {countFor(value)}
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}

        {testimonials.length === 0 ? (
          <EmptyState
            icon={<IconStar size={32} />}
            title="Belum ada ulasan"
            description="Ulasan dari halaman Testimoni situs akan muncul di sini, atau tulis testimoni manual."
          />
        ) : visible.length === 0 ? (
          <p className="rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-6 text-[13px] text-(--dash-text-secondary)">
            Tidak ada ulasan dengan status {filter === "ALL" ? "ini" : REVIEW_STATUS[filter].label.toLowerCase()}.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {visible.map((review) => {
              const status = REVIEW_STATUS[review.status as keyof typeof REVIEW_STATUS] ?? REVIEW_STATUS.PENDING;
              return (
                <li key={review.id} className="rounded-(--dash-radius-inner) border border-(--dash-border) p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[15px] font-medium text-(--dash-ink)">{review.nama}</p>
                      <p className="text-[12px] text-(--dash-text-secondary)">
                        {review.sesi} &middot; {formatDate(review.createdAt)} &middot; {review.rating} bintang
                      </p>
                    </div>
                    <Badge tone={status.tone}>{status.label}</Badge>
                  </div>
                  <p className="mt-3 text-[14px] leading-6 text-(--dash-ink)">&ldquo;{review.kutipan}&rdquo;</p>
                  <div className="mt-4 flex flex-wrap items-start gap-2">
                    {canModerate ? (
                      <ModerationButtons
                        id={review.id}
                        nama={review.nama}
                        status={review.status}
                        tampilDiHome={review.tampilDiHome}
                      />
                    ) : null}
                    {canEdit ? (
                      <button
                        type="button"
                        className="h-9 rounded-(--dash-radius-pill) border border-(--dash-border) px-3.5 text-[13px] font-medium text-(--dash-ink)"
                        onClick={() =>
                          setDraft({
                            id: review.id,
                            nama: review.nama,
                            sesi: review.sesi,
                            kutipan: review.kutipan,
                            rating: review.rating,
                            status: (review.status as Draft["status"]) ?? "PENDING",
                            tampilDiHome: review.tampilDiHome,
                          })
                        }
                      >
                        Edit
                      </button>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        <p className="mt-4 text-[12px] text-(--dash-text-tertiary)">
          Kelompok status: {grouped.map((status) => REVIEW_STATUS[status].label).join(", ")}.
        </p>
      </Card>

      {draft ? (
        <Card title={draft.id ? "Edit testimoni" : "Testimoni baru"} subtitle="Testimoni manual tidak lewat moderasi.">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Nama">
              <input className={inputClass} value={draft.nama} onChange={(event) => patchDraft((value) => ({ ...value, nama: event.target.value }))} />
            </Field>
            <Field label="Jenis sesi">
              <input className={inputClass} value={draft.sesi} onChange={(event) => patchDraft((value) => ({ ...value, sesi: event.target.value }))} />
            </Field>
          </div>
          <Field label="Kutipan" className="mt-3">
            <textarea className={textareaClass} value={draft.kutipan} onChange={(event) => patchDraft((value) => ({ ...value, kutipan: event.target.value }))} />
          </Field>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <Field label="Rating (1-5)">
              <input
                type="number"
                min={1}
                max={5}
                className={inputClass}
                value={draft.rating}
                onChange={(event) => patchDraft((value) => ({ ...value, rating: Number(event.target.value) || 1 }))}
              />
            </Field>
            <Field label="Status">
              <select
                className={inputClass}
                value={draft.status}
                onChange={(event) => patchDraft((value) => ({ ...value, status: event.target.value as Draft["status"] }))}
              >
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Tampil</option>
                <option value="HIDDEN">Disembunyikan</option>
              </select>
            </Field>
            <label className="flex items-end gap-2 pb-3 text-[13px] text-(--dash-text-secondary)">
              <input
                type="checkbox"
                checked={draft.tampilDiHome}
                onChange={(event) => patchDraft((value) => ({ ...value, tampilDiHome: event.target.checked }))}
              />
              Pin ke beranda
            </label>
          </div>
          <div className="mt-4 flex flex-col gap-3">
            <SaveBar pending={pending} canEdit={canEdit} label="Simpan testimoni" onSave={saveTestimonialDraft} />
            <button
              type="button"
              className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink)"
              disabled={pending}
              onClick={() => setDraft(null)}
            >
              Tutup editor
            </button>
          </div>
        </Card>
      ) : null}

      <Card
        title="Klien brand"
        subtitle="Logo dan studi kasus yang tampil di halaman Testimoni."
        action={
          <AddButton
            label="Tambah brand"
            disabled={!canEdit}
            onClick={() => setBrandDraft({ id: "", nama: "", sektor: "", logoUrl: "", studiKasus: "", hasil: "" })}
          />
        }
      >
        {brands.length === 0 ? (
          <p className="text-[13px] text-(--dash-text-secondary)">Belum ada brand.</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {brands.map((brand, index) => (
              <li key={brand.id} className="flex items-center gap-3 rounded-(--dash-radius-inner) border border-(--dash-border) p-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-medium text-(--dash-ink)">{brand.nama}</p>
                  <p className="truncate text-[12px] text-(--dash-text-secondary)">{brand.sektor || "Tanpa sektor"}</p>
                </div>
                <RowActions
                  label={brand.nama}
                  disabled={!canEdit || brandPending}
                  onUp={index > 0 ? () => reorderBrand(brand.id, "naik") : undefined}
                  onDown={index < brands.length - 1 ? () => reorderBrand(brand.id, "turun") : undefined}
                  onDelete={() => removeBrand(brand.id)}
                />
                {canEdit ? (
                  <button
                    type="button"
                    className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3.5 text-[13px] font-medium text-(--dash-ink)"
                    onClick={() => setBrandDraft(brand)}
                  >
                    Edit
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {brandDraft ? (
        <Card title={brandDraft.id ? "Edit brand" : "Brand baru"} subtitle="Logo wajib; unggah ke penyimpanan studio.">
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Nama brand">
              <input className={inputClass} value={brandDraft.nama} onChange={(event) => patchBrand((value) => ({ ...value, nama: event.target.value }))} />
            </Field>
            <Field label="Sektor">
              <input className={inputClass} value={brandDraft.sektor} onChange={(event) => patchBrand((value) => ({ ...value, sektor: event.target.value }))} />
            </Field>
          </div>
          <div className="mt-3">
            <ImageField
              value={brandDraft.logoUrl}
              alt={brandDraft.nama}
              onChange={(src) => patchBrand((value) => ({ ...value, logoUrl: src }))}
              label="Logo"
              hint="PNG transparan paling cocok. Maks 15 MB."
            />
          </div>
          <Field label="Studi kasus" className="mt-3">
            <textarea className={textareaClass} value={brandDraft.studiKasus} onChange={(event) => patchBrand((value) => ({ ...value, studiKasus: event.target.value }))} />
          </Field>
          <Field label="Hasil" className="mt-3">
            <input className={inputClass} value={brandDraft.hasil} onChange={(event) => patchBrand((value) => ({ ...value, hasil: event.target.value }))} />
          </Field>
          <div className="mt-4 flex flex-col gap-3">
            <SaveBar pending={brandPending} canEdit={canEdit} label="Simpan brand" onSave={saveBrandDraft} />
            <button
              type="button"
              className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink)"
              disabled={brandPending}
              onClick={() => setBrandDraft(null)}
            >
              Tutup editor
            </button>
          </div>
        </Card>
      ) : null}
    </div>
  );
}
