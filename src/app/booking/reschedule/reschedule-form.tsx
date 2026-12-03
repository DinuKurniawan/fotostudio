"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarSlotPicker } from "@/components/public/calendar-slot-picker";
import { ROOMS } from "@/lib/booking";

type BookingSummary = {
  kode: string;
  nama: string;
  paketId: string;
  paketNama: string;
  ruang: "studio-a" | "studio-b" | "self-photo";
  tanggal: string;
  waktu: string;
};

const inputClass =
  "mt-1.5 h-12 w-full rounded-[2px] border border-(--pub-border-strong) bg-white px-3 text-[15px] text-(--pub-ink-900) outline-none focus:border-(--pub-ink-900) focus:ring-2 focus:ring-(--pub-ink-900)/20";

export function RescheduleForm({
  initialKode,
  closedWeekdays,
  holdMinutes,
}: {
  initialKode: string;
  closedWeekdays: number[];
  holdMinutes: number;
}) {
  const [kode, setKode] = useState(initialKode);
  const [email, setEmail] = useState("");
  const [booking, setBooking] = useState<BookingSummary | null>(null);
  const [blockedReason, setBlockedReason] = useState<string | null>(null);
  const [tanggal, setTanggal] = useState("");
  const [waktu, setWaktu] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [done, setDone] = useState<{ tanggal: string; waktu: string } | null>(null);

  async function lookup() {
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch(
        `/api/booking/reschedule?kode=${encodeURIComponent(kode)}&email=${encodeURIComponent(email)}`,
      );
      const result = (await response.json()) as {
        ok: boolean;
        booking?: BookingSummary;
        blockedReason?: string | null;
        message?: string;
      };
      if (!result.ok || !result.booking) {
        setNotice(result.message ?? "Booking tidak ditemukan.");
        return;
      }
      setBooking(result.booking);
      setBlockedReason(result.blockedReason ?? null);
    } catch {
      setNotice("Gagal terhubung. Periksa koneksi lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    setBusy(true);
    setNotice(null);
    try {
      const response = await fetch("/api/booking/reschedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kode, email, tanggal, waktu }),
      });
      const result = (await response.json()) as { ok: boolean; message?: string };
      if (!result.ok) {
        setNotice(result.message ?? "Jadwal ulang gagal. Coba lagi.");
        return;
      }
      setDone({ tanggal, waktu });
    } catch {
      setNotice("Gagal terhubung. Periksa koneksi lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="mx-auto max-w-[720px]">
        <div className="rounded-[2px] border border-(--pub-sand-200) bg-white p-6 md:p-8">
          <h2 className="font-display text-[clamp(24px,3vw,32px)] leading-[1.15]">
            Jadwal berhasil diubah
          </h2>
          <p className="mt-2 text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
            Booking <strong className="font-medium text-(--pub-text-on-light)">{kode}</strong>{" "}
            sekarang dijadwalkan{" "}
            <strong className="font-medium text-(--pub-text-on-light)">
              {done.tanggal} pukul {done.waktu} WIB
            </strong>
            . Kabari admin lewat WhatsApp bila perlu menyesuaikan pembayaran.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex h-11 items-center rounded-[2px] bg-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-white hover:bg-(--pub-ink-950)"
          >
            Kembali ke beranda
          </Link>
        </div>
      </div>
    );
  }

  if (booking) {
    return (
      <div className="mx-auto max-w-[900px]">
        <div className="rounded-[2px] border border-(--pub-sand-200) bg-white p-5 md:p-6">
          <p className="text-[11px] uppercase tracking-[0.22em] text-(--pub-copper-700)">Jadwal sekarang</p>
          <p className="mt-2 text-[15px] text-(--pub-text-on-light)">
            <strong className="font-medium">{booking.paketNama}</strong> · {booking.nama} ·{" "}
            {booking.tanggal} {booking.waktu} WIB ·{" "}
            {ROOMS.find((room) => room.id === booking.ruang)?.nama ?? booking.ruang}
          </p>
        </div>

        {blockedReason ? (
          <p
            role="alert"
            className="mt-4 rounded-[2px] border border-(--pub-sand-200) bg-(--pub-sand-100) px-4 py-3 text-sm text-(--pub-text-on-light)"
          >
            {blockedReason}
          </p>
        ) : (
          <div className="mt-6">
            <CalendarSlotPicker
              paketId={booking.paketId}
              ruang={booking.ruang}
              tanggal={tanggal}
              waktu={waktu}
              closedWeekdays={closedWeekdays}
              holdMinutes={holdMinutes}
              onChange={(next) => {
                if (next.tanggal !== undefined) {
                  setTanggal(next.tanggal);
                  setWaktu("");
                }
                if (next.waktu !== undefined) setWaktu(next.waktu);
              }}
              onHoldChange={() => {}}
            />
            <button
              type="button"
              disabled={busy || !tanggal || !waktu}
              onClick={submit}
              className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-[2px] bg-(--pub-copper-600) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-(--pub-copper-700) disabled:opacity-60 md:w-auto"
            >
              {busy ? "Menyimpan…" : "Simpan jadwal baru"}
            </button>
            <p className="mt-2 text-xs text-(--pub-text-on-light-muted)">
              Gratis, satu kali per booking, paling lambat 2 hari sebelum sesi.
            </p>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[560px]">
      <form
        className="rounded-[2px] border border-(--pub-sand-200) bg-white p-6"
        onSubmit={(event) => {
          event.preventDefault();
          if (!busy) void lookup();
        }}
      >
        <label className="block">
          <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-(--pub-text-on-light)">
            Kode booking
          </span>
          <input
            value={kode}
            onChange={(event) => setKode(event.target.value.trim().toUpperCase())}
            placeholder="BKG-000123"
            required
            className={inputClass}
          />
        </label>
        <label className="mt-4 block">
          <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-(--pub-text-on-light)">
            Email saat booking
          </span>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="nama@email.com"
            required
            className={inputClass}
          />
        </label>
        {notice ? (
          <p role="alert" className="mt-4 rounded-[2px] bg-(--pub-sand-100) px-3 py-2 text-sm text-(--pub-error)">
            {notice}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={busy}
          className="mt-5 inline-flex h-12 w-full items-center justify-center rounded-[2px] bg-(--pub-copper-600) px-6 text-[11px] font-medium uppercase tracking-[0.12em] text-white hover:bg-(--pub-copper-700) disabled:opacity-60"
        >
          {busy ? "Mencari…" : "Cari booking"}
        </button>
      </form>
    </div>
  );
}
