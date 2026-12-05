"use client";

import { useEffect } from "react";

/** Reveals page blocks once they reach the viewport.
 *  CSS only hides them when scripting is on and motion is allowed.
 *
 *  Content sections are picked up automatically; below-hero sections on every
 *  public page get the entrance without a per-file class. A section that
 *  already hides its own children (home) is left alone so the two effects
 *  never stack.
 *
 *  Reads the scroll position instead of using IntersectionObserver on purpose:
 *  a fast scroll or an anchor jump can carry an element past the viewport
 *  between observer frames, leaving it invisible for good. */
export function RevealOnScroll() {
  useEffect(() => {
    const elements = new Set<HTMLElement>();

    const collect = () => {
      for (const element of document.querySelectorAll<HTMLElement>(".reveal-on-scroll")) {
        elements.add(element);
      }
      for (const section of document.querySelectorAll<HTMLElement>(
        "main > section:not(:first-of-type)",
      )) {
        if (section.querySelector(".reveal-on-scroll")) continue;
        section.classList.add("reveal-on-scroll");
        elements.add(section);
      }
    };

    let frame = 0;

    const reveal = () => {
      frame = 0;
      const limit = window.innerHeight * 0.9;
      for (const element of elements) {
        if (element.dataset.revealed) continue;
        if (element.getBoundingClientRect().top < limit) element.dataset.revealed = "true";
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(reveal);
    };

    /** Sections streamed or swapped in after hydration (filters, carousels)
     *  are not in the first snapshot, so pick them up as they appear. */
    const observer = new MutationObserver(() => {
      collect();
      schedule();
    });

    collect();
    reveal();
    observer.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
