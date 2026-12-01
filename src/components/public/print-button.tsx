"use client";

export function PrintButton({ label, children }: { label: string; children?: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-(--pub-border-strong) px-4 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
    >
      {children}
      {label}
    </button>
  );
}
