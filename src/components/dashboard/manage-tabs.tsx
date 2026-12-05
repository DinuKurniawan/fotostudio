"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/dashboard/manage", label: "Ringkasan" },
  { href: "/dashboard/manage/beranda", label: "Beranda" },
  { href: "/dashboard/manage/tentang", label: "Tentang Kami" },
  { href: "/dashboard/manage/kontak", label: "Kontak" },
  { href: "/dashboard/manage/portofolio", label: "Portofolio" },
  { href: "/dashboard/manage/layanan", label: "Layanan" },
  { href: "/dashboard/manage/studio", label: "Studio" },
  { href: "/dashboard/manage/testimoni", label: "Testimoni" },
  { href: "/dashboard/manage/blog", label: "Blog" },
  { href: "/dashboard/manage/faq", label: "FAQ" },
  { href: "/dashboard/manage/karier", label: "Karier" },
];

export function ManageTabs() {
  const pathname = usePathname();

  return (
    <nav aria-label="Sub-navigasi Manage" className="-mx-1 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div className="flex w-max min-w-full gap-1 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) p-1">
        {TABS.map((tab) => {
          const active =
            tab.href === "/dashboard/manage"
              ? pathname === tab.href
              : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`inline-flex h-9 shrink-0 items-center rounded-(--dash-radius-pill) px-4 text-[13px] font-medium transition-colors ${
                active
                  ? "bg-(--dash-surface) text-(--dash-ink) shadow-(--dash-shadow-sm)"
                  : "text-(--dash-text-secondary) hover:text-(--dash-ink)"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
