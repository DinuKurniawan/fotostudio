"use client";

import { useEffect, useState } from "react";

type Section = { id: string; judul: string };

/** Sticky table of contents on desktop, a <details> dropdown on mobile.
 *  The mobile form is a plain link jump, so it works without this component. */
export function DocToc({ sections }: { sections: Section[] }) {
  const [active, setActive] = useState<string>(sections[0]?.id ?? "");

  useEffect(() => {
    const nodes = sections
      .map((section) => document.getElementById(section.id))
      .filter((node): node is HTMLElement => node !== null);
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <>
      <nav aria-label="Daftar isi" className="hidden lg:block">
        <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-(--pub-text-on-light-muted)">
          Daftar isi
        </p>
        <ol className="mt-4 flex flex-col gap-1 border-l border-(--pub-sand-200)">
          {sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={active === section.id ? "true" : undefined}
                className={`block border-l-2 py-1.5 pl-4 text-[13px] leading-[1.45] transition-colors ${
                  active === section.id
                    ? "border-(--pub-copper-500) text-(--pub-ink-900)"
                    : "-ml-px border-transparent text-(--pub-text-on-light-muted) hover:text-(--pub-ink-900)"
                }`}
              >
                {section.judul}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <details className="group border border-(--pub-sand-200) bg-white lg:hidden">
        <summary className="flex cursor-pointer items-center justify-between px-4 py-3 text-[11px] uppercase tracking-[0.12em] [&::-webkit-details-marker]:hidden">
          Daftar isi
          <span aria-hidden="true" className="text-base leading-none text-(--pub-text-on-light-muted) group-open:hidden">
            +
          </span>
          <span aria-hidden="true" className="hidden text-base leading-none text-(--pub-text-on-light-muted) group-open:block">
            −
          </span>
        </summary>
        <ol className="border-t border-(--pub-sand-200) px-4 py-3">
          {sections.map((section) => (
            <li key={section.id} className="border-b border-(--pub-sand-200) last:border-0">
              <a
                href={`#${section.id}`}
                className="block py-2 text-sm text-(--pub-text-on-light-muted) hover:text-(--pub-ink-900)"
              >
                {section.judul}
              </a>
            </li>
          ))}
        </ol>
      </details>
    </>
  );
}
