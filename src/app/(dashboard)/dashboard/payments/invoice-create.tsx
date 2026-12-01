"use client";

import { useTransition } from "react";
import { createInvoice } from "@/lib/dashboard/actions";
import { toast } from "@/components/dashboard/overlay";

export function InvoiceCreateButton({ kode }: { kode: string }) {
  const [pending, start] = useTransition();

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const formData = new FormData();
          formData.set("kode", kode);
          try {
            const nomor = await createInvoice(formData);
            toast("success", `Invoice ${nomor} dibuat`);
          } catch (error) {
            toast("danger", error instanceof Error ? error.message : "Gagal membuat invoice");
          }
        })
      }
      className="h-9 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3 text-[12px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken) disabled:opacity-50"
    >
      {pending ? "Membuat…" : "Buat invoice"}
    </button>
  );
}
