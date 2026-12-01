"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/photos";
import { ArrowRight, ChevronLeft, ChevronRight, Close, Copy, Expand } from "./icons";

// Inline SVG (sand-200) used as the blur placeholder for remote photos.
const BLUR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8'%3E%3Crect width='8' height='8' fill='%23e6e0d8'/%3E%3C/svg%3E";

const PAGE_SIZE = 18;

function bookHref(photo: Photo) {
  return `/booking?layanan=${photo.kategori}`;
}

export function PhotoGallery({ photos }: { photos: Photo[] }) {
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchX = useRef<number | null>(null);

  const shown = photos.slice(0, Math.max(visible, openIndex === null ? 0 : openIndex + 1));
  const remaining = photos.length - shown.length;

  // Deep links (#photo-<id>) open the lightbox once, then drop the hash so
  // closing it isn't undone by a later re-render with the same props.
  useEffect(() => {
    const id = window.location.hash.replace("#photo-", "");
    if (!id) return;
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    const index = photos.findIndex((photo) => photo.id === id);
    if (index === -1) return;
    // The URL hash only exists after hydration, so the lightbox opens post-mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect -- external URL state
    setOpenIndex(index);
  }, [photos]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (openIndex === null) {
      if (dialog.open) dialog.close();
      return;
    }
    if (!dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [openIndex]);

  const step = useCallback(
    (delta: number) => {
      setCopied(false);
      setOpenIndex((current) => {
        if (current === null) return current;
        return (current + delta + photos.length) % photos.length;
      });
    },
    [photos.length],
  );

  const photo = openIndex === null ? null : photos[openIndex];
  const position = openIndex === null ? 0 : openIndex + 1;

  async function copyLink() {
    if (!photo) return;
    const url = `${window.location.origin}/portofolio/${photo.kategori}#photo-${photo.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      window.prompt("Salin tautan foto ini:", url);
    }
  }

  return (
    <div>
      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>li]:mb-4">
        {shown.map((item, index) => (
          <li key={item.id} id={`photo-${item.id}`} className="break-inside-avoid">
            <button
              type="button"
              onClick={() => setOpenIndex(index)}
              aria-label={`Buka foto: ${item.alt}`}
              className="group relative block w-full overflow-hidden rounded-[2px] bg-(--pub-sand-100) focus-visible:outline-2 focus-visible:outline-offset-4"
            >
              <Image
                src={item.src}
                alt={item.alt}
                width={item.width}
                height={item.height}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                loading="lazy"
                placeholder="blur"
                blurDataURL={BLUR}
                className="h-auto w-full object-cover transition-transform duration-[600ms] ease-out group-hover:scale-[1.03]"
              />
              <span
                aria-hidden="true"
                className="absolute inset-0 flex items-end justify-between gap-3 bg-linear-to-t from-black/45 via-black/0 to-black/0 p-4 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
              >
                <span className="text-left text-[11px] uppercase tracking-[0.12em] text-white">
                  {item.caption}
                </span>
                <Expand className="size-5 shrink-0 text-white" />
              </span>
            </button>
          </li>
        ))}
      </ul>

      {remaining > 0 ? (
        <div className="mt-12 flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => setVisible((count) => count + PAGE_SIZE)}
            className="inline-flex h-12 items-center gap-3 rounded-[2px] border border-(--pub-ink-900) px-7 text-[11px] font-medium uppercase tracking-[0.12em] text-(--pub-ink-900) transition-colors hover:bg-(--pub-ink-900) hover:text-white"
          >
            Muat Lebih Banyak
            <ArrowRight className="size-4" />
          </button>
          <p aria-live="polite" className="text-xs text-(--pub-text-on-light-muted)">
            {shown.length} dari {photos.length} foto
          </p>
        </div>
      ) : null}

      <dialog
        ref={dialogRef}
        aria-labelledby="lightbox-caption"
        onClose={() => setOpenIndex(null)}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
          }
        }}
        onTouchStart={(event) => {
          touchX.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchX.current === null) return;
          const delta = (event.changedTouches[0]?.clientX ?? touchX.current) - touchX.current;
          touchX.current = null;
          if (Math.abs(delta) > 48) step(delta > 0 ? -1 : 1);
        }}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="on-dark m-auto h-[min(92svh,900px)] w-[min(96vw,1100px)] max-w-none rounded-[4px] border border-white/10 bg-(--pub-ink-950) p-0 text-white backdrop:bg-[rgba(10,9,8,0.94)]"
      >
        {photo ? (
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between gap-4 px-4 py-3">
              <p aria-live="polite" className="text-[11px] uppercase tracking-[0.22em] text-white/60">
                {position} / {photos.length}
              </p>
              <button
                type="button"
                onClick={() => dialogRef.current?.close()}
                aria-label="Tutup lightbox"
                className="flex size-11 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <Close className="size-5" />
              </button>
            </div>

            <div className="relative flex-1 overflow-hidden">
              <Image
                key={photo.id}
                src={photo.src}
                alt={photo.alt}
                fill
                sizes="96vw"
                className="object-contain"
              />
              <button
                type="button"
                onClick={() => step(-1)}
                aria-label="Foto sebelumnya"
                className="absolute left-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/65 md:left-4"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                aria-label="Foto berikutnya"
                className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white transition-colors hover:bg-black/65 md:right-4"
              >
                <ChevronRight className="size-6" />
              </button>
            </div>

            <div className="flex flex-col gap-3 border-t border-white/10 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6">
              <p id="lightbox-caption" className="text-[13px] text-white/80">
                {photo.caption}
                {photo.alt ? (
                  <span className="mt-0.5 block text-xs text-white/50">{photo.alt}</span>
                ) : null}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={copyLink}
                  className="inline-flex h-10 items-center gap-2 rounded-[2px] border border-white/40 px-4 text-[11px] uppercase tracking-[0.12em] text-white transition-colors hover:bg-white/10"
                >
                  <Copy className="size-4" />
                  {copied ? "Tautan Disalin" : "Salin Tautan"}
                </button>
                <Link
                  href={bookHref(photo)}
                  onClick={() => dialogRef.current?.close()}
                  className="inline-flex h-10 items-center gap-2 rounded-[2px] bg-(--pub-copper-600) px-4 text-[11px] uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-copper-700)"
                >
                  Pesan Gaya Ini
                  <ArrowRight className="size-4" />
                </Link>
              </div>
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}
