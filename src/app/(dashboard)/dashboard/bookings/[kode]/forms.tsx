"use client";

import { useTransition } from "react";
import type { BookingStatus } from "@/generated/prisma/enums";
import { BOOKING_FLOW, BOOKING_STATUS, rp } from "@/lib/dashboard/format";
import { recordPayment, setBookingStatus } from "@/lib/dashboard/actions";
import { toast } from "@/components/dashboard/overlay";

const ACTIONS: { status: BookingStatus; label: string; primary?: boolean }[] = [
  { status: "CONFIRMED", label: "Konfirmasi", primary: true },
  { status: "IN_PROGRESS", label: "Mulai sesi", primary: true },
  { status: "COMPLETED", label: "Tandai selesai", primary: true },
  { status: "REJECTED", label: "Tolak" },
  { status: "CANCELLED", label: "Batalkan" },
  { status: "REFUNDED", label: "Refund" },
];

export function StatusForm({ kode, status }: { kode: string; status: BookingStatus }) {
  const [pending, start] = useTransition();
  const allowed = BOOKING_FLOW[status];
  const actions = ACTIONS.filter((action) => allowed.includes(action.status));
  if (actions.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2">
      {actions.map((action) => (
        <button
          key={action.status}
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const formData = new FormData();
              formData.set("kode", kode);
              formData.set("status", action.status);
              try {
                await setBookingStatus(formData);
                toast("success", `Booking ${kode} → ${BOOKING_STATUS[action.status].label}`);
              } catch {
                toast("danger", "Gagal mengubah status. Coba lagi.");
              }
            })
          }
          className={`inline-flex h-10 items-center rounded-(--dash-radius-pill) px-4 text-[14px] font-medium disabled:opacity-50 ${
            action.primary
              ? "bg-(--dash-ink) text-(--dash-surface) hover:opacity-90"
              : "bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
          }`}
        >
          {action.label}
        </button>
      ))}
    </div>
  );
}

export function PaymentForm({ kode, remaining }: { kode: string; remaining: number }) {
  const [pending, start] = useTransition();

  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const formData = new FormData(form);
        formData.set("kode", kode);
        start(async () => {
          try {
            await recordPayment(formData);
            toast("success", "Pembayaran tercatat");
            form.reset();
          } catch (error) {
            toast(
              "danger",
              error instanceof Error ? error.message : "Gagal mencatat pembayaran. Periksa jumlah lalu coba lagi.",
            );
          }
        });
      }}
    >
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-(--dash-text-secondary)">Jumlah (Rp)</span>
        <input
          name="jumlah"
          type="number"
          min={1}
          max={remaining > 0 ? remaining : undefined}
          step={1}
          defaultValue={remaining > 0 ? remaining : undefined}
          required
          aria-describedby="payment-remaining"
          className="tabular h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-4 text-right text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
        />
        <span id="payment-remaining" className="text-[12px] leading-5 text-(--dash-text-tertiary)">
          {remaining > 0
            ? `Sisa tagihan ${rp(remaining)}. Nominal tidak boleh melebihi sisa.`
            : "Booking ini sudah lunas; pembayaran tambahan tidak diperlukan."}
        </span>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-(--dash-text-secondary)">Metode</span>
          <select name="metode" className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)">
            <option value="TRANSFER">Transfer</option>
            <option value="CASH">Tunai</option>
            <option value="VA">Virtual Account</option>
            <option value="EWALLET">E-wallet</option>
            <option value="QRIS">QRIS</option>
            <option value="CARD">Kartu</option>
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="text-[13px] font-medium text-(--dash-text-secondary)">Catatan</span>
          <input name="catatan" placeholder="opsional" className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)" />
        </label>
      </div>
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-(--dash-text-secondary)">Tautan bukti transfer</span>
        <input
          name="buktiUrl"
          type="url"
          inputMode="url"
          placeholder="https://… (opsional)"
          className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
        />
      </label>
      <button
        type="submit"
        disabled={pending || remaining <= 0}
        className="h-11 rounded-(--dash-radius-pill) bg-(--dash-ink) text-[14px] font-medium text-(--dash-surface) disabled:opacity-50"
      >
        {pending ? "Menyimpan…" : "Catat pembayaran"}
      </button>
    </form>
  );
}
