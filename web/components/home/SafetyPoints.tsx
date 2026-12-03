"use client";

import { useEffect, useId, useRef, useState } from "react";

/** Open on hover only in the wide layout, with a device that really hovers (a mouse or trackpad).
    The narrow, stacked layout is always tap-only: some phones claim to hover, and there an item that
    opens under the pointer pushes the others out from under it. */
const hovers = () => window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 48rem)").matches;

export type SafetyPoint = { label: string; icon: string; text: string[] };

/** The three safety commitments as an accordion, one item open at a time. With a mouse an item opens
    while the pointer is over it and closes when it leaves; on a touch screen, or from the keyboard, a
    press opens it (and closes the one that was open). The text stays in the page when closed, for
    search engines, but out of the tab order and the accessibility tree (inert).
    In the wide layout the list keeps the room of its tallest open state at all times (every head,
    plus the longest text, measured here at the current width; globals.css applies it from 48rem), so
    opening or closing an item never changes the height of the film band: the heading and text stay
    put and the film behind keeps its size and framing. On a phone the band grows with the open item. */
export default function SafetyPoints({ points }: { points: SafetyPoint[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const id = useId();
  const list = useRef<HTMLUListElement>(null);
  const pointer = useRef(""); // the kind of the last press: a tap always toggles, whatever the device says

  useEffect(() => {
    const ul = list.current!;
    const items = [...ul.querySelectorAll<HTMLElement>(":scope > li")];
    // Each item's head row with the item's own border, the gaps between them, and the tallest panel's
    // full text (its inner box keeps its content height even while the panel is shut). None of these
    // depends on the room set here, so setting it never feeds back into the next measure.
    const measure = () => {
      const heads = items.reduce((sum, li) => sum + li.querySelector<HTMLElement>(".safety-point-head")!.offsetHeight + (li.offsetHeight - li.clientHeight), 0);
      const gaps = (items.length - 1) * (parseFloat(getComputedStyle(ul).rowGap) || 0);
      const text = Math.max(...items.map((li) => li.querySelector<HTMLElement>(".safety-point-panel > div")!.scrollHeight));
      ul.style.setProperty("--safety-room", `${Math.ceil(heads + gaps + text)}px`);
    };
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(ul.parentElement!); // the text's width: wrapping changes every height
    document.fonts?.ready.then(measure);
    return () => {
      watch.disconnect();
      ul.style.removeProperty("--safety-room");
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
            onPointerDown={(e) => (pointer.current = e.pointerType)}
          >
            <h3 className="safety-point-head">
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panel}
                onClick={(e) => {
                  // A mouse click lands on an item the hover already opened: leave it open.
                  if (e.detail > 0 && pointer.current === "mouse" && hovers()) return;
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
