"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { IconRefresh } from "./icons";

/** Forces a fresh server render. The timestamp is rendered on the server, so it
 *  updates when the refreshed RSC payload arrives. */
export function RefreshButton({ updatedAt }: { updatedAt: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <span className="text-[12px] text-(--dash-text-tertiary)">Diperbarui {updatedAt} WIB</span>
      <button
        type="button"
        onClick={() => start(() => router.refresh())}
        disabled={pending}
        className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken) disabled:opacity-60"
      >
        <IconRefresh size={16} className={pending ? "animate-spin" : undefined} />
        {pending ? "Memuat…" : "Segarkan"}
      </button>
      <span role="status" className="sr-only">
        {pending ? "Memuat data terbaru" : ""}
      </span>
    </div>
  );
}
