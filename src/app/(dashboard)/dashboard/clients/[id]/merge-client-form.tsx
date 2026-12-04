"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/dashboard/overlay";
import { IconMerge } from "@/components/dashboard/icons";
import { mergeClients } from "@/lib/dashboard/actions";

type Duplicate = { id: string; nama: string; email: string; whatsapp: string };
type Result = { ok?: boolean; error?: string };

/** Pick the duplicate to fold into this client. All of its bookings move here;
 *  the duplicate row is removed after the transaction commits. */
export function MergeClientForm({ client, duplicates }: { client: { id: string; nama: string }; duplicates: Duplicate[] }) {
  const router = useRouter();
  const { show } = useToast();

  const [state, action, pending] = useActionState<Result, FormData>(async (_prev, formData) => {
    try {
      await mergeClients(formData);
      return { ok: true };
    } catch (error) {
      return { error: error instanceof Error ? error.message : "Gagal menggabungkan klien" };
    }
  }, {});

  useEffect(() => {
    if (!state.ok) return;
    show("success", `Duplikat digabungkan ke ${client.nama}`);
    router.refresh();
  }, [state.ok, client.nama, router, show]);

  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="primaryId" value={client.id} />
      <p className="text-[13px] text-(--dash-text-secondary)">
        Semua booking dan tag klien duplikat dipindahkan ke halaman ini, lalu baris duplikat dihapus.
      </p>
      {state.error ? (
        <p role="alert" className="rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)">
          {state.error}
        </p>
      ) : null}
      <label className="flex flex-col gap-1.5">
        <span className="text-[13px] font-medium text-(--dash-text-secondary)">Klien duplikat</span>
        <select
          name="secondaryId"
          required
          defaultValue=""
          className="h-11 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-3 text-[14px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
        >
          <option value="" disabled>
            Pilih klien…
          </option>
          {duplicates.map((duplicate) => (
            <option key={duplicate.id} value={duplicate.id}>
              {duplicate.nama} — {duplicate.email} · {duplicate.whatsapp}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 items-center justify-center gap-2 rounded-(--dash-radius-pill) border border-(--dash-border) px-4 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted) disabled:opacity-50"
      >
        <IconMerge size={16} />
        {pending ? "Menggabungkan…" : "Gabungkan & hapus duplikat"}
      </button>
    </form>
  );
}
