"use client";

import { useState, useTransition } from "react";
import { blockDate } from "@/lib/dashboard/actions";
import { Modal, useToast } from "@/components/dashboard/overlay";
import { IconPlus } from "@/components/dashboard/icons";

export function BlockForm() {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const { show } = useToast();

  function submit(formData: FormData) {
    setError(null);
    start(async () => {
      try {
        const aktif = await blockDate(formData);
        show(
          "success",
          aktif > 0
            ? `Tanggal diblokir — ${aktif} booking aktif dibatalkan.`
            : "Tanggal diblokir",
        );
        setOpen(false);
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Gagal memblokir tanggal");
      }
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
      >
        <IconPlus size={16} />
        Blokir tanggal
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Blokir tanggal">
        <form action={(formData) => submit(formData)} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-(--dash-text-secondary)">Tanggal</span>
            <input name="tanggal" type="date" required className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-(--dash-text-secondary)">Alasan</span>
            <input name="alasan" required placeholder="Libur nasional, acara internal…" className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)" />
          </label>
          {error ? (
            <p role="alert" className="rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)">
              {error}
            </p>
          ) : null}
          <button type="submit" disabled={pending} className="h-11 rounded-(--dash-radius-pill) bg-(--dash-ink) text-[14px] font-medium text-(--dash-surface) disabled:opacity-50">
            {pending ? "Menyimpan…" : "Simpan"}
          </button>
        </form>
      </Modal>
    </>
  );
}
