import { compactRp } from "@/lib/dashboard/format";
import { IconChart } from "./icons";

type Point = { label: string; pendapatan: number; pengeluaran: number };

/** Stacked bar chart — DESIGN-DASHBOARD.md §4.7. Inline SVG, no chart library:
 *  the data is a dozen rows and the shapes are rectangles. */
export function BarChart({ data, height = 220 }: { data: Point[]; height?: number }) {
  const max = Math.max(1, ...data.map((point) => point.pendapatan + point.pengeluaran));
  const ceiling = Math.ceil(max / 1_000_000) * 1_000_000 || 1_000_000;
  const ticks = [ceiling, ceiling * 0.75, ceiling * 0.5, ceiling * 0.25, 0];
  const chartHeight = height - 28;
  const empty = data.every((point) => point.pendapatan + point.pengeluaran === 0);

  if (empty) {
    return (
      <div className="flex flex-col items-center justify-center rounded-(--dash-radius-inner) bg-(--dash-surface-muted) px-6 py-12 text-center">
        <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-(--dash-surface) text-(--dash-text-tertiary)">
          <IconChart size={22} />
        </span>
        <p className="mt-3 text-[13px] text-(--dash-text-secondary)">Belum ada data untuk periode ini.</p>
      </div>
    );
  }

  return (
    <div role="img" aria-label={`Grafik pendapatan dan pengeluaran ${data.length} bulan terakhir`}>
      <div className="flex min-w-0 gap-3">
        <div className="flex flex-col justify-between whitespace-nowrap pb-7 text-right text-[12px] text-(--dash-text-tertiary)">
          {ticks.map((tick) => (
            <span key={tick} className="tabular">
              {tick === 0 ? "0" : compactRp(tick).replace("Rp ", "")}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1">
          <div aria-hidden="true" className="absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between">
            {ticks.map((tick) => (
              <span key={tick} className="border-t border-dashed border-(--dash-border)" />
            ))}
          </div>
          <div className="relative flex min-w-0 items-end gap-2" style={{ height: chartHeight }}>
            {data.map((point) => {
              const total = point.pendapatan + point.pengeluaran;
              const totalPct = (total / ceiling) * 100;
              const revenuePct = total === 0 ? 0 : (point.pendapatan / total) * totalPct;
              const costPct = total === 0 ? 0 : (point.pengeluaran / total) * totalPct;
              return (
                <div
                  key={point.label}
                  className="group relative flex h-full min-w-0 flex-1 flex-col justify-end"
                  title={`${point.label}: pendapatan ${compactRp(point.pendapatan)}, pengeluaran ${compactRp(point.pengeluaran)}`}
                >
                  <div
                    className="w-full rounded-t-[6px]"
                    style={{ height: `${revenuePct}%`, background: "var(--dash-hatch-brand)" }}
                    aria-hidden="true"
                  />
                  <div
                    className="w-full rounded-t-[6px] bg-(--dash-ink)"
                    style={{ height: `${costPct}%` }}
                    aria-hidden="true"
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-2 flex min-w-0 gap-2 text-center text-[12px] text-(--dash-text-tertiary)">
            {data.map((point, index) => (
              <span key={point.label} className="min-w-0 flex-1 truncate">
                {index % 2 === 0 ? point.label : ""}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-4 flex items-center justify-end gap-4 text-[12px] text-(--dash-text-secondary)">
        <span className="inline-flex items-center gap-1.5">
          <i aria-hidden="true" className="size-2 rounded-[2px]" style={{ background: "var(--dash-hatch-brand)" }} />
          Pendapatan
        </span>
        <span className="inline-flex items-center gap-1.5">
          <i aria-hidden="true" className="size-2 rounded-[2px] bg-(--dash-ink)" />
          Pengeluaran
        </span>
      </div>
    </div>
  );
}

export function DonutChart({
  slices,
  total,
  centerLabel,
}: {
  slices: { label: string; value: number; color: string }[];
  total: number;
  centerLabel: string;
}) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
      <svg viewBox="0 0 140 140" className="size-[140px] shrink-0" role="img" aria-label={`Distribusi ${centerLabel}`}>
        <circle cx="70" cy="70" r={radius} fill="none" stroke="var(--dash-surface-sunken)" strokeWidth="16" />
        {total > 0
          ? slices.map((slice) => {
              const length = (slice.value / total) * circumference;
              const dash = `${length} ${circumference - length}`;
              const element = (
                <circle
                  key={slice.label}
                  cx="70"
                  cy="70"
                  r={radius}
                  fill="none"
                  stroke={slice.color}
                  strokeWidth="16"
                  strokeDasharray={dash}
                  strokeDashoffset={-offset}
                  transform="rotate(-90 70 70)"
                />
              );
              offset += length;
              return element;
            })
          : null}
        <text x="70" y="66" textAnchor="middle" className="fill-(--dash-ink) text-[18px] font-semibold" style={{ fontVariantNumeric: "tabular-nums" }}>
          {total}
        </text>
        <text x="70" y="84" textAnchor="middle" className="fill-(--dash-text-tertiary) text-[11px]">
          total
        </text>
      </svg>
      <ul className="w-full min-w-0 space-y-2 text-[13px] sm:flex-1">
        {slices.map((slice) => (
          <li key={slice.label} className="flex items-center justify-between gap-4">
            <span className="inline-flex min-w-0 items-center gap-2 text-(--dash-text-secondary)">
              <i aria-hidden="true" className="size-2.5 shrink-0 rounded-full" style={{ background: slice.color }} />
              {slice.label}
            </span>
            <span className="tabular shrink-0 font-medium text-(--dash-ink)">
              {total === 0 ? "0%" : `${Math.round((slice.value / total) * 100)}%`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
