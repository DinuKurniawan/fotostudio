"use client";

/** Route-level error boundary for the dashboard segment. Keeps a failing query
 *  from blanking the whole shell, and shows the message for support. */
export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="w-full max-w-[560px] rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-6 shadow-(--dash-shadow-sm)">
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-(--dash-danger-bg) text-[20px] text-(--dash-danger-text)">
          !
        </span>
        <h1 className="mt-4 text-[20px] font-semibold text-(--dash-ink)">Halaman gagal dimuat</h1>
        <p className="mt-2 text-[14px] leading-5 text-(--dash-text-secondary)">
          Data dashboard tidak bisa diambil. Coba lagi; bila tetap gagal, periksa koneksi database.
        </p>
        {error.digest ? (
          <p className="mt-3 rounded-(--dash-radius-inner) bg-(--dash-surface-muted) p-3 font-mono text-[12px] text-(--dash-text-secondary)">
            Kode kesalahan: {error.digest}
          </p>
        ) : null}
        <button
          type="button"
          onClick={reset}
          className="mt-5 h-11 rounded-(--dash-radius-pill) bg-(--dash-ink) px-5 text-[14px] font-medium text-(--dash-surface)"
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}
