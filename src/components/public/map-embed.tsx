"use client";

import { useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { MapPin, ArrowRight } from "./icons";

/** Google Maps is a third party: nothing loads until the visitor asks for it,
 *  which keeps the page fast and avoids handing Google a hit on page view. */
export function MapEmbed() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="overflow-hidden rounded-[2px] border border-(--pub-sand-200)">
      {loaded ? (
        <iframe
          title="Peta lokasi Lenscraft Photography"
          src={`https://www.google.com/maps?q=${siteConfig.maps.query}&output=embed`}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-[320px] w-full border-0 md:h-[420px]"
        />
      ) : (
        <div className="relative h-[320px] w-full bg-(--pub-sand-100) md:h-[420px]">
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(var(--pub-sand-200) 1px, transparent 1px), linear-gradient(90deg, var(--pub-sand-200) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 px-6 text-center">
            <MapPin className="size-7 text-(--pub-ink-900)" />
            <p className="text-sm text-(--pub-text-on-light)">
              Peta dimuat dari Google Maps.
            </p>
            <button
              type="button"
              onClick={() => setLoaded(true)}
              className="inline-flex h-11 items-center gap-2 rounded-[2px] bg-(--pub-ink-900) px-5 text-[11px] uppercase tracking-[0.12em] text-white transition-colors hover:bg-(--pub-ink-800)"
            >
              Muat peta
              <ArrowRight className="size-3.5" />
            </button>
            <p className="max-w-[42ch] text-xs text-(--pub-text-on-light-muted)">
              Memuat peta mengirim permintaan ke Google. Alamat lengkap tetap tersedia tanpa peta.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
