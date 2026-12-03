"use client";

import { createContext, useContext, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { errorText, primaryButton } from "@/components/dashboard/content-ui";
import { toast } from "@/components/dashboard/overlay";

const MarkDirtyContext = createContext<() => void>(() => {});

/** For custom controls that change the form without firing an input/change
 *  event (e.g. the bank combobox), so the save button still enables. */
export function useMarkDirty() {
  return useContext(MarkDirtyContext);
}

/** Shared settings form: dirty tracking, sticky save bar, and a leave warning
 *  (DESIGN-DASHBOARD.md §5.18). The save button stays disabled until a change. */
export function SettingsForm({
  action,
  children,
  submitLabel = "Simpan perubahan",
  note,
  resetOnSuccess = false,
}: {
  action: (formData: FormData) => Promise<void>;
  children: ReactNode;
  submitLabel?: string;
  note?: string;
  resetOnSuccess?: boolean;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [dirty, setDirty] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = "";
    }
    // In-app navigation doesn't fire beforeunload, so guard links too.
    function guardLink(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest("a[href]");
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      if (!href || href.startsWith("#")) return;
      if (!window.confirm("Perubahan belum disimpan. Tinggalkan halaman?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", guardLink, true);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", guardLink, true);
    };
  }, [dirty]);

  function submit(formData: FormData) {
    setError(null);
    start(async () => {
      try {
        await action(formData);
        setDirty(false);
        if (resetOnSuccess) formRef.current?.reset();
        toast("success", "Perubahan disimpan");
      } catch (cause) {
        setError(errorText(cause, "Gagal menyimpan perubahan"));
      }
    });
  }

  return (
    <MarkDirtyContext.Provider value={() => setDirty(true)}>
      <form
        ref={formRef}
        action={submit}
        onChange={() => setDirty(true)}
        className="flex flex-col gap-5"
      >
        {children}
        {error ? (
          <p
            role="alert"
            className="rounded-(--dash-radius-inner) bg-(--dash-danger-bg) px-3 py-2 text-[13px] text-(--dash-danger-text)"
          >
            {error}
          </p>
        ) : null}
        <div className="sticky bottom-0 z-10 -mx-6 -mb-6 mt-1 flex flex-wrap items-center justify-between gap-3 border-t border-(--dash-border) bg-(--dash-surface) px-6 py-4">
          <p className="text-[12px] text-(--dash-text-tertiary)">
            {note ?? (dirty ? "Ada perubahan yang belum disimpan." : "Semua perubahan tersimpan.")}
          </p>
          <button type="submit" disabled={!dirty || pending} className={primaryButton}>
            {pending ? "Menyimpan..." : submitLabel}
          </button>
        </div>
      </form>
    </MarkDirtyContext.Provider>
  );
}
