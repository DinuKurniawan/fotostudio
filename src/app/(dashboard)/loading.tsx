/** Route-level loading boundary for every dashboard page. Pages that stream
 *  their own data keep their inline skeletons; this covers navigation. */
export default function DashboardLoading() {
  return (
    <div aria-busy="true" className="flex flex-col gap-5">
      <span role="status" className="sr-only">Memuat halaman…</span>
      <div aria-hidden="true" className="animate-pulse">
        <div className="h-10 w-72 max-w-full rounded bg-(--dash-surface-muted)" />
        <div className="mt-2 h-4 w-96 max-w-full rounded bg-(--dash-surface-muted)" />
        <div className="mt-6 grid gap-5 xl:grid-cols-12">
          <div className="h-56 rounded-(--dash-radius-card) bg-(--dash-surface-muted) xl:col-span-4" />
          <div className="h-56 rounded-(--dash-radius-card) bg-(--dash-surface-muted) xl:col-span-4" />
          <div className="h-56 rounded-(--dash-radius-card) bg-(--dash-surface-muted) xl:col-span-4" />
          <div className="h-64 rounded-(--dash-radius-card) bg-(--dash-surface-muted) xl:col-span-12" />
        </div>
      </div>
    </div>
  );
}
