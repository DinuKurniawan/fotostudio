"use client";

import Image from "next/image";
import type { Client } from "@/lib/testimonials";

/** Logo strip: a duplicated track for the marquee, paused on hover/focus.
 *  Reduced-motion users get a static wrapped row instead of scrolling. */
export function ClientMarquee({ clients }: { clients: Client[] }) {
  const doubled = [...clients, ...clients];

  return (
    <div className="group relative overflow-hidden">
      <ul className="flex w-max animate-[marquee_40s_linear_infinite] gap-12 group-hover:[animation-play-state:paused] group-focus-within:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center">
        {doubled.map((client, index) => (
          <li
            key={`${client.id}-${index}`}
            aria-hidden={index >= clients.length ? true : undefined}
            className="shrink-0"
          >
            <div className="flex h-16 w-40 items-center justify-center">
              <Image
                src={client.logo}
                alt={index >= clients.length ? "" : client.nama}
                width={160}
                height={53}
                className="max-h-10 w-auto object-contain opacity-60 grayscale transition-all duration-300 hover:opacity-100 hover:grayscale-0"
              />
            </div>
          </li>
        ))}
      </ul>
      <style>{`@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }`}</style>
    </div>
  );
}
