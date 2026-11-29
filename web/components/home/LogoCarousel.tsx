"use client";

import { useEffect, useRef } from "react";
import Picture from "@/components/Picture";
import type { Img } from "@/lib/site";

const SPEED = 48; // pixels per second, the same steady pace in both rows
const REPEAT = 2; // each loop unit repeats the row's logos, so a unit is wider than the screen
const UNITS = 3; // units laid end to end; the row scrolls through the middle one and wraps

/** Clients' logos on white cards in two rows that drift in opposite directions without end.
    The rows are ordinary horizontal scrollers: they can be dragged with the mouse or swiped, and
    they drift on by moving their scroll position, wrapping by one unit so the loop has no seam.
    Visitors who asked for less motion get still rows they can scroll themselves. */
export default function LogoCarousel({ logos, label }: { logos: Img[]; label: string }) {
  const half = Math.ceil(logos.length / 2);
  const rows = [logos.slice(0, half), logos.slice(half)];
  const stack = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const els = [...stack.current!.querySelectorAll<HTMLElement>(".logo-row")];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rows = els.map((el, i) => ({ el, dir: i % 2 ? -1 : 1, pos: 0, unit: 0, held: false, lastX: 0, dragged: false }));

    const measure = () =>
      rows.forEach((r) => {
        const units = r.el.querySelectorAll<HTMLElement>(".logo-unit");
        r.unit = units[1].offsetLeft - units[0].offsetLeft;
        r.pos = r.unit; // start inside the middle unit
        r.el.scrollLeft = r.pos;
      });
    const wrap = (r: (typeof rows)[number]) => {
      if (r.pos >= r.unit * 2) r.pos -= r.unit;
      else if (r.pos < r.unit * 0.5) r.pos += r.unit;
    };
    measure();

    const cleanups = rows.map((r) => {
      const el = r.el;
      // Mouse: grab and drag. Touch keeps the browser's own swipe; the drift waits while a finger is down.
      const down = (e: PointerEvent) => {
        r.held = true;
        if (e.pointerType !== "mouse") return;
        r.dragged = true;
        r.lastX = e.clientX;
        el.dataset.dragging = "";
        el.setPointerCapture(e.pointerId);
      };
      const move = (e: PointerEvent) => {
        if (!r.dragged) return;
        r.pos -= e.clientX - r.lastX; // the row follows the hand
        r.lastX = e.clientX;
        wrap(r);
        el.scrollLeft = r.pos;
      };
      const up = () => {
        r.held = r.dragged = false;
        delete el.dataset.dragging;
      };
      const scrolled = () => {
        // A swipe or wheel moved the row: take up the drift from where it was left
        if (Math.abs(el.scrollLeft - r.pos) > 1) {
          r.pos = el.scrollLeft;
          wrap(r);
          if (Math.abs(el.scrollLeft - r.pos) > 1) el.scrollLeft = r.pos;
        }
      };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("scroll", scrolled, { passive: true });
      return () => {
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
        el.removeEventListener("scroll", scrolled);
      };
    });

    let frame = 0;
    let last = 0;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(stack.current!);
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      rows.forEach((r) => {
        if (r.held) return;
        r.pos += r.dir * SPEED * dt;
        wrap(r);
        r.el.scrollLeft = r.pos;
      });
    };
    if (!still) frame = requestAnimationFrame(tick);
    window.addEventListener("resize", measure);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("resize", measure);
      cleanups.forEach((c) => c());
    };
  }, []);

  return (
    <div ref={stack} className="logo-stack reveal" role="region" aria-label={label}>
      {rows.map((row, i) => (
        <div key={i} className="logo-row" tabIndex={0} role="group" aria-label={`${label}, שורה ${i + 1}`}>
          <div className="logo-track">
            {Array.from({ length: UNITS }, (_, u) => (
              <ul key={u} className="logo-unit" aria-hidden={u !== 1 || undefined}>
                {Array.from({ length: REPEAT }, (_, k) =>
                  row.map((l) => (
                    <li key={`${k}-${l.src}`} className="logo-card">
                      <Picture image={u === 1 && k === 0 ? l : { ...l, alt: "" }} sizes="208px" priority="eager" />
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
