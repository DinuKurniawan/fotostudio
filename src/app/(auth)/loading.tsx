export default function AuthLoading() {
  return (
    <main className="grid min-h-dvh place-items-center bg-(--dash-bg) p-6">
      <div className="w-full max-w-[420px] animate-pulse rounded-(--dash-radius-shell) bg-(--dash-surface) p-8 motion-reduce:animate-none">
        <div aria-hidden="true" className="flex flex-col gap-3">
          <div className="h-3 w-24 rounded-full bg-(--dash-surface-muted)" />
          <div className="h-8 w-3/4 rounded-[6px] bg-(--dash-surface-muted)" />
          <div className="mt-4 h-11 w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted)" />
          <div className="h-11 w-full rounded-(--dash-radius-inner) bg-(--dash-surface-muted)" />
          <div className="h-12 w-full rounded-(--dash-radius-btn) bg-(--dash-surface-muted)" />
        </div>
        <p role="status" className="sr-only">
          Memuat halaman masuk…
        </p>
      </div>
    </main>
  );
}
