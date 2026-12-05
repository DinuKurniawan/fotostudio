"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LenscraftMark } from "@/components/brand-mark";
import { RevealOnScroll } from "./reveal-on-scroll";
import { Close, Menu } from "./icons";

const NAV = [
  { label: "Beranda", href: "/" },
  { label: "Portofolio", href: "/portofolio" },
  { label: "Layanan", href: "/layanan" },
  { label: "Studio", href: "/studio" },
  { label: "Tentang Kami", href: "/tentang-kami" },
  { label: "Kontak", href: "/kontak" },
];

/** Fixed navbar for pages with a dark hero: transparent, solidifies after 40px.
 *  Native <dialog> supplies the drawer's focus trap and Esc handling. */
export function SiteHeader({ active }: { active?: string }) {
  const [solid, setSolid] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`on-dark fixed inset-x-0 top-0 z-40 text-white transition-colors ${
        solid ? "border-b border-white/10 bg-[rgba(14,13,12,.92)] backdrop-blur-[12px]" : ""
      }`}
    >
      <RevealOnScroll />
      <div
        className={`mx-auto flex w-full max-w-[1200px] items-center justify-between gap-6 px-6 transition-[height] md:px-10 ${
          solid ? "h-[68px]" : "h-16 md:h-20"
        }`}
      >
        <Link href="/" className="flex items-center gap-2.5">
          <LenscraftMark className="size-8 shrink-0 text-white" />
          <span className="text-[13px] font-medium uppercase tracking-[0.22em]">Lenscraft</span>
          <span className="hidden text-[9px] uppercase tracking-[0.2em] text-white/55 sm:inline">
            Photography
          </span>
        </Link>

        <nav aria-label="Utama" className="hidden items-center gap-8 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active === item.href ? "page" : undefined}
              className={`relative text-[11px] uppercase tracking-[0.12em] transition-colors hover:text-white ${
                active === item.href ? "text-white" : "text-white/75"
              }`}
            >
              {item.label}
              {active === item.href ? (
                <span
                  aria-hidden="true"
                  className="absolute -bottom-2 left-0 h-0.5 w-6 bg-(--pub-copper-500)"
                />
              ) : null}
            </Link>
          ))}
        </nav>

        <Link
          href="/booking"
          className="hidden h-11 items-center border border-white/60 px-5 text-[11px] font-medium uppercase tracking-[0.12em] text-white transition-colors hover:bg-white/10 lg:inline-flex"
        >
          Book Now
        </Link>

        <button
          type="button"
          onClick={() => dialogRef.current?.showModal()}
          aria-label="Buka menu"
          aria-haspopup="dialog"
          className="flex size-11 items-center justify-center text-white lg:hidden"
        >
          <Menu className="size-6" />
        </button>
      </div>

      <dialog
        ref={dialogRef}
        aria-label="Menu navigasi"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        className="m-0 ml-auto h-dvh max-h-none w-[min(88vw,360px)] bg-(--pub-ink-950) p-0 text-white backdrop:bg-black/60"
      >
        <div className="flex h-full flex-col px-6 py-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => dialogRef.current?.close()}
              aria-label="Tutup menu"
              className="flex size-11 items-center justify-center text-white/80 hover:text-white"
            >
              <Close className="size-5" />
            </button>
          </div>
          <nav aria-label="Menu seluler" className="mt-6 flex flex-col gap-1">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => dialogRef.current?.close()}
                aria-current={active === item.href ? "page" : undefined}
                className={`border-b border-white/10 py-4 font-display text-2xl ${
                  active === item.href ? "text-(--pub-copper-300)" : "text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/booking"
            onClick={() => dialogRef.current?.close()}
            className="mt-8 inline-flex h-12 items-center justify-center rounded-[2px] bg-(--pub-copper-600) text-[12px] font-medium uppercase tracking-[0.12em] text-white"
          >
            Book Now
          </Link>
        </div>
      </dialog>
    </header>
  );
}
