"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatClosing, type Job } from "@/lib/jobs";
import { ArrowRight } from "./icons";

/** Position/type filter. A job past its closing date is dropped here too, so
 *  a stale static page still can't advertise a closed role. */
export function JobList({ jobs }: { jobs: Job[] }) {
  const [posisi, setPosisi] = useState<string | null>(null);
  const [tipe, setTipe] = useState<string | null>(null);

  const tipos = useMemo(() => Array.from(new Set(jobs.map((job) => job.tipe))), [jobs]);

  const filtered = jobs.filter(
    (job) => (!posisi || job.posisi === posisi) && (!tipe || job.tipe === tipe),
  );

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
        <FilterGroup
          label="Posisi"
          value={posisi}
          onChange={setPosisi}
          options={jobs.map((job) => job.posisi)}
        />
        <FilterGroup label="Tipe" value={tipe} onChange={setTipe} options={tipos} />
      </div>

      <p aria-live="polite" className="mt-5 text-xs text-(--pub-text-on-light-muted)">
        {filtered.length} lowongan
      </p>

      {filtered.length === 0 ? (
        <div className="mt-8 border border-(--pub-sand-200) bg-white p-10 text-center">
          <p className="font-display text-2xl text-(--pub-text-on-light)">
            Belum ada lowongan yang cocok
          </p>
          <p className="mx-auto mt-3 max-w-[46ch] text-sm leading-[1.65] text-(--pub-text-on-light-muted)">
            Kami tetap menerima portofolio spontan. Kirim tautan karya terbaikmu dan ceritakan
            posisi yang kamu incar.
          </p>
          <a
            href="mailto:hello@lenscraft.example?subject=Portofolio%20spontan"
            className="mt-6 inline-flex h-11 items-center gap-2 rounded-[2px] bg-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-white hover:bg-(--pub-ink-800)"
          >
            Kirim portofolio spontan
            <ArrowRight className="size-3.5" />
          </a>
        </div>
      ) : (
        <ul className="mt-6 border-t border-(--pub-sand-200)">
          {filtered.map((job) => (
            <li key={job.slug} className="border-b border-(--pub-sand-200)">
              <Link
                href={`/karier/${job.slug}`}
                className="group flex flex-col gap-3 py-6 md:flex-row md:items-center md:justify-between md:gap-8"
              >
                <div className="min-w-0">
                  <h3 className="font-display text-[clamp(20px,2.2vw,26px)] leading-[1.2] text-(--pub-text-on-light) group-hover:underline group-hover:decoration-(--pub-copper-500) group-hover:underline-offset-4">
                    {job.posisi}
                  </h3>
                  <p className="mt-2 max-w-[60ch] text-sm leading-[1.6] text-(--pub-text-on-light-muted)">
                    {job.ringkas}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
                  <span className="rounded-[2px] bg-(--pub-sand-100) px-2.5 py-1">{job.tipe}</span>
                  <span>{job.lokasi}</span>
                  <span className="tabular-nums">Tutup {formatClosing(job.ditutup)}</span>
                  <ArrowRight className="size-4 text-(--pub-ink-900) transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function FilterGroup({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string | null;
  onChange: (next: string | null) => void;
  options: string[];
}) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.1em] text-(--pub-text-on-light-muted)">
        {label}
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        <li>
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-pressed={value === null}
            className={`h-8 rounded-[2px] border px-3 text-[11px] uppercase tracking-[0.1em] transition-colors ${
              value === null
                ? "border-(--pub-ink-900) bg-(--pub-ink-900) text-white"
                : "border-(--pub-border-strong) text-(--pub-ink-900) hover:border-(--pub-ink-900)"
            }`}
          >
            Semua
          </button>
        </li>
        {options.map((option) => (
          <li key={option}>
            <button
              type="button"
              onClick={() => onChange(option)}
              aria-pressed={value === option}
              className={`h-8 rounded-[2px] border px-3 text-[11px] uppercase tracking-[0.1em] transition-colors ${
                value === option
                  ? "border-(--pub-ink-900) bg-(--pub-ink-900) text-white"
                  : "border-(--pub-border-strong) text-(--pub-ink-900) hover:border-(--pub-ink-900)"
              }`}
            >
              {option}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
