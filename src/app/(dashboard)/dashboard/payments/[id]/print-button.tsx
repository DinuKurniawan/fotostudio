"use client";

/** The printed invoice page is the PDF: no server-side renderer is installed,
 *  so the browser's own "Save as PDF" produces the file. */
export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-10 items-center gap-2 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink) hover:bg-(--dash-surface-sunken) print:hidden"
    >
      Cetak / PDF
    </button>
  );
}
