"use client";

import { useId, useMemo, useState } from "react";
import type { FaqGroup } from "@/lib/faq";
import { Search } from "./icons";

/** Instant filter + accordion. Uses native <details>, so keyboard operation,
 *  open state, and the #id permalink all work without JS. */
export function FaqSearch({ groups }: { groups: FaqGroup[] }) {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string | null>(null);
  const searchId = useId();

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return groups
      .filter((entry) => group === null || entry.id === group)
      .map((entry) => ({
        ...entry,
        items: needle
          ? entry.items.filter(
              (item) =>
                item.tanya.toLowerCase().includes(needle) ||
                item.jawab.toLowerCase().includes(needle),
            )
          : entry.items,
      }))
      .filter((entry) => entry.items.length > 0);
  }, [groups, query, group]);

  const total = filtered.reduce((sum, entry) => sum + entry.items.length, 0);

  return (
    <div>
      <div className="flex flex-col gap-4">
        <label htmlFor={searchId} className="sr-only">
          Cari pertanyaan
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-(--pub-text-on-light-muted)" />
          <input
            id={searchId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari pertanyaan, mis. reschedule atau DP"
            className="h-12 w-full rounded-[2px] border border-(--pub-border-strong) bg-white pl-12 pr-4 text-sm outline-none focus:border-(--pub-copper-700) focus:ring-3 focus:ring-(--pub-copper-700)/25"
          />
        </div>

        <ul className="flex flex-wrap gap-2">
          <li>
            <button
              type="button"
              onClick={() => setGroup(null)}
              aria-pressed={group === null}
              className={`h-9 rounded-[2px] border px-4 text-[11px] uppercase tracking-[0.1em] transition-colors ${
                group === null
                  ? "border-(--pub-ink-900) bg-(--pub-ink-900) text-white"
                  : "border-(--pub-border-strong) text-(--pub-ink-900) hover:border-(--pub-ink-900)"
              }`}
            >
              Semua
            </button>
          </li>
          {groups.map((entry) => (
            <li key={entry.id}>
              <button
                type="button"
                onClick={() => setGroup(entry.id)}
                aria-pressed={group === entry.id}
                className={`h-9 rounded-[2px] border px-4 text-[11px] uppercase tracking-[0.1em] transition-colors ${
                  group === entry.id
                    ? "border-(--pub-ink-900) bg-(--pub-ink-900) text-white"
                    : "border-(--pub-border-strong) text-(--pub-ink-900) hover:border-(--pub-ink-900)"
                }`}
              >
                {entry.nama}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <p aria-live="polite" className="mt-6 text-xs text-(--pub-text-on-light-muted)">
        {query || group ? `${total} pertanyaan cocok` : `${total} pertanyaan`}
      </p>

      {filtered.length === 0 ? (
        <div className="mt-8 border border-(--pub-sand-200) bg-white p-8 text-center">
          <p className="font-display text-xl">Tidak ada pertanyaan yang cocok</p>
          <p className="mt-2 text-sm text-(--pub-text-on-light-muted)">
            Coba kata kunci lain, atau tanyakan langsung ke admin.
          </p>
        </div>
      ) : (
        <div className="mt-4">
          {filtered.map((entry) => (
            <section key={entry.id} aria-labelledby={`grup-${entry.id}`} className="mt-10 first:mt-0">
              <h2
                id={`grup-${entry.id}`}
                className="text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-700)"
              >
                {entry.nama}
              </h2>
              <div className="mt-4 border-t border-(--pub-sand-200)">
                {entry.items.map((item) => (
                  <details key={item.id} id={item.id} className="group border-b border-(--pub-sand-200)">
                    <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                      <h3 className="font-display text-[clamp(17px,1.6vw,20px)] leading-[1.3] text-(--pub-text-on-light)">
                        {item.tanya}
                      </h3>
                      <span
                        aria-hidden="true"
                        className="shrink-0 text-xl leading-none text-(--pub-text-on-light-muted) group-open:hidden"
                      >
                        +
                      </span>
                      <span
                        aria-hidden="true"
                        className="hidden shrink-0 text-xl leading-none text-(--pub-text-on-light-muted) group-open:block"
                      >
                        −
                      </span>
                    </summary>
                    <div className="max-w-[70ch] pb-6 text-[15px] leading-[1.7] text-(--pub-text-on-light-muted)">
                      {item.jawab}
                    </div>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
