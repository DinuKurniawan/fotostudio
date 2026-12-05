"use client";

import { IconPrinter } from "@/components/dashboard/icons";

/** Browser print dialog is the PDF export: the report page already has a
 *  dedicated print stylesheet, so no extra renderer or dependency is needed. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[13px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
    >
      <IconPrinter size={14} />
      Cetak / PDF
    </button>
  );
}
