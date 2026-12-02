"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useDrift } from "@/components/useDrift";

const SPEED = 34; // pixels per second, as the services row: slow enough to read a card as it passes
const UNITS = 3;

/** Cards (the knowledge centre's articles, the home page testimonials) as one endless row drifting to the right, the way a
    Hebrew reader reads, across the full width of the grid. It never stops on its own and can be
    dragged or swiped (useDrift). The cards are shown three times; only the middle copy is read
    aloud and reached with Tab, while a card of any copy can still be clicked where it passes. A
    drag does not count as a click on the card it ends on. Laid out with the services row's styles (.feature-row) in globals.css. */
export default function CardCarousel({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const start = useRef(0);
  useDrift(box, { speed: SPEED });
  useEffect(() => {
    box.current?.querySelectorAll('[aria-hidden="true"] a').forEach((a) => a.setAttribute("tabindex", "-1"));
  }, []);
  return (
    <div
      ref={box}
      className={["feature-carousel card-carousel reveal", className].filter(Boolean).join(" ")}
      onPointerDown={(e) => (start.current = e.clientX)}
      onClickCapture={(e) => {
        if (e.detail > 0 && Math.abs(e.clientX - start.current) > 6) e.preventDefault();
      }}
    >
      <div className="feature-row" data-drift="-1" tabIndex={0} role="group" aria-label={label}>
        <ul className="feature-track" data-drift-track="">
          {Array.from({ length: UNITS }, (_, u) => (
            <li key={u} className="feature-unit" data-drift-unit="" aria-hidden={u !== 1 || undefined}>
              <ul className="card-carousel-unit">{children}</ul>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
