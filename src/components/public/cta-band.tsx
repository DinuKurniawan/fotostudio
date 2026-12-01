import Link from "next/link";
import { ArrowRight, Calendar } from "./icons";

/** Sand band with a dark calendar disc, two-line serif title, supporting line, dark CTA. */
export function CtaBand({
  title,
  description,
  ctaLabel = "Book Now",
}: {
  title: string;
  description: string;
  ctaLabel?: string;
}) {
  return (
    <section className="bg-(--pub-sand-100) py-16 md:py-20">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col items-start gap-8 px-6 md:flex-row md:items-center md:px-10">
        <span
          aria-hidden="true"
          className="flex size-[72px] shrink-0 items-center justify-center rounded-full bg-(--pub-ink-900) text-white"
        >
          <Calendar className="size-7" />
        </span>
        <div className="flex-1">
          <h2 className="max-w-[24ch] font-display text-[clamp(26px,3vw,32px)] leading-[1.15] text-(--pub-text-on-light)">
            {title}
          </h2>
          <p className="mt-2 max-w-[52ch] text-sm text-(--pub-text-on-light-muted)">
            {description}
          </p>
        </div>
        <Link
          href="/booking"
          className="inline-flex h-12 shrink-0 items-center gap-3 rounded-[2px] bg-(--pub-ink-900) px-7 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-ink-800)"
        >
          {ctaLabel}
          <ArrowRight className="size-4" />        </Link>
      </div>
    </section>
  );
}
