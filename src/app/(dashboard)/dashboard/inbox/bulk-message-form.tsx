"use client";

import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/dashboard/overlay";
import { IconArchive, IconClose, IconRefresh, IconTrash } from "@/components/dashboard/icons";
import { bulkMessages } from "@/lib/dashboard/actions";

type Result = { ok?: string; error?: string };

/** Wraps the message list so row checkboxes become one request. Archive and
 *  restore are reversible; delete arms first and shows the exact count. */
export function BulkMessageForm({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { show } = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const [count, setCount] = useState(0);
  const [armed, setArmed] = useState(false);

  const [state, action, pending] = useActionState<Result, FormData>(async (prev, formData) => {
    const next = await bulkMessages(prev, formData);
    if (next.ok) {
      formRef.current?.reset();
      setCount(0);
      setArmed(false);
    }
    return next;
  }, {});

  useEffect(() => {
    if (!state.ok) {
      if (state.error) show("danger", state.error);
      return;
    }
    show("success", state.ok);
    const url = new URL(window.location.href);
    url.searchParams.delete("pesan");
    window.history.replaceState(null, "", url);
    router.refresh();
  }, [state, router, show]);

  return (
    <form
      ref={formRef}
      action={action}
      onChange={(event) => {
        setCount(new FormData(event.currentTarget).getAll("id").length);
        setArmed(false);
      }}
      className="flex flex-col gap-2"
    >
      {children}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) px-4 py-3">
        <p aria-live="polite" className="text-[13px] text-(--dash-text-secondary)">
          {count === 0 ? "Centang pesan untuk mengarsipkan, memulihkan, menandai spam, atau menghapus." : `${count} pesan dipilih.`}
        </p>
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="submit"
            name="intent"
            value="ARCHIVE"
            disabled={count === 0 || pending}
            className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) px-3 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted) disabled:opacity-40"
          >
            <IconArchive size={16} />
            Arsipkan
          </button>
          <button
            type="submit"
            name="intent"
            value="RESTORE"
            disabled={count === 0 || pending}
            className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) px-3 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-muted) disabled:opacity-40"
          >
            <IconRefresh size={16} />
            Pulihkan
          </button>
          <button
            type="submit"
            name="intent"
            value="SPAM"
            disabled={count === 0 || pending}
            className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) px-3 text-[13px] font-medium text-(--dash-danger-text) hover:bg-(--dash-danger-bg) disabled:opacity-40"
          >
            <IconClose size={16} />
            Spam
          </button>
          {!armed ? (
            <button
              type="button"
              disabled={count === 0 || pending}
              onClick={() => setArmed(true)}
              className="inline-flex h-11 items-center gap-2 rounded-(--dash-radius-pill) px-3 text-[13px] font-medium text-(--dash-danger-text) hover:bg-(--dash-danger-bg) disabled:opacity-40"
            >
              <IconTrash size={16} />
              Hapus
            </button>
          ) : (
            <>
              <button
                type="submit"
                name="intent"
                value="DELETE"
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
            </>
          )}
        </div>
      </div>
    </form>
  );
}
