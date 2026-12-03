"use client";

import Image from "next/image";
import { useState, useTransition } from "react";
import {
  createStudioItem,
  deleteStudioItem,
  moveStudioItem,
  updateStudioItem,
} from "@/lib/dashboard/actions";
import { STUDIO_KIND_LABEL } from "@/lib/studio-kinds";
import type {
  StudioData,
  StudioEquipment,
  StudioItem,
  StudioKind,
  StudioProp,
  StudioRoom,
  StudioSet,
} from "@/lib/studio";
import { Badge, Card, EmptyState } from "@/components/dashboard/ui";
import { Drawer, Modal, toast } from "@/components/dashboard/overlay";
import { IconArrowDown, IconArrowUp, IconPhotoStudio, IconPlus } from "@/components/dashboard/icons";

const TABS: { kind: StudioKind; description: string }[] = [
  { kind: "ruang", description: "Ruang yang bisa dipakai sesi, lengkap dengan ukuran dan kapasitas." },
  { kind: "tema", description: "Latar dan tema set yang tersedia untuk sesi foto." },
  { kind: "properti", description: "Properti dan aksesori yang bisa dipakai di dalam sesi." },
  { kind: "peralatan", description: "Peralatan studio beserta jumlah dan status kesiapannya." },
];

const inputClass =
  "h-11 w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)";
const labelClass = "text-[13px] font-medium text-(--dash-text-secondary)";
const primaryButton =
  "h-11 rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) disabled:opacity-50";
const secondaryButton =
  "h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) disabled:opacity-50";
const iconButton =
  "grid size-9 place-items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken) disabled:opacity-40";

const errorText = (cause: unknown, fallback: string) =>
  cause instanceof Error ? cause.message : fallback;

const UPLOAD_ACCEPT = "image/jpeg,image/png,image/webp,image/avif";
const UPLOAD_MAX_BYTES = 15 * 1024 * 1024;

async function uploadStudioPhoto(file: File): Promise<string> {
  if (file.size > UPLOAD_MAX_BYTES) throw new Error("Ukuran foto maksimal 15 MB.");
  const body = new FormData();
  body.set("file", file);
  body.set("kategori", "studio");
  const response = await fetch("/api/dashboard/photo-upload", { method: "POST", body });
  const payload = (await response.json().catch(() => null)) as
    | { ok?: boolean; src?: string; message?: string }
    | null;
  if (!response.ok || !payload?.ok || !payload.src) {
    throw new Error(payload?.message ?? "Upload foto gagal.");
  }
  return payload.src;
}

function itemsOf(data: StudioData, kind: StudioKind): StudioItem[] {
  return data[kind] as StudioItem[];
}

export function StudioManager({ data, canEdit }: { data: StudioData; canEdit: boolean }) {
  const [active, setActive] = useState<StudioKind>("ruang");
  const [dialog, setDialog] = useState<{ kind: StudioKind; row: StudioItem | null } | null>(null);
  const [deleting, setDeleting] = useState<{ kind: StudioKind; row: StudioItem } | null>(null);
  const [pending, start] = useTransition();

  const rows = [...itemsOf(data, active)].sort((a, b) => a.urutan - b.urutan);
  const meta = TABS.find((tab) => tab.kind === active) ?? TABS[0];

  function move(kind: StudioKind, id: string, arah: "naik" | "turun") {
    const formData = new FormData();
    formData.set("kind", kind);
    formData.set("id", id);
    formData.set("arah", arah);
    start(async () => {
      try {
        await moveStudioItem(formData);
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal memindahkan urutan."));
      }
    });
  }

  function confirmDelete() {
    if (!deleting) return;
    const formData = new FormData();
    formData.set("kind", deleting.kind);
    formData.set("id", deleting.row.id);
    start(async () => {
      try {
        await deleteStudioItem(formData);
        toast("success", `${STUDIO_KIND_LABEL[deleting.kind]} dihapus`);
        setDeleting(null);
      } catch (cause) {
        toast("danger", errorText(cause, "Gagal menghapus. Coba lagi."));
      }
    });
  }

  return (
    <>
      <div role="group" aria-label="Konten studio" className="flex flex-wrap gap-2">
        {TABS.map((tab) => {
          const selected = tab.kind === active;
          return (
            <button
              key={tab.kind}
              type="button"
              aria-pressed={selected}
              onClick={() => setActive(tab.kind)}
              className={`h-10 rounded-(--dash-radius-pill) px-4 text-[13px] font-medium transition-colors ${
                selected
                  ? "bg-(--dash-ink) text-(--dash-surface)"
                  : "bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
              }`}
            >
              {STUDIO_KIND_LABEL[tab.kind]}
              <span
                className={`tabular ml-2 rounded-full px-1.5 text-[11px] ${
                  selected ? "bg-white/15 text-(--dash-surface)" : "bg-(--dash-surface) text-(--dash-text-secondary)"
                }`}
              >
                {itemsOf(data, tab.kind).length}
              </span>
            </button>
          );
        })}
      </div>

      <Card
        title={STUDIO_KIND_LABEL[active]}
        subtitle={meta.description}
        action={
          canEdit ? (
            <button
              type="button"
              onClick={() => setDialog({ kind: active, row: null })}
              className="inline-flex h-10 items-center gap-1.5 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface)"
            >
              <IconPlus size={15} />
              Tambah {STUDIO_KIND_LABEL[active].toLowerCase()}
            </button>
          ) : null
        }
      >
        <div>
          {!canEdit ? (
            <p className="mb-4 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 py-3 text-[13px] leading-5 text-(--dash-text-secondary)">
              Kamu dapat melihat data studio. Perubahan hanya untuk Owner dan Editor.
            </p>
          ) : null}

          {rows.length === 0 ? (
            <EmptyState
              icon={<IconPhotoStudio size={32} />}
              title={`Belum ada data ${STUDIO_KIND_LABEL[active].toLowerCase()}`}
              description={meta.description}
              action={
                canEdit ? (
                  <button
                    type="button"
                    onClick={() => setDialog({ kind: active, row: null })}
                    className="inline-flex h-10 items-center gap-1.5 rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface)"
                  >
                    <IconPlus size={15} />
                    Tambah {STUDIO_KIND_LABEL[active].toLowerCase()}
                  </button>
                ) : undefined
              }
            />
          ) : (
            <ul className="divide-y divide-(--dash-border)">
              {rows.map((row, index) => (
                <li key={row.id} className="flex flex-wrap items-start gap-3 py-4 first:pt-0 last:pb-0">
                  <RowThumb row={row} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <p className="text-[15px] font-medium text-(--dash-ink)">{row.nama}</p>
                      {row.tampil ? null : <Badge tone="neutral">Disembunyikan</Badge>}
                      <StatusBadge kind={active} row={row} />
                    </div>
                    <RowMeta kind={active} row={row} />
                  </div>
                  {canEdit ? (
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={pending || index === 0}
                        onClick={() => move(active, row.id, "naik")}
                        aria-label={`Naikkan ${row.nama}`}
                        className={iconButton}
                      >
                        <IconArrowUp size={16} />
                      </button>
                      <button
                        type="button"
                        disabled={pending || index === rows.length - 1}
                        onClick={() => move(active, row.id, "turun")}
                        aria-label={`Turunkan ${row.nama}`}
                        className={iconButton}
                      >
                        <IconArrowDown size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDialog({ kind: active, row })}
                        aria-label={`Ubah ${row.nama}`}
                        className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3.5 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
                      >
                        Ubah
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting({ kind: active, row })}
                        aria-label={`Hapus ${row.nama}`}
                        className="h-9 rounded-(--dash-radius-pill) px-3.5 text-[13px] font-medium text-(--dash-danger-text) hover:bg-(--dash-danger-bg)"
                      >
                        Hapus
                      </button>
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      <StudioDialog
        key={dialog ? `${dialog.kind}-${dialog.row?.id ?? "new"}` : "closed"}
        dialog={dialog}
        onClose={() => setDialog(null)}
      />

      <Modal
        open={deleting !== null}
        onClose={() => {
          if (!pending) setDeleting(null);
        }}
        title={`Hapus ${deleting ? STUDIO_KIND_LABEL[deleting.kind].toLowerCase() : "data"}?`}
        danger
      >
        <p>
          <strong className="text-(--dash-ink)">{deleting?.row.nama}</strong> akan dihapus dari
          halaman Studio.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" disabled={pending} onClick={() => setDeleting(null)} className={secondaryButton}>
            Batal
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={confirmDelete}
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger) px-5 text-[14px] font-medium text-white disabled:opacity-50"
          >
            {pending ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </Modal>
    </>
  );
}

function RowThumb({ row }: { row: StudioItem }) {
  if (row.foto) {
    return (
      <span className="relative size-12 shrink-0 overflow-hidden rounded-(--dash-radius-inner) bg-(--dash-surface-muted)">
        <Image src={row.foto} alt="" fill sizes="48px" className="object-cover" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="grid size-12 shrink-0 place-items-center rounded-(--dash-radius-inner) bg-(--dash-surface-muted) text-(--dash-text-tertiary)"
    >
      <IconPhotoStudio size={20} />
    </span>
  );
}

function StatusBadge({ kind, row }: { kind: StudioKind; row: StudioItem }) {
  if (kind === "ruang") {
    return (row as StudioRoom).dapatDipesan ? (
      <Badge tone="success">Dapat dipesan</Badge>
    ) : (
      <Badge tone="warning">Tidak dapat dipesan</Badge>
    );
  }
  if (kind === "peralatan") {
    const item = row as StudioEquipment;
    return item.tersedia ? <Badge tone="success">Tersedia</Badge> : <Badge tone="warning">Kosong</Badge>;
  }
  if (kind === "properti") {
    const item = row as StudioProp;
    return item.jumlah > 0 ? <Badge tone="neutral">{item.jumlah} unit</Badge> : <Badge tone="warning">Habis</Badge>;
  }
  const item = row as StudioSet;
  return item.tag ? <Badge tone="brand">{item.tag}</Badge> : null;
}

function RowMeta({ kind, row }: { kind: StudioKind; row: StudioItem }) {
  let text = "";
  if (kind === "ruang") {
    const item = row as StudioRoom;
    text = [item.ukuran || "Ukuran menyusul", `kapasitas ${item.kapasitas} orang`, item.jam || "jam menyusul"].join(" · ");
  } else if (kind === "tema") {
    const item = row as StudioSet;
    text = item.deskripsi || "Belum ada deskripsi";
  } else if (kind === "properti") {
    const item = row as StudioProp;
    text = [item.tag || "Tanpa tag", `${item.jumlah} unit`].join(" · ");
  } else {
    const item = row as StudioEquipment;
    text = [item.keterangan || "Belum ada keterangan", `${item.jumlah} unit`].join(" · ");
  }
  return <p className="mt-1 text-[13px] leading-5 text-(--dash-text-secondary)">{text}</p>;
}

function StudioDialog({
  dialog,
  onClose,
}: {
  dialog: { kind: StudioKind; row: StudioItem | null } | null;
  onClose: () => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [pending, start] = useTransition();
  const row = dialog?.row ?? null;

  function submit(formData: FormData) {
    setError(null);
    start(async () => {
      try {
        if (uploadFile) formData.set("foto", await uploadStudioPhoto(uploadFile));
        if (row) await updateStudioItem(formData);
        else await createStudioItem(formData);
        toast("success", row ? "Data diperbarui" : "Data ditambahkan");
        onClose();
      } catch (cause) {
        setError(errorText(cause, "Gagal menyimpan data studio"));
      }
    });
  }

  return (
    <Drawer
      open={dialog !== null}
      onClose={() => {
        if (!pending) onClose();
      }}
      title={`${row ? "Ubah" : "Tambah"} ${dialog ? STUDIO_KIND_LABEL[dialog.kind].toLowerCase() : "data"}`}
      subtitle="Perubahan langsung tampil di halaman Studio setelah disimpan."
    >
      {dialog ? (
        <form action={submit} className="flex flex-col gap-5">
          <input type="hidden" name="kind" value={dialog.kind} />
          {row ? <input type="hidden" name="id" value={row.id} /> : null}

          <label className="flex flex-col gap-1.5">
            <span className={labelClass}>Nama</span>
            <input
              name="nama"
              required
              minLength={2}
              maxLength={80}
              defaultValue={row?.nama ?? ""}
              className={inputClass}
            />
          </label>

          {dialog.kind === "ruang" ? <RoomFields row={row as StudioRoom | null} /> : null}
          {dialog.kind === "tema" ? <SetFields row={row as StudioSet | null} /> : null}
          {dialog.kind === "properti" ? <PropFields row={row as StudioProp | null} /> : null}
          {dialog.kind === "peralatan" ? <EquipmentFields row={row as StudioEquipment | null} /> : null}

          <div className="flex flex-col gap-2">
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Path foto (opsional)</span>
              <input
                name="foto"
                maxLength={500}
                defaultValue={row?.foto ?? ""}
                placeholder="/images/studio/ruang-a.jpg"
                className={inputClass}
              />
              <span className="text-[12px] leading-5 text-(--dash-text-tertiary)">
                Path lokal <code>/images/...</code> atau URL storage studio. Kosongkan bila belum ada foto.
              </span>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={labelClass}>Unggah foto baru</span>
              <input
                type="file"
                accept={UPLOAD_ACCEPT}
                onChange={(event) => setUploadFile(event.target.files?.[0] ?? null)}
                className="block w-full text-[13px] text-(--dash-text-secondary) file:mr-3 file:h-9 file:rounded-(--dash-radius-pill) file:border-0 file:bg-(--dash-surface-muted) file:px-3 file:text-[13px] file:font-medium file:text-(--dash-ink)"
              />
              <span className="text-[12px] leading-5 text-(--dash-text-tertiary)">
                JPEG, PNG, WebP, atau AVIF. Maksimal 15 MB. File yang diunggah menggantikan path di atas.
              </span>
            </label>
          </div>

          <label className="flex items-center gap-2.5 text-[13px] text-(--dash-ink)">
            <input type="checkbox" name="tampil" defaultChecked={row?.tampil ?? true} className="size-4 accent-(--dash-ink)" />
            Tampilkan di halaman Studio
          </label>

          {error ? (
            <p role="alert" className="rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)">
              {error}
            </p>
          ) : null}

          <div className="flex justify-end gap-3 pt-1">
            <button type="button" disabled={pending} onClick={onClose} className={secondaryButton}>
              Batal
            </button>
            <button type="submit" disabled={pending} className={primaryButton}>
              {pending ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      ) : null}
    </Drawer>
  );
}

function RoomFields({ row }: { row: StudioRoom | null }) {
  return (
    <>
      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>Deskripsi</span>
        <textarea
          name="deskripsi"
          rows={3}
          maxLength={600}
          defaultValue={row?.deskripsi ?? ""}
          className="w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 py-2.5 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
        />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Ukuran</span>
          <input name="ukuran" maxLength={40} defaultValue={row?.ukuran ?? ""} placeholder="8 × 12 m" className={inputClass} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={labelClass}>Kapasitas (orang)</span>
          <input
            type="number"
            name="kapasitas"
            min={0}
            max={500}
            defaultValue={row?.kapasitas ?? 1}
            className={inputClass}
          />
        </label>
        <label className="flex flex-col gap-1.5 sm:col-span-2">
          <span className={labelClass}>Jam pemakaian</span>
          <input name="jam" maxLength={60} defaultValue={row?.jam ?? ""} placeholder="09.00–18.00" className={inputClass} />
        </label>
      </div>
      <label className="flex items-center gap-2.5 text-[13px] text-(--dash-ink)">
        <input
          type="checkbox"
          name="dapatDipesan"
          defaultChecked={row?.dapatDipesan ?? true}
          className="size-4 accent-(--dash-ink)"
        />
        Dapat dipesan
      </label>
    </>
  );
}

function SetFields({ row }: { row: StudioSet | null }) {
  return (
    <>
      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>Deskripsi</span>
        <textarea
          name="deskripsi"
          rows={3}
          maxLength={600}
          defaultValue={row?.deskripsi ?? ""}
          className="w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 py-2.5 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>Tag</span>
        <input name="tag" maxLength={40} defaultValue={row?.tag ?? ""} placeholder="Minimalis, Klasik" className={inputClass} />
      </label>
    </>
  );
}

function PropFields({ row }: { row: StudioProp | null }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>Tag</span>
        <input name="tag" maxLength={40} defaultValue={row?.tag ?? ""} placeholder="Kayu, Bunga" className={inputClass} />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>Jumlah</span>
        <input type="number" name="jumlah" min={0} max={10000} defaultValue={row?.jumlah ?? 1} className={inputClass} />
      </label>
    </div>
  );
}

function EquipmentFields({ row }: { row: StudioEquipment | null }) {
  return (
    <>
      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>Keterangan</span>
        <textarea
          name="keterangan"
          rows={3}
          maxLength={600}
          defaultValue={row?.keterangan ?? ""}
          className="w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 py-2.5 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
        />
      </label>
      <label className="flex flex-col gap-1.5">
        <span className={labelClass}>Jumlah</span>
        <input type="number" name="jumlah" min={0} max={10000} defaultValue={row?.jumlah ?? 1} className={inputClass} />
      </label>
      <label className="flex items-center gap-2.5 text-[13px] text-(--dash-ink)">
        <input type="checkbox" name="tersedia" defaultChecked={row?.tersedia ?? true} className="size-4 accent-(--dash-ink)" />
        Tersedia
      </label>
    </>
  );
}
