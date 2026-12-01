"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { formatReviewDate, type Review } from "@/lib/testimonials";
import { Star } from "./icons";

const PAGE = 6;

export function ReviewGrid({
  reviews,
  categories,
}: {
  reviews: Review[];
  categories: string[];
}) {
  const [category, setCategory] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const filtered = useMemo(
    () => (category ? reviews.filter((review) => review.kategori === category) : reviews),
    [reviews, category],
  );
  const visible = filtered.slice(0, page * PAGE);

  return (
    <div>
      <ul className="flex flex-wrap gap-2">
        <li>
          <button
            type="button"
            onClick={() => {
              setCategory(null);
              setPage(1);
            }}
            aria-pressed={category === null}
            className={`h-9 rounded-[2px] border px-4 text-[11px] uppercase tracking-[0.1em] transition-colors ${
              category === null
                ? "border-(--pub-ink-900) bg-(--pub-ink-900) text-white"
                : "border-(--pub-border-strong) text-(--pub-ink-900) hover:border-(--pub-ink-900)"
            }`}
          >
            Semua
          </button>
        </li>
        {categories.map((item) => (
          <li key={item}>
            <button
              type="button"
              onClick={() => {
                setCategory(item);
                setPage(1);
              }}
              aria-pressed={category === item}
              className={`h-9 rounded-[2px] border px-4 text-[11px] uppercase tracking-[0.1em] transition-colors ${
                category === item
                  ? "border-(--pub-ink-900) bg-(--pub-ink-900) text-white"
                  : "border-(--pub-border-strong) text-(--pub-ink-900) hover:border-(--pub-ink-900)"
              }`}
            >
              {item}
            </button>
          </li>
        ))}
      </ul>

      <p aria-live="polite" className="mt-4 text-xs text-(--pub-text-on-light-muted)">
        {filtered.length} ulasan
      </p>

      <ul className="mt-6 columns-1 gap-5 md:columns-2 lg:columns-3 [&>li]:mb-5">
        {visible.map((review) => (
          <li key={review.id} className="break-inside-avoid">
            <figure className="border border-(--pub-sand-200) bg-white p-6">
              <div
                className="flex gap-0.5 text-(--pub-copper-500)"
                role="img"
                aria-label={`${review.rating} dari 5 bintang`}
              >
                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    className={`size-3.5 ${index < review.rating ? "" : "opacity-25"}`}
                  />
                ))}
              </div>
              <blockquote className="mt-4 font-display text-[19px] leading-[1.5] text-(--pub-text-on-light)">
                “{review.kutipan}”
              </blockquote>
              <figcaption className="mt-5 border-t border-(--pub-sand-200) pt-4">
                <p className="text-[13px] font-medium text-(--pub-text-on-light)">{review.nama}</p>
                <p className="mt-0.5 text-xs text-(--pub-text-on-light-muted)">
                  {review.sesi} ·{" "}
                  <time dateTime={review.tanggal}>{formatReviewDate(review.tanggal)}</time>
                </p>
              </figcaption>
              {review.foto ? (
                <div className="relative mt-4 aspect-[4/3] overflow-hidden rounded-[2px] bg-(--pub-sand-100)">
                  <Image
                    src={review.foto}
                    alt={review.fotoAlt ?? ""}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                    loading="lazy"
                    className="object-cover"
                  />
                </div>
              ) : null}
            </figure>
          </li>
        ))}
      </ul>

      {visible.length < filtered.length ? (
        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => setPage((value) => value + 1)}
            className="inline-flex h-12 items-center rounded-[2px] border border-(--pub-ink-900) px-7 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
          >
            Muat lebih banyak
          </button>
        </div>
      ) : null}
    </div>
  );
}
