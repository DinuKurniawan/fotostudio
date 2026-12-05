"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";

type Crumb = { label: string; href?: string };

/** One portfolio category cover. */
export type HeroSlide = { src: string; alt: string };

type Props = {
  /** Omit when the database has no published photo: the ink background stays. */
  image?: string;
  imageAlt?: string;
  /** One image per portfolio category. Replaces the single image when present. */
  images?: HeroSlide[];
  eyebrow: string;
  title: string;
  description: string;
  meta?: string;
  crumbs: Crumb[];
};

const ROTATE_MS = 6500;
const REDUCE_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

type CopyProps = Pick<Props, "eyebrow" | "title" | "description" | "meta" | "crumbs"> & {
  /** Homepage-scale type for the full-bleed carousel hero. */
  large?: boolean;
};

/** Staggered entrance; each line lands a beat after the one above. */
const beat = (ms: number) => ({ animationDelay: `${ms}ms` });

function HeroCopy({ eyebrow, title, description, meta, crumbs, large }: CopyProps) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="reveal" style={beat(0)}>
        <ol className="flex flex-wrap items-center gap-2 text-xs text-white/70">
          {crumbs.map((crumb, i) => (
            <li key={crumb.label} className="flex items-center gap-2">
              {i > 0 ? <span aria-hidden="true">/</span> : null}
              {crumb.href ? (
                <Link href={crumb.href} className="transition-colors hover:text-white">
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current="page" className="text-white">
                  {crumb.label}
                </span>
              )}
            </li>
          ))}
        </ol>
      </nav>

      <p
        className="reveal mt-5 text-[11px] font-medium uppercase tracking-[0.22em] text-(--pub-copper-300)"
        style={beat(70)}
      >
        {eyebrow}
      </p>
      <h1
        className={
          large
            ? "mt-5 font-display text-[clamp(44px,6vw,72px)] leading-[1.05] tracking-[-0.01em]"
            : "mt-3 font-display text-[clamp(40px,5vw,56px)] leading-[1.1]"
        }
      >
        {title}
      </h1>
      <p
        className={`reveal text-[15px] leading-[1.65] text-(--pub-text-on-dark-muted) ${
          large ? "mt-6 max-w-[46ch]" : "mt-4 max-w-[62ch]"
        }`}
        style={beat(190)}
      >
        {description}
      </p>
      {meta ? (
        <p
          className="reveal mt-4 text-[11px] uppercase tracking-[0.22em] text-white/55"
          style={beat(250)}
        >
          {meta}
        </p>
      ) : null}
    </>
  );
}

/** Inner-page hero. With several category covers it becomes a split, uncropped carousel. */
export function PageHero({
  image,
  imageAlt,
  images,
  eyebrow,
  title,
  description,
  meta,
  crumbs,
}: Props) {
  const slides = images?.filter((slide) => slide.src) ?? [];
  const carousel = slides.length > 1;
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const reduceMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(REDUCE_QUERY).matches,
    () => false,
  );

  useEffect(() => {
    if (!carousel || hovered || reduceMotion) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % slides.length);
    }, ROTATE_MS);
    return () => window.clearInterval(id);
  }, [carousel, hovered, reduceMotion, slides.length]);

  if (carousel) {
    return (
      <section
        role="group"
        aria-roledescription="carousel"
        aria-label="Foto pilihan dari setiap kategori portofolio"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setHovered(true)}
        onBlurCapture={() => setHovered(false)}
        className="on-dark relative isolate flex min-h-[min(100svh,760px)] items-center overflow-hidden bg-(--pub-ink-950) text-white"
      >
        {slides.map((slide, i) => (
          <Image
            key={slide.src}
            src={slide.src}
            alt={slide.alt}
            fill
            preload={i === 0}
            sizes="100vw"
            aria-hidden={i !== index}
            className={`hero-drift -z-10 object-cover object-[50%_35%] transition-opacity duration-(--dur-slow) motion-reduce:transition-none ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{ background: "var(--pub-overlay-hero)" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-(--pub-ink-950)/50 md:bg-transparent"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-0 -z-10 h-1/3"
          style={{ background: "var(--pub-overlay-hero-top)" }}
        />

        <div className="mx-auto flex w-full max-w-[1200px] flex-1 items-center px-6 py-16 md:px-10 md:pr-24">
          <div className="max-w-[560px]">
            <HeroCopy
              large
              eyebrow={eyebrow}
              title={title}
              description={description}
              meta={meta}
              crumbs={crumbs}
            />
          </div>
        </div>
      </section>
    );
  }

  const fallbackAlt = imageAlt ?? images?.[0]?.alt ?? "";
  const fallbackSrc = image ?? images?.[0]?.src;

  return (
    <section className="on-dark relative isolate flex min-h-[240px] items-end overflow-hidden bg-(--pub-ink-950) text-white md:min-h-[320px]">
      {fallbackSrc ? (
        <Image
          src={fallbackSrc}
          alt={fallbackAlt}
          fill
          preload
          sizes="100vw"
          className="hero-drift -z-10 object-cover"
        />
      ) : null}
      {fallbackSrc ? (
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{ background: "var(--pub-overlay-hero)" }}
        />
      ) : null}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-2/5"
        style={{ background: "var(--pub-overlay-hero-top)" }}
      />

      <div className="mx-auto w-full max-w-[1200px] px-6 pb-12 pt-28 md:px-10 md:pb-16">
        <HeroCopy
          eyebrow={eyebrow}
          title={title}
          description={description}
          meta={meta}
          crumbs={crumbs}
        />
      </div>
    </section>
  );
}
