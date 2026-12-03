"use client";

import Link from "next/link";
import type { CategorySlug } from "@/lib/categories";
import { rememberCategory } from "@/lib/public-storage";

type Tab = { slug: CategorySlug; name: string; tab: string };

/** Sticky category filter. Plain links: the filter lives in ?kategori=, so
 *  the browser back button and shared URLs both work. */
export function CategoryTabs({ active, categories }: { active?: CategorySlug; categories: Tab[] }) {
  const items = [
    { slug: undefined as CategorySlug | undefined, name: "Semua", label: "Semua" },
    ...categories.map((category) => ({
      slug: category.slug,
      name: category.name,
      label: category.tab,
    })),
  ];

  return (
    <nav
      aria-label="Filter kategori portofolio"
      className="sticky top-[68px] z-20 border-y border-(--pub-sand-200) bg-[rgba(251,250,248,0.94)] backdrop-blur-sm"
    >
      <ul className="mx-auto flex w-full max-w-[1200px] gap-6 overflow-x-auto px-6 md:px-10 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((item) => {
          const isActive = item.slug === active;
          return (
            <li key={item.name} className="shrink-0">
              <Link
                href={item.slug ? `/portofolio?kategori=${item.slug}` : "/portofolio"}
                scroll={false}
                onClick={() => rememberCategory(item.slug ?? null)}
                aria-current={isActive ? "page" : undefined}
                title={item.name}
                className={`flex h-14 items-center border-b-2 text-[11px] uppercase tracking-[0.12em] transition-colors ${
                  isActive
                    ? "border-(--pub-copper-500) text-(--pub-ink-900)"
                    : "border-transparent text-(--pub-text-on-light-muted) hover:text-(--pub-ink-900)"
                }`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
