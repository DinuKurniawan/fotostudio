"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Tone } from "@/lib/dashboard/format";
import {
  IconArrowRight,
  IconBriefcase,
  IconFile,
  IconGrid,
  IconHelp,
  IconImage,
  IconInfo,
  IconList,
  IconMail,
  IconPhotoStudio,
  IconSearch,
  IconStar,
} from "@/components/dashboard/icons";
import { Badge } from "@/components/dashboard/ui";

const ICONS = {
  grid: IconGrid,
  info: IconInfo,
  mail: IconMail,
  image: IconImage,
  list: IconList,
  studio: IconPhotoStudio,
  star: IconStar,
  file: IconFile,
  help: IconHelp,
  briefcase: IconBriefcase,
} as const;

export type ManageSectionCard = {
  href: string;
  publicHref: string;
  label: string;
  description: string;
  icon: keyof typeof ICONS;
  detail: string;
  updatedLabel: string | null;
  badge?: { label: string; tone: Tone };
  access?: "partial" | "read";
};

export function ManageSections({ sections }: { sections: ManageSectionCard[] }) {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return sections;
    return sections.filter((section) =>
      `${section.label} ${section.description} ${section.detail}`.toLowerCase().includes(needle),
    );
  }, [query, sections]);

  return (
    <div className="flex flex-col gap-4">
      <label className="relative flex max-w-sm items-center">
        <span className="sr-only">Cari bagian Manage</span>
        <IconSearch size={16} className="pointer-events-none absolute left-3.5 text-(--dash-text-tertiary)" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari bagian, mis. blog, testimoni…"
          className="h-11 w-full rounded-(--dash-radius-pill) bg-(--dash-surface-muted) pl-10 pr-4 text-[14px] text-(--dash-ink) outline-none placeholder:text-(--dash-text-tertiary) focus:ring-2 focus:ring-(--dash-ink)"
        />
      </label>

      <p aria-live="polite" className="sr-only">
        {filtered.length} dari {sections.length} bagian ditampilkan
      </p>

      {filtered.length === 0 ? (
        <div className="rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) px-6 py-14 text-center">
          <p className="text-[16px] font-semibold text-(--dash-ink)">Bagian tidak ditemukan</p>
          <p className="mt-1 text-[14px] text-(--dash-text-secondary)">
            Coba kata kunci lain, misalnya &ldquo;blog&rdquo; atau &ldquo;portofolio&rdquo;.
          </p>
          <button
            type="button"
            onClick={() => setQuery("")}
            className="mt-5 h-10 rounded-(--dash-radius-pill) bg-(--dash-surface-muted) px-4 text-[14px] font-medium text-(--dash-ink)"
          >
            Hapus pencarian
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((section) => {
            const Icon = ICONS[section.icon];
            return (
              <article
                key={section.href}
                className="group relative flex flex-col rounded-(--dash-radius-card) border border-(--dash-border) bg-(--dash-surface) p-6 shadow-(--dash-shadow-sm) transition-colors hover:bg-(--dash-surface-muted) focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-(--dash-ink)"
              >
                <Link
                  href={section.href}
                  aria-label={`Kelola ${section.label}`}
                  className="absolute inset-0 z-0 rounded-(--dash-radius-card) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--dash-ink)"
                />

                <div className="pointer-events-none relative flex flex-1 flex-col">
                  <span className="flex items-start justify-between gap-3">
                    <span aria-hidden="true" className="grid size-11 place-items-center rounded-full bg-(--dash-surface-muted) text-(--dash-ink) group-hover:bg-(--dash-surface)">
                      <Icon />
                    </span>
                    <IconArrowRight
                      size={18}
                      className="mt-1 text-(--dash-text-tertiary) transition-transform group-hover:translate-x-0.5 group-hover:text-(--dash-ink)"
                    />
                  </span>

                  <h2 className="mt-4 text-[17px] font-semibold text-(--dash-ink)">{section.label}</h2>
                  <p className="mt-1 text-[13px] leading-5 text-(--dash-text-secondary)">{section.description}</p>
                  <p className="mt-3 text-[12px] leading-5 text-(--dash-text-secondary)">{section.detail}</p>

                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {section.badge ? <Badge tone={section.badge.tone}>{section.badge.label}</Badge> : null}
                      {section.access === "read" ? (
                        <Badge tone="neutral" dot={false}>
                          Lihat saja
                        </Badge>
                      ) : null}
                      {section.access === "partial" ? (
                        <Badge tone="neutral" dot={false}>
                          Sebagian
                        </Badge>
                      ) : null}
                    </div>
                    <a
                      href={section.publicHref}
                      target="_blank"
                      rel="noreferrer"
                      className="pointer-events-auto relative z-10 inline-flex min-h-9 items-center gap-1 rounded-(--dash-radius-pill) px-2 text-[12px] font-medium text-(--dash-text-secondary) hover:bg-(--dash-surface) hover:text-(--dash-ink)"
                    >
                      Lihat situs
                      <IconArrowRight size={13} className="-rotate-45" aria-hidden="true" />
                    </a>
                  </div>

                  {section.updatedLabel ? (
                    <p className="mt-3 text-[11px] text-(--dash-text-tertiary)">{section.updatedLabel}</p>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
