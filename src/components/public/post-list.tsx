"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { formatDate, readingTime, type Post } from "@/lib/posts";
import { Search } from "./icons";

const PAGE = 6;
const BLUR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='8' height='8' fill='%23e6e0d8'/%3E%3C/svg%3E";

/** Category filter, instant search, and paging. All client-side because the
 *  post set is small; no request per keystroke. */
export function PostList({ posts, categories }: { posts: Post[]; categories: string[] }) {
  const [category, setCategory] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (category && post.kategori !== category) return false;
      if (!needle) return true;
      return (
        post.judul.toLowerCase().includes(needle) ||
        post.ringkas.toLowerCase().includes(needle)
      );
    });
  }, [posts, category, query]);

  const visible = filtered.slice(0, page * PAGE);
  const hasMore = visible.length < filtered.length;

  return (
    <div>
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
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

        <div className="relative md:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-(--pub-text-on-light-muted)" />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
            aria-label="Cari artikel"
            placeholder="Cari artikel"
            className="h-10 w-full rounded-[2px] border border-(--pub-border-strong) bg-white pl-10 pr-3 text-sm outline-none focus:border-(--pub-copper-700) focus:ring-3 focus:ring-(--pub-copper-700)/25"
          />
        </div>
      </div>

      <p aria-live="polite" className="mt-5 text-xs text-(--pub-text-on-light-muted)">
        {filtered.length} artikel
      </p>

      {visible.length === 0 ? (
        <p className="mt-10 border border-(--pub-sand-200) bg-white p-8 text-center text-sm text-(--pub-text-on-light-muted)">
          Tidak ada artikel yang cocok. Coba kata kunci lain.
        </p>
      ) : (
        <ul className="mt-6 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`} className="group block">
                <div className="relative aspect-[3/2] overflow-hidden rounded-[2px] bg-(--pub-sand-100)">
                  {post.sampul ? (
                    <Image
                      src={post.sampul}
                      alt={post.sampulAlt}
                      fill
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      loading="lazy"
                      placeholder="blur"
                      blurDataURL={BLUR}
                      className="object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <span className="absolute inset-0 flex items-end bg-(--pub-ink-900) p-4 text-[10px] uppercase tracking-[0.2em] text-white/70">
                      Journal
                    </span>
                  )}
                </div>
                <p className="mt-4 text-[11px] uppercase tracking-[0.12em] text-(--pub-copper-700)">
                  {post.kategori}
                </p>
                <h3 className="mt-2 font-display text-xl leading-[1.3] text-(--pub-text-on-light) group-hover:underline group-hover:decoration-(--pub-copper-500) group-hover:underline-offset-4">
                  {post.judul}
                </h3>
                <p className="mt-2 line-clamp-2 text-sm leading-[1.6] text-(--pub-text-on-light-muted)">
                  {post.ringkas}
                </p>
                <p className="mt-3 text-xs text-(--pub-text-on-light-muted)">
                  <time dateTime={post.tanggal}>{formatDate(post.tanggal)}</time> ·{" "}
                  {readingTime(post)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {hasMore ? (
        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={() => setPage((value) => value + 1)}
            className="inline-flex h-12 items-center rounded-[2px] border border-(--pub-ink-900) px-7 text-[11px] uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
          >
            Muat artikel lain
          </button>
        </div>
      ) : null}
    </div>
  );
}
