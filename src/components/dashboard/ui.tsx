import type { ReactNode } from "react";
import Link from "next/link";
import { TONE_CLASS, type Tone } from "@/lib/dashboard/format";
import { IconArrowDown, IconArrowUp } from "./icons";

export function Card({
  children,
  className = "",
  title,
  subtitle,
  action,
  padded = true,
}: {
  children?: ReactNode;
  className?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  padded?: boolean;
}) {
  return (
    <section
      className={`rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) shadow-(--dash-shadow-sm) ${padded ? "p-6" : ""} ${className}`}
    >
      {title ? (
        <header className={`flex flex-wrap items-start justify-between gap-3 ${padded ? "" : "p-6 pb-0"}`}>
          <div>
            <h2 className="text-[20px] font-semibold leading-7 tracking-[-0.01em] text-(--dash-ink)">{title}</h2>
            {subtitle ? <p className="mt-1 text-[14px] leading-5 text-(--dash-text-secondary)">{subtitle}</p> : null}
          </div>
          {action ? <div className="flex items-center gap-2">{action}</div> : null}
        </header>
      ) : null}
      {children ? <div className={title ? "mt-5" : ""}>{children}</div> : null}
    </section>
  );
}

export function Badge({
  tone,
  children,
  dot = true,
  className = "",
}: {
  tone: Tone;
  children: ReactNode;
  dot?: boolean;
  className?: string;
}) {
  const t = TONE_CLASS[tone];
  return (
    <span
      className={`inline-flex h-6 items-center gap-1.5 rounded-(--dash-radius-pill) px-2.5 text-[12px] font-medium ${t.bg} ${t.text} ${className}`}
    >
      {dot ? <i aria-hidden="true" className={`size-1.5 rounded-full ${t.dot}`} /> : null}
      {children}
    </span>
  );
}

export function StatusDot({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-[14px] text-(--dash-ink)">
      <i aria-hidden="true" className={`size-2 rounded-full ${TONE_CLASS[tone].dot}`} />
      {children}
    </span>
  );
}

/** Trend badge. `positiveIsGood` flips the colour for metrics where down is good. */
export function TrendBadge({ value, positiveIsGood = true }: { value: number | null; positiveIsGood?: boolean }) {
  if (value === null) {
    return <span className="text-[12px] text-(--dash-text-tertiary)">Belum ada pembanding</span>;
  }
  if (value === 0) {
    return (
      <span className="inline-flex h-[22px] items-center rounded-(--dash-radius-pill) bg-(--dash-neutral-bg) px-2 text-[12px] font-medium text-(--dash-neutral-text)">
        0%
      </span>
    );
  }
  const up = value > 0;
  const good = positiveIsGood ? up : !up;
  const tone = good ? "success" : "danger";
  const Icon = up ? IconArrowUp : IconArrowDown;
  return (
    <span
      className={`inline-flex h-[22px] items-center gap-1 rounded-(--dash-radius-pill) px-2 text-[12px] font-medium ${TONE_CLASS[tone].bg} ${TONE_CLASS[tone].text}`}
    >
      <Icon size={12} />
      <span className="tabular">{Math.abs(value)}%</span>
    </span>
  );
}

export function StatCard({
  label,
  value,
  trend,
  trendLabel,
  href,
  highlight = false,
  icon,
  positiveIsGood = true,
}: {
  label: string;
  value: string;
  trend?: number | null;
  trendLabel?: string;
  href?: string;
  highlight?: boolean;
  icon?: ReactNode;
  positiveIsGood?: boolean;
}) {
  const body = (
    <>
      <div className="flex items-start justify-between gap-3">
        <span className={`text-[14px] ${highlight ? "font-semibold text-white" : "text-(--dash-text-secondary)"}`}>
          {label}
        </span>
        {icon ? (
          <span
            aria-hidden="true"
            className={`grid size-9 place-items-center rounded-full ${
              highlight ? "bg-white/20 text-white" : "bg-(--dash-surface) text-(--dash-ink)"
            }`}
          >
            {icon}
          </span>
        ) : null}
      </div>
      <p
        className={`tabular mt-6 text-[28px] font-semibold leading-9 tracking-[-0.02em] ${
          highlight ? "text-white" : "text-(--dash-ink)"
        }`}
      >
        {value}
      </p>
      {trend !== undefined || trendLabel ? (
        <div className="mt-2 flex flex-wrap items-center gap-2">
          {trend !== undefined ? (
            highlight ? (
              <span className="inline-flex h-[22px] items-center rounded-(--dash-radius-pill) bg-black/10 px-2 text-[12px] font-medium text-white">
                {trend === null ? "–" : `${trend > 0 ? "↑" : trend < 0 ? "↓" : ""} ${Math.abs(trend)}%`}
              </span>
            ) : (
              <TrendBadge value={trend} positiveIsGood={positiveIsGood} />
            )
          ) : null}
          <span className={`text-[12px] ${highlight ? "text-white" : "text-(--dash-text-secondary)"}`}>
            {trendLabel ?? "Bulan ini"}
          </span>
        </div>
      ) : null}
    </>
  );

  const shell = `rounded-[20px] p-5 transition-colors ${
    highlight
      ? "text-white"
      : "bg-(--dash-surface-muted) text-(--dash-ink) hover:bg-(--dash-surface-sunken)"
  }`;

  if (!href) {
    return (
      <article className={shell} style={highlight ? { background: "var(--dash-gradient-brand)" } : undefined}>
        {body}
      </article>
    );
  }

  return (
    <Link
      href={href}
      className={`${shell} dash-focus block`}
      style={highlight ? { background: "var(--dash-gradient-brand)" } : undefined}
    >
      {body}
    </Link>
  );
}

export function ProgressBar({
  value,
  max,
  label,
  hint,
}: {
  value: number;
  max: number;
  label?: string;
  hint?: string;
}) {
  const pct = max <= 0 ? 0 : Math.min(100, Math.round((value / max) * 100));
  const done = pct >= 100;
  return (
    <div>
      <div
        role="progressbar"
        aria-valuenow={Math.min(Math.max(value, 0), max)}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuetext={`${pct}%${hint ? ` ${hint}` : ""}`}
        aria-label={label ?? "Progres"}
        className="h-3 w-full overflow-hidden rounded-(--dash-radius-pill) bg-(--dash-surface-sunken)"
        style={{ backgroundImage: "var(--dash-hatch-muted)" }}
      >
        <div
          className="h-full rounded-(--dash-radius-pill) transition-[width] duration-[600ms] ease-out"
          style={{ width: `${pct}%`, background: done ? "var(--dash-success)" : "var(--dash-brand-500)" }}
        />
      </div>
      <div className="mt-2 flex items-center justify-between gap-3 text-[12px] text-(--dash-text-secondary)">
        <span>
          <strong className="tabular text-[13px] font-semibold text-(--dash-ink)">{pct}%</strong>
          {hint ? ` ${hint}` : ""}
        </span>
        {done ? (
          <span className="font-medium text-(--dash-success-text)">Target tercapai</span>
        ) : (
          <span className="tabular text-[13px] font-semibold text-(--dash-ink)">{rpSafe(max)}</span>
        )}
      </div>
    </div>
  );
}

function rpSafe(value: number) {
  return `Rp ${new Intl.NumberFormat("id-ID").format(value)}`;
}

export function PageHeader({
  title,
  description,
  actions,
  breadcrumb,
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  breadcrumb?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {breadcrumb ? <div className="mb-2 text-[13px] text-(--dash-text-secondary)">{breadcrumb}</div> : null}
        <h1 className="text-[32px] font-semibold leading-10 tracking-[-0.02em] text-(--dash-ink)">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-[70ch] text-[14px] leading-5 text-(--dash-text-secondary)">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3 md:shrink-0">{actions}</div> : null}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
      <span className="grid size-20 place-items-center rounded-full bg-(--dash-surface-muted) text-(--dash-text-tertiary)">
        {icon ?? <IconInfoPlaceholder />}
      </span>
      <p className="mt-5 text-[16px] font-semibold text-(--dash-ink)">{title}</p>
      {description ? (
        <p className="mt-1 max-w-[46ch] text-[14px] leading-5 text-(--dash-text-secondary)">{description}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </div>
  );
}

function IconInfoPlaceholder() {
  return (
    <svg viewBox="0 0 24 24" width={40} height={40} fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M3 9h18M8 14h8" strokeLinecap="round" />
    </svg>
  );
}
