"use client";

import { useRef } from "react";
import { useDrift } from "@/components/useDrift";

const SPEED = 34; // pixels per second: slow enough to read a card as it passes
const UNITS = 3;

/** A page's grid of service cards as one endless row drifting to the right, the way a Hebrew reader
    reads. It never stops on its own and can be dragged or swiped (useDrift). The cards are
    the converted page's own markup, shown three times; only the middle copy is read aloud. */
export default function FeatureCarousel({ cards }: { cards: string }) {
  const box = useRef<HTMLDivElement>(null);
  useDrift(box, { speed: SPEED });
  return (
    <div ref={box} className="feature-carousel reveal">
      <div className="feature-row" data-drift="-1" tabIndex={0} role="group" aria-label="השירותים שלנו">
        <div className="feature-track" data-drift-track="">
          {Array.from({ length: UNITS }, (_, u) => (
            <div key={u} className="feature-unit" data-drift-unit="" aria-hidden={u !== 1 || undefined} dangerouslySetInnerHTML={{ __html: cards }} />
          ))}
        </div>
      </div>
    </div>
  );
}
