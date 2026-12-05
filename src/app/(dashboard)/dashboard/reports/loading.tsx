export default function ReportsLoading() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-5">
      <div className="h-[164px] rounded-(--dash-radius-card) bg-(--dash-surface-muted)" />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div key={index} className="h-[148px] rounded-[20px] bg-(--dash-surface-muted)" />
        ))}
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        <div className="h-[360px] rounded-(--dash-radius-card) bg-(--dash-surface-muted)" />
        <div className="h-[360px] rounded-(--dash-radius-card) bg-(--dash-surface-muted)" />
      </div>
      <p className="sr-only" role="status">
        Memuat laporan.
      </p>
    </div>
  );
}
