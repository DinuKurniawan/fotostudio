import Link from "next/link";
import { ArrowRight } from "./icons";

type Props = {
  title: string;
  description: string;
  action?: { label: string; href: string };
};

/** Honest placeholder for a section whose database table has no published rows.
 *  It explains why the section is empty and gives the visitor a next step. */
export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="border border-(--pub-sand-200) bg-white px-6 py-10 text-center md:px-10 md:py-14">
      <span aria-hidden="true" className="mx-auto block h-px w-10 bg-(--pub-copper-600)" />
      <h2 className="mt-6 font-display text-[clamp(22px,2.6vw,30px)] leading-[1.2] text-(--pub-text-on-light)">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-[52ch] text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
        {description}
      </p>
      {action ? (
        <Link
          href={action.href}
          className="mt-7 inline-flex h-11 items-center gap-2 rounded-[2px] border border-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
        >
          {action.label}
          <ArrowRight className="size-3.5" />
        </Link>
      ) : null}
    </div>
  );
}
