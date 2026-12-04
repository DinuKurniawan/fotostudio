"use client";

import Link from "next/link";
import { useTransition } from "react";
import { createInvoice, setBookingStatus } from "@/lib/dashboard/actions";
import { useToast } from "@/components/dashboard/overlay";
import type { BookingRow } from "./toolbar";

const actionClass =
  "inline-flex items-center py-1 text-[12px] font-medium text-(--dash-brand-700) hover:underline disabled:opacity-50";

/** Per-row quick actions. Everything runs through the same guarded server
 *  actions as the detail page, so a role that cannot edit gets an error instead
 *  of a hidden bypass. */
export function RowActions({ booking }: { booking: BookingRow }) {
  const [confirming, startConfirm] = useTransition();
  const [invoicing, startInvoice] = useTransition();
  const { show } = useToast();

  const chargeable = !["CANCELLED", "REJECTED", "REFUNDED"].includes(booking.status);

  const confirm = () => {
    startConfirm(async () => {
      const formData = new FormData();
      formData.set("kode", booking.kode);
      formData.set("status", "CONFIRMED");
      try {
        await setBookingStatus(formData);
        show("success", `${booking.kode} dikonfirmasi`);
      } catch (error) {
        show("danger", error instanceof Error ? error.message : "Gagal mengonfirmasi");
      }
    });
  };

  const invoice = () => {
    startInvoice(async () => {
      const formData = new FormData();
      formData.set("kode", booking.kode);
      try {
        const nomor = await createInvoice(formData);
        show("success", `Invoice ${nomor} dibuat`);
      } catch (error) {
        show("danger", error instanceof Error ? error.message : "Gagal membuat invoice");
      }
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3">
      <Link href={`/dashboard/bookings/${booking.kode}/edit`} className={actionClass}>
        Ubah
      </Link>
      <Link href={`/dashboard/bookings/${booking.kode}#pembayaran`} className={actionClass}>
        Bayar
      </Link>
      {booking.status === "PENDING" ? (
        <button type="button" onClick={confirm} disabled={confirming} className={actionClass}>
          {confirming ? "…" : "Konfirmasi"}
        </button>
      ) : null}
      {!booking.invoice && chargeable ? (
        <button type="button" onClick={invoice} disabled={invoicing} className={actionClass}>
          {invoicing ? "…" : "Invoice"}
        </button>
      ) : null}
      <a
        href={`https://wa.me/${booking.whatsapp.replace(/\D/g, "")}`}
        target="_blank"
        rel="noopener noreferrer"
        className={actionClass}
      >
        WA
      </a>
    </div>
  );
}
