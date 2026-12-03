"use client";

import { useEffect, type RefObject } from "react";

/** Endless drifting rows (the clients' logos, the maintenance services).
    Inside `root`, every element marked data-drift="1" or "-1" is a row that drifts that way. It holds
    a track (data-drift-track) of three equal copies of its content (data-drift-unit). The track is
    moved with a transform and wraps by one copy, so the loop has no seam; a transform moves the same
    way in every browser, phones included, without waiting for a first touch. The row can be dragged
    with the mouse or a finger (a vertical swipe still scrolls the page), and the drift waits while it
    is held. It is already moving before it scrolls into view and rests only when far off screen.
    The arrow keys move it too. Nothing drifts for visitors who asked for less motion. */
export function useDrift(root: RefObject<HTMLElement | null>, { speed }: { speed: number }) {
  useEffect(() => {
    const box = root.current!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rows = [...box.querySelectorAll<HTMLElement>("[data-drift]")].map((el) => ({
      el,
      track: el.querySelector<HTMLElement>("[data-drift-track]")!,
      units: [...el.querySelectorAll<HTMLElement>("[data-drift-unit]")],
      dir: Number(el.dataset.drift) || 1,
      pos: 0,
      unit: 0,
      held: false,
      lastX: 0,
    }));
    type Row = (typeof rows)[number];

    const wrap = (r: Row) => {
      if (r.pos >= r.unit * 2) r.pos -= r.unit;
      else if (r.pos < r.unit * 0.5) r.pos += r.unit;
    };
    const paint = (r: Row) => (r.track.style.transform = `translate3d(${(-r.pos).toFixed(2)}px, 0, 0)`);
    // Measure one copy's width; on a later change (fonts, images, rotation) keep the same place in it.
    const measure = () =>
      rows.forEach((r) => {
        const unit = r.units[1].offsetLeft - r.units[0].offsetLeft;
        if (!unit) return;
        r.pos = r.unit ? unit + (((r.pos % r.unit) + r.unit) % r.unit) * (unit / r.unit) : unit;
        r.unit = unit;
        wrap(r);
        paint(r);
      });
    measure();
    const sizes = new ResizeObserver(measure);
    rows.forEach((r) => sizes.observe(r.units[0]));

    const cleanups = rows.map((r) => {
      const el = r.el;
      const down = (e: PointerEvent) => {
        r.held = true;
        r.lastX = e.clientX;
        el.dataset.dragging = "";
        el.setPointerCapture(e.pointerId);
      };
      const move = (e: PointerEvent) => {
        if (!r.held) return;
        r.pos -= e.clientX - r.lastX; // the row follows the hand
        r.lastX = e.clientX;
        wrap(r);
        paint(r);
      };
      const up = () => {
        r.held = false;
        delete el.dataset.dragging;
      };
      const key = (e: KeyboardEvent) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        r.pos += e.key === "ArrowRight" ? -160 : 160;
        wrap(r);
        paint(r);
      };
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      el.addEventListener("keydown", key);
      return () => {
        el.removeEventListener("pointerdown", down);
        el.removeEventListener("pointermove", move);
        el.removeEventListener("pointerup", up);
        el.removeEventListener("pointercancel", up);
        el.removeEventListener("keydown", key);
      };
    });

    let frame = 0;
    let last = 0;
    let visible = false;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: "100% 0px" });
    io.observe(box);
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      rows.forEach((r) => {
        if (r.held || !r.unit) return;
        r.pos += r.dir * speed * dt;
        wrap(r);
        paint(r);
      });
    };
    if (!still) frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      sizes.disconnect();
      cleanups.forEach((c) => c());
    };
  }, [root, speed]);
}
