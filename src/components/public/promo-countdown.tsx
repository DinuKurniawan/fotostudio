"use client";

import { useEffect, useState } from "react";

type Props = { until: string; label?: string };

/** Promo countdown. Renders nothing until mounted, so server HTML stays static. */
export function PromoCountdown({ until, label = "Promo berakhir" }: Props) {
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const end = Date.parse(until);
    if (Number.isNaN(end)) return;
    const tick = () => setLeft(Math.max(0, end - Date.now()));
    tick();
    const id = window.setInterval(tick, 60_000);
    return () => window.clearInterval(id);
  }, [until]);

  if (left === null || left === 0) return null;

  const days = Math.floor(left / 86_400_000);
  const hours = Math.floor((left % 86_400_000) / 3_600_000);
  const parts = [days > 0 ? `${days} hari` : null, days === 0 ? `${hours} jam` : null]
    .filter(Boolean)
    .join(" ");

  return (
    <p className="text-xs text-(--pub-warning)">
      {label} {parts} lagi
    </p>
  );
}
