"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { readRememberedCategory } from "@/lib/public-storage";
import { ArrowRight } from "./icons";

/** Same-tab navigation remounts this component; cross-tab edits arrive here. */
function subscribe(listener: () => void): () => void {
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

const getServerSnapshot = () => null;

/** Shown only when neither the URL nor the preference cookie restored a filter;
 *  the last category is still available from localStorage. */
export function ResumeCategory({
  categories,
}: {
  categories: { slug: string; name: string }[];
}) {
  const slug = useSyncExternalStore(subscribe, readRememberedCategory, getServerSnapshot);
  const match = categories.find((category) => category.slug === slug);
  if (!match) return null;

  return (
    <p className="bg-(--pub-sand-100) px-6 py-3 text-[12px] text-(--pub-text-on-light-muted) md:px-10">
      <span className="mx-auto flex w-full max-w-[1200px] items-center gap-2">
        Terakhir dilihat:
        <Link
          href={`/portofolio?kategori=${match.slug}`}
          className="inline-flex items-center gap-1 font-medium text-(--pub-copper-700) hover:text-(--pub-ink-900)"
        >
          {match.name}
          <ArrowRight className="size-3.5" />
        </Link>
      </span>
    </p>
  );
}
