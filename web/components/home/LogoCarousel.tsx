"use client";

import { useRef } from "react";
import Picture from "@/components/Picture";
import { useDrift } from "@/components/useDrift";
import type { Img } from "@/lib/site";

const SPEED = 48; // pixels per second, the same steady pace in both rows
const REPEAT = 1; // each row has enough logos to be wider than the screen, so a logo never shows twice at once
const UNITS = 3; // units laid end to end; the row scrolls through the middle one and wraps

/** AVIF copies of a logo (public/media/clients): about 40% lighter than the PNG, which stays as the
    fallback. They load at once, not lazily, so a card never drifts in empty. */
const avif = (png: string) => `${png.replace(/\.png$/, "-360.avif")} 360w, ${png.replace(/\.png$/, ".avif")} 480w`;

/** Clients' logos on white cards in two rows that drift in opposite directions without end.
    The drift, the endless loop, dragging and swiping come from useDrift. */
export default function LogoCarousel({ logos, label }: { logos: Img[]; label: string }) {
  const half = Math.ceil(logos.length / 2);
  const rows = [logos.slice(0, half), logos.slice(half)];
  const stack = useRef<HTMLDivElement>(null);

  useDrift(stack, { speed: SPEED });

  return (
    <div ref={stack} className="logo-stack reveal" role="region" aria-label={label}>
      {rows.map((row, i) => (
        <div key={i} className="logo-row" data-drift={i % 2 ? -1 : 1} tabIndex={0} role="group" aria-label={`${label}, שורה ${i + 1}`}>
          <div className="logo-track" data-drift-track="">
            {Array.from({ length: UNITS }, (_, u) => (
              <ul key={u} className="logo-unit" data-drift-unit="" aria-hidden={u !== 1 || undefined}>
                {Array.from({ length: REPEAT }, (_, k) =>
                  row.map((l) => (
                    <li key={`${k}-${l.src}`} className="logo-card">
                      <Picture image={u === 1 && k === 0 ? l : { ...l, alt: "" }} sizes="(min-width: 80rem) 180px, 140px" priority="eager" avif={avif(l.src)} />
                    </li>
                  )),
                )}
              </ul>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
