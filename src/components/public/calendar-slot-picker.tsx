"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ROOMS,
  jakartaToday,
  type Availability,
  type RoomId,
  type SlotStatus,
} from "@/lib/booking";

const STATUS_LABEL: Record<SlotStatus, string> = {
  TERSEDIA: "Tersedia",
  PENUH: "Penuh",
  DITAHAN: "Ditahan",
  DITUTUP: "Tutup",
};

const WEEKDAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

type Props = {
  paketId: string;
  tanggal: string;
  waktu: string;
  ruang: RoomId;
  closedWeekdays: number[];
  holdMinutes: number;
  onChange: (next: { tanggal?: string; waktu?: string; ruang?: RoomId }) => void;
  onHoldChange: (expiresAt: number | null) => void;
};

function monthMatrix(year: number, month: number) {
  const first = new Date(Date.UTC(year, month, 1));
  // Monday-first offset
  const offset = (first.getUTCDay() + 6) % 7;
  const days = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: (string | null)[] = Array.from({ length: offset }, () => null);
  for (let day = 1; day <= days; day += 1) {
    const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    cells.push(iso);
  }
  return cells;
}

function isClosedDay(iso: string, closedWeekdays: number[]) {
  return closedWeekdays.includes(new Date(`${iso}T12:00:00+07:00`).getDay());
}

/** Calendar + slot picker. Fetch happens per (date, package, room) and is
 *  re-run when the tab regains focus, so a slot taken elsewhere shows up. */
export function CalendarSlotPicker({
  paketId,
  tanggal,
  waktu,
  ruang,
  closedWeekdays,
  holdMinutes,
  onChange,
  onHoldChange,
}: Props) {
  const today = jakartaToday();
  const [cursor, setCursor] = useState(() => {
    const base = tanggal || today;
    const [year, month] = base.split("-").map(Number);
    return { year, month: month - 1 };
  });
  const [snapshot, setSnapshot] = useState<{ key: string; data: Availability } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [holdExpires, setHoldExpires] = useState<number | null>(null);
  const [remaining, setRemaining] = useState(0);
  const gridRef = useRef<HTMLDivElement>(null);

  const cells = useMemo(() => monthMatrix(cursor.year, cursor.month), [cursor]);
  const monthLabel = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(new Date(Date.UTC(cursor.year, cursor.month, 1)));
  const queryKey = tanggal && paketId ? `${tanggal}|${paketId}|${ruang}` : null;
  const availability = snapshot?.key === queryKey ? snapshot.data : null;

  useEffect(() => {
    if (!tanggal || !paketId) return;
    const key = `${tanggal}|${paketId}|${ruang}`;

    let cancelled = false;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const query = new URLSearchParams({ tanggal, paket: paketId, ruang });
        const response = await fetch(`/api/availability?${query}`);
        if (!response.ok) throw new Error("Gagal memuat jadwal.");
        const data = (await response.json()) as Availability;
        if (!cancelled) setSnapshot({ key, data });
      } catch {
        if (!cancelled) setError("Jadwal tidak dapat dimuat. Coba lagi.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    // Coming back to the tab after a while: slots may have changed.
    const onVisible = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [tanggal, paketId, ruang]);

  // Hold countdown.
  useEffect(() => {
    if (holdExpires === null) return;
    const tick = () => {
      const left = Math.max(0, Math.floor((holdExpires - Date.now()) / 1000));
      setRemaining(left);
      if (left === 0) {
        setHoldExpires(null);
        onHoldChange(null);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [holdExpires, onHoldChange]);

  function selectDate(iso: string) {
    if (iso < today || isClosedDay(iso, closedWeekdays)) return;
    onChange({ tanggal: iso, waktu: "" });
  }

  function moveFocus(offset: number) {
    const grid = gridRef.current;
    if (!grid) return;
    const buttons = Array.from(grid.querySelectorAll<HTMLButtonElement>("button[data-date]"));
    const index = buttons.findIndex((button) => button === document.activeElement);
    const next = buttons[Math.max(0, Math.min(buttons.length - 1, index + offset))];
    next?.focus();
  }

  const grouped = availability
    ? {
        pagi: availability.slots.filter((slot) => slot.waktu < "12:00"),
        siang: availability.slots.filter((slot) => slot.waktu >= "12:00"),
      }
    : { pagi: [], siang: [] };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* Calendar */}
      <div>
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() =>
              setCursor(({ year, month }) =>
                month === 0 ? { year: year - 1, month: 11 } : { year, month: month - 1 },
              )
            }
            className="flex size-10 items-center justify-center rounded-[2px] border border-(--pub-border-strong) text-(--pub-ink-900) hover:border-(--pub-ink-900)"
            aria-label="Bulan sebelumnya"
          >
            ‹
          </button>
          <p className="font-display text-xl capitalize" aria-live="polite">
            {monthLabel}
          </p>
          <button
            type="button"
            onClick={() =>
              setCursor(({ year, month }) =>
                month === 11 ? { year: year + 1, month: 0 } : { year, month: month + 1 },
              )
            }
            className="flex size-10 items-center justify-center rounded-[2px] border border-(--pub-border-strong) text-(--pub-ink-900) hover:border-(--pub-ink-900)"
            aria-label="Bulan berikutnya"
          >
            ›
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
          {WEEKDAYS.map((day) => (
            <span key={day} aria-hidden="true">
              {day}
            </span>
          ))}
        </div>

        <div
          ref={gridRef}
          role="grid"
          aria-label={`Kalender ${monthLabel}`}
          className="mt-1 grid grid-cols-7 gap-1"
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") {
              event.preventDefault();
              moveFocus(1);
            }
            if (event.key === "ArrowLeft") {
              event.preventDefault();
              moveFocus(-1);
            }
            if (event.key === "ArrowDown") {
              event.preventDefault();
              moveFocus(7);
            }
            if (event.key === "ArrowUp") {
              event.preventDefault();
              moveFocus(-7);
            }
          }}
        >
          {cells.map((iso, index) =>
            iso === null ? (
              <span key={`blank-${index}`} aria-hidden="true" />
            ) : (
              <button
                key={iso}
                type="button"
                data-date={iso}
                onClick={() => selectDate(iso)}
                disabled={iso < today || isClosedDay(iso, closedWeekdays)}
                aria-pressed={tanggal === iso}
                aria-label={`${new Date(`${iso}T12:00:00+07:00`).getDate()} ${monthLabel}${isClosedDay(iso, closedWeekdays) ? ", studio tutup" : ""}`}
                className={`aspect-square rounded-[2px] text-sm tabular-nums transition-colors ${
                  tanggal === iso
                    ? "bg-(--pub-copper-600) text-white"
                    : iso === today
                      ? "ring-1 ring-inset ring-(--pub-ink-900) text-(--pub-text-on-light) hover:bg-(--pub-sand-100)"
                      : "text-(--pub-text-on-light) hover:bg-(--pub-sand-100) disabled:text-(--pub-text-on-light-muted)/45 disabled:hover:bg-transparent"
                }`}
              >
                {new Date(`${iso}T12:00:00+07:00`).getDate()}
              </button>
            ),
          )}
        </div>

        <ul className="mt-4 flex flex-wrap gap-4 text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-(--pub-copper-600)" />
            Dipilih
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full ring-1 ring-(--pub-ink-900)" />
            Hari ini
          </li>
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="size-2.5 rounded-full bg-(--pub-sand-200)" />
            Tutup / lewat
          </li>
        </ul>

        <fieldset className="mt-6">
          <legend className="text-[11px] font-medium uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
            Ruang
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {ROOMS.map((room) => (
              <label
                key={room.id}
                className={`flex h-10 cursor-pointer items-center rounded-[2px] border px-4 text-sm transition-colors ${
                  ruang === room.id
                    ? "border-(--pub-ink-900) bg-(--pub-ink-900) text-white"
                    : "border-(--pub-border-strong) text-(--pub-ink-900) hover:border-(--pub-ink-900)"
                }`}
              >
                <input
                  type="radio"
                  name="ruang"
                  value={room.id}
                  checked={ruang === room.id}
                  onChange={() => onChange({ ruang: room.id, waktu: "" })}
                  className="sr-only"
                />
                {room.nama}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Slots */}
      <div>
        <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
          Slot jam{" "}
          {tanggal ? (
            <span className="normal-case tracking-normal">
              · {new Intl.DateTimeFormat("id-ID", { dateStyle: "full", timeZone: "Asia/Jakarta" }).format(new Date(`${tanggal}T12:00:00+07:00`))}
            </span>
          ) : null}
        </p>

        {!tanggal ? (
          <p className="mt-4 text-sm text-(--pub-text-on-light-muted)">
            Pilih tanggal dulu untuk melihat jam yang tersedia.
          </p>
        ) : loading ? (
          <ul className="mt-4 grid grid-cols-3 gap-2" aria-hidden="true">
            {Array.from({ length: 9 }, (_, index) => (
              <li key={index} className="h-10 animate-pulse rounded-[2px] bg-(--pub-sand-100)" />
            ))}
          </ul>
        ) : error ? (
          <p role="alert" className="mt-4 text-sm text-(--pub-error)">
            {error}
          </p>
        ) : availability ? (
          <>
            {availability.closed ? (
              <p className="mt-4 border-l-2 border-(--pub-warning) bg-(--pub-sand-100) px-4 py-3 text-sm text-(--pub-text-on-light-muted)">
                {availability.closed}
              </p>
            ) : null}

            <p aria-live="polite" className="sr-only">
              {availability.slots.filter((slot) => slot.status === "TERSEDIA").length} slot tersedia
            </p>

            {(["pagi", "siang"] as const).map((part) =>
              grouped[part].length > 0 ? (
                <div key={part} className="mt-5">
                  <p className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                    {part === "pagi" ? "Pagi" : "Siang"}
                  </p>
                  <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
                    {grouped[part].map((slot) => (
                      <li key={slot.waktu}>
                        <button
                          type="button"
                          onClick={() => {
                            if (slot.status !== "TERSEDIA") return;
                            onChange({ waktu: slot.waktu });
                            const expires = Date.now() + holdMinutes * 60_000;
                            setHoldExpires(expires);
                            setRemaining(holdMinutes * 60);
                            onHoldChange(expires);
                          }}
                          disabled={slot.status !== "TERSEDIA"}
                          aria-pressed={waktu === slot.waktu}
                          title={slot.reason}
                          className={`h-10 w-full rounded-[2px] border text-sm tabular-nums transition-colors ${
                            waktu === slot.waktu
                              ? "border-(--pub-copper-600) bg-(--pub-copper-600) text-white"
                              : slot.status === "TERSEDIA"
                                ? "border-(--pub-border-strong) text-(--pub-text-on-light) hover:border-(--pub-copper-600)"
                                : "cursor-not-allowed border-(--pub-sand-200) text-(--pub-text-on-light-muted)/60 line-through"
                          }`}
                        >
                          {slot.waktu}
                          <span className="sr-only"> — {STATUS_LABEL[slot.status]}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null,
            )}

            <ul className="mt-5 flex flex-wrap gap-4 text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
              <li>Tersedia</li>
              <li className="line-through">Penuh</li>
              <li className="line-through">Ditahan</li>
            </ul>
          </>
        ) : null}

        {remaining > 0 ? (
          <p role="timer" aria-live="polite" className="mt-5 border-l-2 border-(--pub-copper-500) bg-(--pub-sand-100) px-4 py-3 text-sm text-(--pub-text-on-light-muted)">
            Slot ditahan untukmu selama{" "}
            <strong className="tabular-nums text-(--pub-text-on-light)">
              {String(Math.floor(remaining / 60)).padStart(2, "0")}:
              {String(remaining % 60).padStart(2, "0")}
            </strong>{" "}
            menit sebelum dilepas otomatis.
          </p>
        ) : null}
      </div>
    </div>
  );
}
