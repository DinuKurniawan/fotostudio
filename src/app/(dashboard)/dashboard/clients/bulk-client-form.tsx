"use client";

import { useActionState, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/dashboard/overlay";
import { IconTrash } from "@/components/dashboard/icons";
import { bulkDeleteClients } from "@/lib/dashboard/actions";

type Result = { ok?: string; error?: string };

/** Wraps the client grid so per-card checkboxes become one bulk request.
 *  Deletion is two-step: arming shows exactly how many rows will go. */
export function BulkClientForm({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { show } = useToast();
  const [count, setCount] = useState(0);
  const [armed, setArmed] = useState(false);

  const [state, action, pending] = useActionState<Result, FormData>(async (prev, formData) => {
    const next = await bulkDeleteClients(prev, formData);
    if (next.ok) setCount(0);
    setArmed(false);
    return next;
  }, {});

  useEffect(() => {
    if (state.ok) {
      show("success", state.ok);
      router.refresh();
    } else if (state.error) {
      show("danger", state.error);
    }
  }, [state.ok, state.error, router, show]);

  return (
    <form
      action={action}
      onChange={(event) => {
        setCount(new FormData(event.currentTarget).getAll("id").length);
        setArmed(false);
      }}
      className="flex flex-col gap-4"
    >
      {children}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) px-4 py-3">
        <p aria-live="polite" className="text-[13px] text-(--dash-text-secondary)">
          {count === 0 ? "Centang klien untuk menghapus beberapa sekaligus." : `${count} klien dipilih.`}
        </p>
        {!armed ? (
          <button
            type="button"
            disabled={count === 0}
            onClick={() => setArmed(true)}
            className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) px-4 text-[13px] font-medium text-(--dash-danger-text) hover:bg-(--dash-danger-bg) disabled:opacity-40"
          >
            <IconTrash size={16} />
            Hapus terpilih
          </button>
        ) : (
          <span className="flex flex-wrap items-center gap-2">
            <span className="text-[13px] text-(--dash-text-secondary)">
              Klien dengan booking aktif akan dilewati.
            </span>
            <button
              type="submit"
              disabled={pending}
              className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-danger-text) px-4 text-[13px] font-medium text-white disabled:opacity-50"
            >
              <IconTrash size={16} />
              {pending ? "Menghapus…" : `Ya, hapus ${count}`}
            </button>
            <button
              type="button"
              onClick={() => setArmed(false)}
              className="inline-flex h-11 items-center rounded-(--dash-radius-pill) px-3 text-[13px] font-medium text-(--dash-text-secondary) hover:text-(--dash-ink)"
            >
              Batal
            </button>
          </span>
        )}
      </div>
    </form>
  );
}
