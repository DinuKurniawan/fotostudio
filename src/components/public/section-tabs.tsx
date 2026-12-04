"use client";

import { useEffect, useState } from "react";

type Tab = { slug: string; name: string; tab?: string };

/** Sticky anchor nav with scroll-spy. Links work without JS; the active
 *  underline is the only thing JS adds. */
export function SectionTabs({ categories }: { categories: Tab[] }) {
  const [active, setActive] = useState<string>(categories[0]?.slug ?? "");

  useEffect(() => {
    const sections = categories
      .map((category) => document.getElementById(`kategori-${category.slug}`))
      .filter((el): el is HTMLElement => el !== null);

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id.replace("kategori-", ""));
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [categories]);

  return (
    <nav
      aria-label="Kategori layanan"
      className="sticky top-[68px] z-20 border-y border-(--pub-sand-200) bg-[rgba(251,250,248,0.94)] backdrop-blur-sm"
    >
      <ul className="mx-auto flex w-full max-w-[1200px] gap-6 overflow-x-auto px-6 md:px-10 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((category) => {
          const isActive = category.slug === active;
          return (
            <li key={category.slug} className="shrink-0">
              <a
                href={`#kategori-${category.slug}`}
                aria-current={isActive ? "true" : undefined}
                className={`flex h-14 items-center border-b-2 text-[11px] uppercase tracking-[0.12em] transition-colors ${
                  isActive
                    ? "border-(--pub-copper-500) text-(--pub-ink-900)"
                    : "border-transparent text-(--pub-text-on-light-muted) hover:text-(--pub-ink-900)"
                }`}
              >
                {category.tab?.trim() || category.name}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
