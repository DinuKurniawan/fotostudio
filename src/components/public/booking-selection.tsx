"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  clearBookingSelection,
  readBookingSelection,
  subscribeSelection,
  updateBookingSelection,
  type BookingSelection,
  type StoredPackage,
} from "@/lib/public-storage";
import { formatRupiah } from "@/lib/packages";
import { ArrowRight, Check, Close } from "./icons";

const button =
  "inline-flex h-11 items-center justify-center gap-2 rounded-[2px] border border-(--pub-sand-200) px-4 text-[10px] font-medium uppercase tracking-[0.12em] text-(--pub-text-on-light-muted) transition-colors hover:border-(--pub-ink-900) hover:text-(--pub-ink-900) aria-pressed:border-(--pub-copper-600) aria-pressed:text-(--pub-copper-700)";

function useSelection(): BookingSelection | null {
  const [selection, setSelection] = useState<BookingSelection | null>(null);

  useEffect(() => {
    const sync = () => setSelection(readBookingSelection());
    sync();
    return subscribeSelection(sync);
  }, []);

  return selection;
}

/** Saves one package (the booking API accepts a single package) so the choice
 *  survives leaving the pricing page before the wizard is submitted. */
export function TogglePackageButton({ pkg }: { pkg: StoredPackage }) {
  const selection = useSelection();
  const selected = selection?.paket?.id === pkg.id;

  function toggle() {
    updateBookingSelection((current) => ({
      ...current,
      paket: current.paket?.id === pkg.id ? null : pkg,
    }));
  }

  return (
    <button type="button" onClick={toggle} aria-pressed={selected} className={`${button} mt-3 w-full`}>
      {selected ? <Check className="size-3.5" /> : null}
      {selected ? "Dalam pilihan" : "Tambah ke pilihan"}
    </button>
  );
}

export function ToggleAddonButton({ addon }: { addon: StoredPackage }) {
  const selection = useSelection();
  const selected = selection?.addons.some((entry) => entry.id === addon.id) ?? false;

  function toggle() {
    updateBookingSelection((current) => ({
      ...current,
      addons: selected
        ? current.addons.filter((entry) => entry.id !== addon.id)
        : [...current.addons, addon],
    }));
  }

  return (
    <button type="button" onClick={toggle} aria-pressed={selected} className={button}>
      {selected ? <Check className="size-3.5" /> : null}
      {selected ? "Dipilih" : "Tambah"}
    </button>
  );
}

/** Fixed summary shown on every public page once something is saved. Hidden on
 *  the booking page, where the wizard already shows the same totals. */
export function SelectionBar() {
  const selection = useSelection();
  const pathname = usePathname();
  if (!selection || pathname === "/booking") return null;

  const total =
    (selection.paket?.harga ?? 0) + selection.addons.reduce((sum, addon) => sum + addon.harga, 0);

  return (
    <>
      {/* Keeps the fixed bar from covering the footer's last links. */}
      <div aria-hidden="true" className="h-28 bg-(--pub-ink-950) md:h-20" />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-white/10 bg-(--pub-ink-950) text-white">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-3 md:px-10">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.18em] text-white/55">Pilihanmu</p>
            <p className="truncate text-sm">
              {selection.paket ? selection.paket.nama : "Belum pilih paket"}
              {selection.addons.length > 0
                ? ` · ${selection.addons.length} add-on`
                : ""}
              <span className="ml-2 tabular-nums text-white/70">{formatRupiah(total)}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={clearBookingSelection}
              className="inline-flex h-11 items-center gap-1.5 px-2 text-[10px] uppercase tracking-[0.12em] text-white/65 hover:text-white"
            >
              <Close className="size-3.5" />
              Kosongkan
            </button>
            <Link
              href="/booking"
              className="inline-flex h-11 items-center gap-2 rounded-[2px] bg-(--pub-copper-600) px-5 text-[10px] font-medium uppercase tracking-[0.12em] text-white hover:bg-(--pub-copper-700)"
            >
              Lanjut booking
              <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
