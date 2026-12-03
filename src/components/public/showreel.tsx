"use client";

import { useRef, useState } from "react";
import { Close, Play } from "./icons";
import { showreelEmbed } from "@/lib/showreel";

export function ShowreelButton({
  url,
  label,
  duration,
}: {
  url: string;
  label: string;
  duration: string;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const embed = showreelEmbed(url);

  if (!embed) return null;

  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          setOpen(true);
          dialogRef.current?.showModal();
        }}
        className="inline-flex h-12 items-center gap-3 px-1 text-[12px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:text-(--pub-copper-300)"
      >
        <span
          aria-hidden="true"
          className="grid size-9 place-items-center rounded-full border border-white/40"
        >
          <Play className="size-3.5" />
        </span>
        {label}
        {duration ? (
          <span className="normal-case tracking-normal text-white/50">({duration})</span>
        ) : null}
      </button>

      <dialog
        ref={dialogRef}
        aria-label={label}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-auto w-[min(94vw,960px)] max-w-none rounded-[2px] border border-white/10 bg-(--pub-ink-950) p-0 text-white backdrop:bg-black/85"
      >
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <p className="text-[11px] uppercase tracking-[0.22em] text-white/60">
            {label}
            {duration ? ` · ${duration}` : ""}
          </p>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Tutup showreel"
            className="flex size-11 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Close className="size-5" />
          </button>
        </div>

        <div className="relative aspect-video w-full bg-black">
          {open ? (
            <iframe
              src={embed}
              title={label}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              className="absolute inset-0 size-full"
            />
          ) : null}
        </div>
      </dialog>
    </>
  );
}
