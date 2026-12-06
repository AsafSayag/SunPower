"use client";

import { useRef, type ReactNode } from "react";

/** A row of comparison cards that scrolls sideways: swiped on a phone, moved a card at a time with the
    two arrows (or a trackpad) on a computer. The row is the browser's own scroll box, snapping to each
    card, so the keyboard and screen readers reach every card in order. */
export default function GalleryRow({ label, children }: { label: string; children: ReactNode }) {
  const row = useRef<HTMLUListElement>(null);
  // In a right-to-left page the row runs leftward: "next" scrolls toward the left.
  const step = (dir: 1 | -1) => {
    const el = row.current!;
    const card = el.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    el.scrollBy({ left: -dir * ((card?.offsetWidth ?? el.clientWidth) + gap), behavior: "smooth" });
  };
  return (
    <div className="gallery-row">
      <ul ref={row} className="gallery-row-track" role="list" aria-label={label}>
        {children}
      </ul>
      <div className="gallery-row-nav">
        <button type="button" className="svc-arrow" onClick={() => step(-1)} aria-label="הפרויקט הקודם">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
        <button type="button" className="svc-arrow" onClick={() => step(1)} aria-label="הפרויקט הבא">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
        </button>
      </div>
    </div>
  );
}
