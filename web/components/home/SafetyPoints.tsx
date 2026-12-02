"use client";

import { useEffect, useId, useRef, useState } from "react";

/** A device that really hovers: a mouse or trackpad, not a finger. */
const hovers = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;

export type SafetyPoint = { label: string; icon: string; text: string[] };

/** The three safety commitments as an accordion. With a mouse an item opens while the pointer is
    over it and closes when it leaves; on a touch screen, or from the keyboard, a press opens it
    (and closes the one that was open). The text stays in the page when closed, for search engines,
    but out of the tab order and the accessibility tree (inert).
    On a wide screen the film band is as tall as before with everything closed, its text centred; an
    open item then makes the band longer at the bottom, as on a phone, instead of moving the text up.
    For that the band is told the text's height with every item closed (--safety-closed). */
export default function SafetyPoints({ points }: { points: SafetyPoint[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const film = list.current!.closest<HTMLElement>(".safety-film");
    const body = list.current!.closest<HTMLElement>(".safety-body");
    if (!film || !body) return;
    const panels = [...list.current!.querySelectorAll<HTMLElement>(".safety-point-panel")];
    // The open (or opening, or closing) panels' own height is left out, so this holds in any state.
    const measure = () => {
      const closed = body.offsetHeight - panels.reduce((sum, el) => sum + el.offsetHeight, 0);
      film.style.setProperty("--safety-closed", `${closed}px`);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(body);
    return () => {
      watch.disconnect();
      film.style.removeProperty("--safety-closed");
    };
  }, []);

  return (
    <ul ref={list} className="safety-points">
      {points.map((p, i) => {
        const isOpen = open === i;
        const panel = `${id}-${i}`;
        return (
          <li
            key={p.label}
            className="reveal"
            data-open={isOpen || undefined}
            onPointerEnter={(e) => e.pointerType === "mouse" && hovers() && setOpen(i)}
            onPointerLeave={(e) => e.pointerType === "mouse" && hovers() && setOpen((o) => (o === i ? null : o))}
          >
            <h3 className="safety-point-head">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={(e) => {
                  // A mouse click lands on an item the hover already opened: leave it open.
                  if (e.detail > 0 && hovers()) return;
                  setOpen(isOpen ? null : i);
                }}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d={p.icon} />
                </svg>
                <span>{p.label}</span>
                <span className="acc-chevron" aria-hidden="true" />
              </button>
            </h3>
            <div id={panel} className="safety-point-panel" inert={!isOpen}>
              <div>
                {p.text.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
