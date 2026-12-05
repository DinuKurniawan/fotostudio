import { compactRp } from "@/lib/dashboard/format";
import { IconChart } from "./icons";

type Point = { label: string; pendapatan: number };

/** Monthly revenue bars — DESIGN-DASHBOARD.md §4.7. Inline SVG-free: the data is
 *  a dozen rectangles. Values are also available as a table, since a hover
 *  title is useless on touch and invisible to screen readers. */
export function BarChart({
  data,
  height = 220,
  title = "Pendapatan per bulan",
}: {
  data: Point[];
  height?: number;
  title?: string;
}) {
  const max = Math.max(1, ...data.map((point) => point.pendapatan));
  const ceiling = Math.ceil(max / 1_000_000) * 1_000_000 || 1_000_000;
  const ticks = [ceiling, ceiling * 0.75, ceiling * 0.5, ceiling * 0.25, 0];
  const chartHeight = height - 28;
  const empty = data.every((point) => point.pendapatan === 0);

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
    <div className="flex flex-col">
      <div role="img" aria-label={`${title}, ${data.length} periode`}>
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
              {data.map((point, index) => {
                const pct = (point.pendapatan / ceiling) * 100;
                return (
                  <div
                    key={point.label}
                    className="group relative flex h-full min-w-0 flex-1 flex-col justify-end"
                    title={`${point.label}: ${compactRp(point.pendapatan)}`}
                  >
                    <div
                      className="dash-grow-y w-full rounded-t-[6px]"
                      style={{
                        height: `${pct}%`,
                        background: "var(--dash-hatch-brand)",
                        animationDelay: `${index * 40}ms`,
                      }}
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
        <p className="mt-2 text-right text-[12px] text-(--dash-text-secondary)">
          {title}
        </p>
      </div>

      <details className="mt-3 border-t border-(--dash-border) pt-3">
        <summary className="cursor-pointer text-[12px] font-medium text-(--dash-brand-700) marker:text-(--dash-text-tertiary)">
          Lihat nilai per periode
        </summary>
        <div className="mt-2 max-h-60 overflow-auto">
          <table className="w-full text-left text-[12px]">
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr className="text-(--dash-text-tertiary)">
                <th scope="col" className="py-1 font-medium">Bulan</th>
                <th scope="col" className="py-1 text-right font-medium">Pendapatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--dash-border)">
              {data.map((point) => (
                <tr key={point.label}>
                  <th scope="row" className="py-1.5 font-normal text-(--dash-text-secondary)">{point.label}</th>
                  <td className="tabular py-1.5 text-right text-(--dash-ink)">{compactRp(point.pendapatan)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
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

/** Booking count over time. Inline SVG rather than a chart package: the series
 *  is already bucketed by the report query. Values stay available as a table. */
export function LineChart({
  data,
  label = "Booking",
  height = 200,
}: {
  data: { label: string; value: number }[];
  label?: string;
  height?: number;
}) {
  const empty = data.length === 0 || data.every((point) => point.value === 0);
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

  const width = 600;
  const padding = 12;
  const max = Math.max(1, ...data.map((point) => point.value));
  const step = data.length > 1 ? (width - padding * 2) / (data.length - 1) : 0;
  const points = data.map((point, index) => ({
    x: data.length === 1 ? width / 2 : padding + index * step,
    y: padding + (1 - point.value / max) * (height - padding * 2),
  }));
  const path = points
    .map((point, index) => `${index === 0 ? "M" : "L"}${point.x.toFixed(1)} ${point.y.toFixed(1)}`)
    .join(" ");
  const area = `${path} L${points[points.length - 1]!.x.toFixed(1)} ${height - padding} L${points[0]!.x.toFixed(1)} ${height - padding} Z`;
  const labelEvery = Math.max(1, Math.ceil(data.length / 8));

  return (
    <div className="flex flex-col">
      <div role="img" aria-label={`${label} per periode, maksimum ${max}`}>
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="w-full" style={{ height }}>
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
            <line
              key={ratio}
              x1={0}
              x2={width}
              y1={padding + ratio * (height - padding * 2)}
              y2={padding + ratio * (height - padding * 2)}
              stroke="var(--dash-border)"
              strokeDasharray="4 4"
              vectorEffect="non-scaling-stroke"
            />
          ))}
          <path d={area} fill="var(--dash-brand-50)" />
          <path
            d={path}
            fill="none"
            stroke="var(--dash-brand-500)"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
      <div aria-hidden="true" className="mt-2 flex gap-2 text-center text-[12px] text-(--dash-text-tertiary)">
        {data.map((point, index) => (
          <span key={`${point.label}-${index}`} className="min-w-0 flex-1 truncate">
            {index % labelEvery === 0 ? point.label : ""}
          </span>
        ))}
      </div>

      <details className="mt-3 border-t border-(--dash-border) pt-3">
        <summary className="cursor-pointer text-[12px] font-medium text-(--dash-brand-700) marker:text-(--dash-text-tertiary)">
          Lihat nilai per periode
        </summary>
        <div className="mt-2 max-h-60 overflow-auto">
          <table className="w-full text-left text-[12px]">
            <caption className="sr-only">{label} per periode</caption>
            <thead>
              <tr className="text-(--dash-text-tertiary)">
                <th scope="col" className="py-1 font-medium">Periode</th>
                <th scope="col" className="py-1 text-right font-medium">{label}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-(--dash-border)">
              {data.map((point, index) => (
                <tr key={`${point.label}-${index}`}>
                  <th scope="row" className="py-1.5 font-normal text-(--dash-text-secondary)">{point.label}</th>
                  <td className="tabular py-1.5 text-right text-(--dash-ink)">{point.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
