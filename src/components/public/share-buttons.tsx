"use client";

import { useSyncExternalStore, useState } from "react";
import { Copy, Check } from "./icons";

const subscribe = () => () => {};

export function ShareButtons({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);
  const shareUrl = useSyncExternalStore(
    subscribe,
    () => window.location.href,
    () => url,
  );

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${encodedTitle}%20${encodedUrl}` },
    { label: "X", href: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}` },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}` },
  ];

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
    } catch {
      window.prompt("Salin tautan artikel ini:", shareUrl);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-[11px] uppercase tracking-[0.12em] text-(--pub-text-on-light-muted)">
        Bagikan
      </span>
      {links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-9 items-center rounded-full border border-(--pub-border-strong) px-4 text-[11px] uppercase tracking-[0.1em] text-(--pub-ink-900) transition-colors hover:border-(--pub-ink-900)"
        >
          {link.label}
        </a>
      ))}
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-(--pub-border-strong) px-4 text-[11px] uppercase tracking-[0.1em] text-(--pub-ink-900) transition-colors hover:border-(--pub-ink-900)"
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
        {copied ? "Tersalin" : "Salin tautan"}
      </button>
    </div>
  );
}
