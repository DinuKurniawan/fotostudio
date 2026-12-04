"use client";

import { useState, useTransition } from "react";
import { blockDate } from "@/lib/dashboard/actions";
import { Modal, useToast } from "@/components/dashboard/overlay";
import { IconPlus } from "@/components/dashboard/icons";
import { BOOKING_STATUS, jakartaToday } from "@/lib/dashboard/format";

type Event = { tanggal: string; kode: string; nama: string; status: string };

export function BlockForm({ events, monthKey }: { events: Event[]; monthKey: string }) {
  const [open, setOpen] = useState(false);
  const [tanggal, setTanggal] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const { show } = useToast();
  const today = jakartaToday();
  const [year, month] = monthKey.split("-").map(Number) as [number, number];
  const monthStart = `${monthKey}-01`;
  const monthEnd = new Date(Date.UTC(year, month, 0)).toISOString().slice(0, 10);
  // The month only carries this month's sessions, so keep the picker inside it:
  // blocking another month has no impact preview and would cancel blind.
  const minDate = monthStart > today ? monthStart : today;
  const blockable = monthEnd >= today;

  // Blocking is whole-day and applies to every room (schema has no room scope).
  // Only these statuses are cancelled by the server action.
  const affected = tanggal
    ? events.filter(
        (event) =>
          event.tanggal === tanggal &&
          ["PENDING", "CONFIRMED", "IN_PROGRESS"].includes(event.status),
      )
    : [];

  function reset() {
    setTanggal("");
    setAcknowledged(false);
    setError(null);
  }

  function submit(formData: FormData) {
    setError(null);
    if (affected.length > 0 && !acknowledged) {
      setError("Centang konfirmasi pembatalan sebelum menyimpan.");
      return;
    }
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
        reset();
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
        disabled={!blockable}
        title={blockable ? undefined : "Bulan ini sudah lewat; pilih bulan berjalan atau mendatang."}
        className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken) disabled:cursor-not-allowed disabled:opacity-50"
      >
        <IconPlus size={16} />
        Blokir tanggal
      </button>

      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          reset();
        }}
        title="Blokir tanggal"
        danger
      >
        <form action={submit} className="flex flex-col gap-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-(--dash-text-secondary)">Tanggal</span>
            <input
              name="tanggal"
              type="date"
              required
              min={minDate}
              max={monthEnd}
              value={tanggal}
              onChange={(event) => {
                setTanggal(event.target.value);
                setAcknowledged(false);
                setError(null);
              }}
              className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
            />
            <span className="text-[12px] text-(--dash-text-tertiary)">
              Blokir berlaku untuk semua ruang pada tanggal tersebut, dalam bulan yang sedang dilihat.
            </span>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-[13px] font-medium text-(--dash-text-secondary)">Alasan</span>
            <input
              name="alasan"
              required
              maxLength={120}
              placeholder="Libur nasional, acara internal…"
              className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
            />
          </label>

          {tanggal ? (
            <div
              aria-live="polite"
              className={`rounded-(--dash-radius-inner) px-3 py-2 text-[13px] ${
                affected.length > 0
                  ? "bg-(--dash-danger-bg) text-(--dash-danger-text)"
                  : "bg-(--dash-surface-muted) text-(--dash-text-secondary)"
              }`}
            >
              {affected.length > 0 ? (
                <>
                  <p className="font-medium">
                    {affected.length} booking aktif akan dibatalkan permanen.
                  </p>
                  <ul className="mt-1 list-inside list-disc">
                    {affected.slice(0, 4).map((event) => (
                      <li key={event.kode}>
                        {event.kode} · {event.nama} ·{" "}
                        {BOOKING_STATUS[event.status as keyof typeof BOOKING_STATUS]?.label ?? event.status}
                      </li>
                    ))}
                    {affected.length > 4 ? <li>+{affected.length - 4} lainnya</li> : null}
                  </ul>
                  <p className="mt-1">Membuka blokir tidak mengembalikan booking yang batal.</p>
                </>
              ) : (
                "Tidak ada booking aktif pada tanggal ini."
              )}
            </div>
          ) : null}

          {affected.length > 0 ? (
            <label className="flex items-start gap-2 text-[13px] text-(--dash-ink)">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(event) => setAcknowledged(event.target.checked)}
                className="mt-0.5 size-4 accent-(--dash-ink)"
              />
              Saya mengerti booking di atas akan dibatalkan.
            </label>
          ) : null}

          {error ? (
            <p role="alert" className="rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)">
              {error}
            </p>
          ) : null}
          <button
            type="submit"
            disabled={pending || (affected.length > 0 && !acknowledged)}
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-danger-text) text-[14px] font-medium text-white disabled:opacity-50"
          >
            {pending ? "Menyimpan…" : "Blokir tanggal"}
          </button>
        </form>
      </Modal>
    </>
  );
}
