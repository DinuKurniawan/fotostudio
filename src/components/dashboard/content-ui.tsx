"use client";

import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { IconArrowDown, IconArrowUp, IconPlus, IconTrash } from "@/components/dashboard/icons";
import { toast } from "@/components/dashboard/overlay";

export const inputClass =
  "h-11 w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)";
export const textareaClass =
  "min-h-28 w-full resize-y rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 py-2.5 text-[14px] leading-6 text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)";
export const labelClass = "text-[13px] font-medium text-(--dash-text-secondary)";
export const primaryButton =
  "h-11 rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface) disabled:opacity-50";
export const secondaryButton =
  "h-11 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) disabled:opacity-50";
export const iconButton =
  "grid size-9 place-items-center rounded-(--dash-radius-pill) bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken) disabled:opacity-40";

export const errorText = (cause: unknown, fallback: string) =>
  cause instanceof Error ? cause.message : fallback;

export function Field({
  label,
  hint,
  children,
  className = "",
}: {
  label: string;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={`flex flex-col gap-1.5 ${className}`}>
      <span className={labelClass}>{label}</span>
      {children}
      {hint ? <span className="text-[12px] leading-5 text-(--dash-text-tertiary)">{hint}</span> : null}
    </label>
  );
}

export function RowActions({
  onUp,
  onDown,
  onDelete,
  disabled,
  label,
}: {
  onUp?: () => void;
  onDown?: () => void;
  onDelete?: () => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <div className="flex shrink-0 items-center gap-1">
      {onUp ? (
        <button type="button" className={iconButton} onClick={onUp} disabled={disabled} aria-label={`Naikkan ${label}`}>
          <IconArrowUp size={16} />
        </button>
      ) : null}
      {onDown ? (
        <button type="button" className={iconButton} onClick={onDown} disabled={disabled} aria-label={`Turunkan ${label}`}>
          <IconArrowDown size={16} />
        </button>
      ) : null}
      {onDelete ? (
        <button type="button" className={iconButton} onClick={onDelete} disabled={disabled} aria-label={`Hapus ${label}`}>
          <IconTrash size={16} />
        </button>
      ) : null}
    </div>
  );
}

export function AddButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={secondaryButton}>
      <span className="inline-flex items-center gap-2">
        <IconPlus size={16} />
        {label}
      </span>
    </button>
  );
}

export function SaveBar({
  pending,
  canEdit,
  label = "Simpan perubahan",
  onSave,
}: {
  pending: boolean;
  canEdit: boolean;
  label?: string;
  onSave: () => void;
}) {
  return (
    <div className="sticky bottom-4 z-10 flex items-center justify-between gap-3 rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface)/95 p-4 shadow-(--dash-shadow-sm) backdrop-blur">
      <p className="text-[13px] text-(--dash-text-secondary)">
        {canEdit ? "Perubahan langsung tampil di situs publik setelah disimpan." : "Kamu hanya dapat melihat konten ini."}
      </p>
      <button type="button" onClick={onSave} disabled={!canEdit || pending} className={primaryButton}>
        {pending ? "Menyimpan..." : label}
      </button>
    </div>
  );
}

export function ImageField({
  value,
  alt,
  onChange,
  label = "Foto",
  hint = "JPG/PNG/WebP/AVIF maks 15 MB, atau tempel URL.",
}: {
  value: string;
  alt: string;
  onChange: (src: string) => void;
  label?: string;
  hint?: string;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function upload(file: File) {
    setUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      body.set("kategori", "content");
      const response = await fetch("/api/dashboard/photo-upload", { method: "POST", body });
      const result = (await response.json().catch(() => null)) as
        | { ok?: boolean; src?: string; message?: string }
        | null;
      if (!response.ok || !result?.ok || !result.src) throw new Error(result?.message ?? "Upload gagal.");
      onChange(result.src);
      toast("success", "Foto diunggah");
    } catch (cause) {
      toast("danger", errorText(cause, "Upload foto gagal"));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className={labelClass}>{label}</span>
      <div className="flex flex-wrap items-start gap-3">
        <div className="relative h-[96px] w-[128px] overflow-hidden rounded-(--dash-radius-inner) bg-(--dash-surface-muted)">
          {value ? (
            <Image src={value} alt={alt || label} fill sizes="128px" className="object-cover" />
          ) : (
            <span className="grid h-full place-items-center text-[12px] text-(--dash-text-tertiary)">Belum ada</span>
          )}
        </div>
        <div className="flex min-w-[220px] flex-1 flex-col gap-2">
          <input
            className={inputClass}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="/images/... atau https://..."
          />
          <div className="flex items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void upload(file);
              }}
            />
            <button
              type="button"
              className={secondaryButton}
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              {uploading ? "Mengunggah..." : "Pilih foto"}
            </button>
            {value ? (
              <button type="button" className="text-[13px] text-(--dash-danger-text)" onClick={() => onChange("")}>
                Hapus
              </button>
            ) : null}
          </div>
          <span className="text-[12px] leading-5 text-(--dash-text-tertiary)">{hint}</span>
        </div>
      </div>
    </div>
  );
}

export function moveItem<T>(items: T[], index: number, direction: -1 | 1): T[] {
  const target = index + direction;
  if (target < 0 || target >= items.length) return items;
  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

export function moveNumber(items: { day: number }[], index: number, direction: -1 | 1) {
  const target = index + direction;
  if (target < 0 || target >= items.length) return;
  const current = items[index];
  const other = items[target];
  const day = current.day;
  current.day = other.day;
  other.day = day;
}
