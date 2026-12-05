"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

type Crumb = { label: string; href?: string };

/** One portfolio category cover. */
export type HeroSlide = { src: string; alt: string; label?: string };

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

/** Inner-page hero. A portfolio cover set becomes one cinematic cover with a manual selector. */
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
  const [index, setIndex] = useState(0);
  const active = slides[index] ?? slides[0];

  if (active) {
    const multiple = slides.length > 1;
    return (
      <section
        role={multiple ? "group" : undefined}
        aria-roledescription={multiple ? "carousel" : undefined}
        aria-label={multiple ? "Foto sampul kategori portofolio" : undefined}
        className="on-dark relative isolate flex min-h-[clamp(440px,62svh,600px)] flex-col overflow-hidden bg-(--pub-ink-950) text-white"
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
            className={`object-cover transition-opacity duration-700 ease-out ${
              i === index ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "var(--pub-overlay-hero)" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: "var(--pub-overlay-card)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-40"
          style={{ background: "var(--pub-overlay-hero-top)" }}
        />

        <div className="relative z-10 mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-end px-6 pb-10 pt-28 md:px-10 md:pb-14">
          <div className="max-w-[640px]">
            <HeroCopy
              large
              eyebrow={eyebrow}
              title={title}
              description={description}
              meta={meta}
              crumbs={crumbs}
            />
          </div>

          {multiple ? (
            <div className="mt-7 flex flex-wrap items-end justify-between gap-4">
              <p
                className="text-[10px] uppercase tracking-[0.22em] text-white/55"
                aria-live="polite"
              >
                {String(index + 1).padStart(2, "0")} /{" "}
                {String(slides.length).padStart(2, "0")}
                {active.label ? ` · ${active.label}` : ""}
              </p>
              <div className="flex items-center" role="group" aria-label="Pilih foto sampul">
                {slides.map((slide, i) => (
                  <button
                    key={slide.src}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Tampilkan ${slide.label ?? `foto ${i + 1}`}`}
                    aria-current={i === index ? "true" : undefined}
                    className="flex h-11 w-11 items-center justify-center"
                  >
                    <span
                      aria-hidden="true"
                      className={`h-px w-7 transition-colors duration-200 ${
                        i === index ? "bg-white" : "bg-white/35 hover:bg-white/70"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
          ) : null}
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
