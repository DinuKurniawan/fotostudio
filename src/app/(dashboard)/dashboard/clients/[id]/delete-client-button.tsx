"use client";

import { useActionState, useState } from "react";
import { unstable_rethrow } from "next/navigation";
import { IconTrash } from "@/components/dashboard/icons";
import { deleteClient } from "@/lib/dashboard/actions";

type Result = { error?: string };

/** Two-step delete: the first click only reveals the consequence and the
 *  confirm button, so a stray tap can't remove a client. */
export function DeleteClientButton({ client }: { client: { id: string; bookings: number } }) {
  const [confirming, setConfirming] = useState(false);

  const [state, action, pending] = useActionState<Result, FormData>(async (_prev, formData) => {
    try {
      await deleteClient(formData);
      return {};
    } catch (error) {
      unstable_rethrow(error);
      return { error: error instanceof Error ? error.message : "Gagal menghapus klien" };
    }
  }, {});

  return (
    <div className="mt-4 border-t border-(--dash-border) pt-4">
      {state.error ? (
        <p role="alert" className="mb-3 rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)">
          {state.error}
        </p>
      ) : null}
      {!confirming ? (
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) px-3 text-[13px] font-medium text-(--dash-danger-text) hover:bg-(--dash-danger-bg)"
        >
          <IconTrash size={16} />
          Hapus klien
        </button>
      ) : (
        <form action={action} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="id" value={client.id} />
          <p className="w-full text-[13px] text-(--dash-text-secondary)">
            {client.bookings > 0
              ? `Hapus data kontak? ${client.bookings} booking lama tetap tersimpan dengan data kontaknya.`
              : "Hapus data kontak ini? Tindakan ini tidak bisa dibatalkan."}
          </p>
          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-danger-text) px-4 text-[13px] font-medium text-white disabled:opacity-50"
          >
            <IconTrash size={16} />
            {pending ? "Menghapus…" : "Ya, hapus"}
          </button>
          <button
            type="button"
            onClick={() => setConfirming(false)}
            className="inline-flex h-11 items-center rounded-(--dash-radius-pill) px-4 text-[13px] font-medium text-(--dash-text-secondary) hover:text-(--dash-ink)"
          >
            Batal
          </button>
        </form>
      )}
    </div>
  );
}
