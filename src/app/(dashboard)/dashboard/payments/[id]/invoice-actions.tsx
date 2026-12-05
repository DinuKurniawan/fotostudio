"use client";

import { useTransition } from "react";
import { reopenInvoice, sendInvoiceEmail, setInvoiceDueDate, voidInvoice } from "@/lib/dashboard/actions";
import { toast } from "@/components/dashboard/overlay";

const base =
  "inline-flex h-10 items-center rounded-(--dash-radius-pill) px-4 text-[14px] font-medium disabled:opacity-50";

/** Invoice lifecycle buttons. Each action re-checks the role on the server. */
export function InvoiceActions({
  id,
  status,
  jatuhTempo,
}: {
  id: string;
  status: string;
  jatuhTempo: string;
}) {
  const [pending, start] = useTransition();

  const call = (action: (formData: FormData) => Promise<unknown>, formData: FormData, success: string) => {
    formData.set("id", id);
    start(async () => {
      try {
        await action(formData);
        toast("success", success);
      } catch (error) {
        toast("danger", error instanceof Error ? error.message : "Tindakan gagal");
      }
    });
  };

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      {status !== "VOID" && status !== "PAID" ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => call(sendInvoiceEmail, new FormData(), "Invoice dikirim ke email klien")}
          className={`${base} bg-(--dash-ink) text-(--dash-surface) hover:opacity-90`}
        >
          {pending ? "Memproses…" : "Kirim email"}
        </button>
      ) : null}

      {status === "SENT" || status === "DRAFT" ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => call(voidInvoice, new FormData(), "Invoice di-void")}
          className={`${base} bg-(--dash-surface-muted) text-(--dash-danger-text) hover:bg-(--dash-surface-sunken)`}
        >
          Void
        </button>
      ) : null}

      {status === "VOID" ? (
        <button
          type="button"
          disabled={pending}
          onClick={() => call(reopenInvoice, new FormData(), "Invoice dibuka kembali")}
          className={`${base} bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken)`}
        >
          Buka kembali
        </button>
      ) : null}

      <DueDateForm id={id} jatuhTempo={jatuhTempo} disabled={pending || status === "PAID" || status === "VOID"} />
    </div>
  );
}

function DueDateForm({ id, jatuhTempo, disabled }: { id: string; jatuhTempo: string; disabled: boolean }) {
  const [pending, start] = useTransition();

  return (
    <form
      className="flex items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        formData.set("id", id);
        start(async () => {
          try {
            await setInvoiceDueDate(formData);
            toast("success", "Jatuh tempo diperbarui");
          } catch (error) {
            toast("danger", error instanceof Error ? error.message : "Gagal mengubah jatuh tempo");
          }
        });
      }}
    >
      <label htmlFor="invoice-due" className="sr-only">Jatuh tempo baru</label>
      <input
        id="invoice-due"
        name="jatuhTempo"
        type="date"
        defaultValue={jatuhTempo}
        disabled={disabled || pending}
        className="h-10 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-3 text-[13px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink) disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={disabled || pending}
        className="inline-flex h-10 items-center rounded-(--dash-radius-pill) border border-(--dash-border) px-3 text-[13px] font-medium text-(--dash-ink) disabled:opacity-50"
      >
        {pending ? "…" : "Ubah jatuh tempo"}
      </button>
    </form>
  );
}
