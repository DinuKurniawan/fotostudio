"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { MESSAGE_PRIORITY } from "@/lib/dashboard/format";
import { updateMessageMeta } from "@/lib/dashboard/actions";
import { useToast } from "@/components/dashboard/overlay";

type Result = { ok?: string; error?: string };

export function MessageMetaForm({
  message,
  assignees,
}: {
  message: {
    id: string;
    priority: keyof typeof MESSAGE_PRIORITY;
    starred: boolean;
    internalNote: string | null;
    assignedTo: { id: string; name: string } | null;
  };
  assignees: { id: string; name: string }[];
}) {
  const router = useRouter();
  const { show } = useToast();
  const [state, action, pending] = useActionState<Result, FormData>(updateMessageMeta, {});

  useEffect(() => {
    if (state.ok) {
      show("success", state.ok);
      router.refresh();
    } else if (state.error) {
      show("danger", state.error);
    }
  }, [state, router, show]);

  return (
    <form action={action} className="mt-4 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-4">
      <input type="hidden" name="id" value={message.id} />
      <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-(--dash-text-secondary)">Triage internal</p>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-(--dash-text-secondary)">Prioritas</span>
          <select
            name="priority"
            defaultValue={message.priority}
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface) px-4 text-[13px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
          >
            {Object.entries(MESSAGE_PRIORITY).map(([value, meta]) => (
              <option key={value} value={value}>
                {meta.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-medium text-(--dash-text-secondary)">Petugas</span>
          <select
            name="assignedToId"
            defaultValue={message.assignedTo?.id ?? ""}
            className="h-11 rounded-(--dash-radius-pill) bg-(--dash-surface) px-4 text-[13px] text-(--dash-ink) outline-none focus:ring-2 focus:ring-(--dash-ink)"
          >
            <option value="">Belum ditugaskan</option>
            {assignees.map((assignee) => (
              <option key={assignee.id} value={assignee.id}>
                {assignee.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label className="mt-3 flex flex-col gap-1.5">
        <span className="text-[12px] font-medium text-(--dash-text-secondary)">Catatan internal</span>
        <textarea
          name="internalNote"
          rows={3}
          maxLength={2_000}
          defaultValue={message.internalNote ?? ""}
          placeholder="Konteks, janji tindak lanjut, atau hasil telepon…"
          className="rounded-(--dash-radius-inner) bg-(--dash-surface) p-3 text-[13px] text-(--dash-ink) outline-none placeholder:text-(--dash-text-tertiary) focus:ring-2 focus:ring-(--dash-ink)"
        />
      </label>

      <div className="mt-3 flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-11 items-center rounded-(--dash-radius-pill) bg-(--dash-ink) px-4 text-[13px] font-medium text-(--dash-surface) disabled:opacity-50"
        >
          {pending ? "Menyimpan…" : "Simpan detail"}
        </button>
      </div>
    </form>
  );
}
