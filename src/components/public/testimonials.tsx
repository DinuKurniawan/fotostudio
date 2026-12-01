"use client";

import Image from "next/image";
import { useEffect, useState, useSyncExternalStore } from "react";
import { Pause, Play, Star } from "./icons";

const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export type Testimonial = {
  quote: string;
  name: string;
  session: string;
  rating: number;
  avatar?: string | null;
  avatarAlt?: string | null;
};

const ROTATE_MS = 6000;

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

export function Testimonials({ items }: { items: Testimonial[] }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false,
  );

  const paused = hovered || userPaused;

  useEffect(() => {
    if (paused || reduceMotion || items.length < 2) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % items.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [paused, reduceMotion, items.length]);

  if (items.length === 0) return null;

  const active = items[index];

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label="Testimoni klien"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setHovered(true)}
      onBlurCapture={() => setHovered(false)}
      className="flex h-full flex-col"
    >
      <div aria-live={paused ? "polite" : "off"} className="flex-1">
        <div key={index} className="reveal">
          <p className="font-display text-[22px] leading-[1.45] text-white">
            <span aria-hidden="true" className="mr-1 font-display text-(--pub-copper-300)">
              “
            </span>
            {active.quote}
          </p>
          <div
            role="img"
            aria-label={`${active.rating} dari 5 bintang`}
            className="mt-6 flex gap-1 text-(--pub-copper-500)"
          >
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className={`size-3.5 ${i < active.rating ? "" : "opacity-25"}`} />
            ))}
          </div>
          <div className="mt-5 flex items-center gap-3">
            {active.avatar ? (
              <Image
                src={active.avatar}
                alt={active.avatarAlt ?? ""}
                width={36}
                height={36}
                className="size-9 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-full border border-white/20 bg-white/5 text-[11px] font-medium text-(--pub-copper-300)"
              >
                {initials(active.name)}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-[11px] font-medium uppercase tracking-[0.12em] text-white">
                {active.name}
              </p>
              <p className="mt-0.5 text-xs text-white/60">{active.session}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center gap-1">
        {items.map((item, i) => (
          <button
            key={`${item.name}-${i}`}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Testimoni ${i + 1} dari ${items.length}`}
            aria-current={i === index ? "true" : undefined}
            className="flex size-11 items-center justify-center"
          >
            <span
              className={`size-1.5 rounded-full transition-colors ${
                i === index ? "bg-(--pub-copper-500)" : "bg-white/25 hover:bg-white/50"
              }`}
            />
          </button>
        ))}
        {items.length > 1 ? (
          <button
            type="button"
            onClick={() => setUserPaused((value) => !value)}
            aria-label={userPaused ? "Lanjutkan rotasi testimoni" : "Jeda rotasi testimoni"}
            className="ml-auto flex size-11 items-center justify-center text-white/50 transition-colors hover:text-white"
          >
            {userPaused ? <Play className="size-3" /> : <Pause className="size-3" />}
          </button>
        ) : null}
      </div>
    </div>
  );
}
