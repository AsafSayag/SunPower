"use client";

import { useEffect, useRef, useState } from "react";
import Picture from "@/components/Picture";
import type { Img } from "@/lib/site";

/** Comparison slider: the dirty panel underneath, the washed one revealed from the right.
    With `heading` it is the featured comparison, scrubbed clean as the visitor scrolls (Scrub). */
export default function BeforeAfter({ before, after, heading }: { before: Img; after: Img; heading?: string }) {
  return heading ? <Featured before={before} after={after} heading={heading} /> : <Slider before={before} after={after} />;
}

function Slider({ before, after }: { before: Img; after: Img }) {
  const [pos, setPos] = useState(50);
  const sizes = "(max-width: 48rem) 100vw, 50vw";
  return (
    <div className="ba" style={{ "--pos": `${pos}%` } as React.CSSProperties}>
      <Picture image={before} sizes={sizes} />
      <Picture image={after} sizes={sizes} className="ba-after" />
      <span className="ba-line" aria-hidden="true" />
      <span className="ba-tag ba-tag--before">לפני</span>
      <span className="ba-tag ba-tag--after">אחרי</span>
      <input type="range" min={0} max={100} value={pos} dir="ltr" aria-label="השוואה בין לפני השטיפה לאחריה" onChange={(e) => setPos(Number(e.target.value))} />
    </div>
  );
}

/* The picture's own frame, and the bar that sweeps it from the top down, in picture units.
   A slim dark bar a little wider than the picture, with a blue light hanging under it that fades
   down and toward the ends. Built from whole numbers so the server and the browser draw the same. */
const W = 1200;
const H = 800;
const BAR = 14; // the bar's thickness
const GLOW = 110; // how far the light reaches under the bar
const SOFT = 24; // the soft edge of the clean part
const TRAVEL = H + BAR + GLOW; // the bar goes from the top edge until its light has left the bottom one

/** A fixed pseudo-random number (0-999) for item `i`, so every visit draws the same light. */
const hash = (i: number, salt: number) => (Math.imul(i + salt, 2654435761) >>> 0) % 1000;

/* Fine streaks of light in the glow, of uneven length and brightness. */
const RAYS = Array.from({ length: 260 }, (_, i) => {
  const h = hash(i, 11);
  return { x: 40 + ((h * 37 + i * 7) % (W - 80)), len: 14 + (h % 38), w: 0.6 + (h % 3) * 0.4, o: 0.12 + (h % 30) / 100 };
});

/** The featured comparison, scrubbed clean as the visitor scrolls: the picture stays in place while
    a slim bar with a blue light under it sweeps it from the top down, the clean glass showing above
    it with a soft edge. Once all of it is clean a gleam of light runs over the glass. The page
    moves on once it is fully clean. Dragging with the mouse (or the arrow keys) takes over from the
    scroll; with less motion it rests half done. */
function Featured({ before, after, heading }: { before: Img; after: Img; heading: string }) {
  const [clean, setClean] = useState(0); // how much of the path is scrubbed (0-100)
  const pin = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const manual = useRef(false);

  useEffect(() => {
    const el = pin.current!;
    const frameEl = box.current!;
    const set = (v: number) => setClean(v);

    // Mouse: drag up and down on the picture to scrub it by hand.
    let dragging = false;
    const at = (e: PointerEvent) => {
      const r = frameEl.getBoundingClientRect();
      set(Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)));
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      dragging = manual.current = true;
      frameEl.setPointerCapture(e.pointerId);
      at(e);
    };
    const move = (e: PointerEvent) => dragging && at(e);
    const up = () => (dragging = false);
    frameEl.addEventListener("pointerdown", down);
    frameEl.addEventListener("pointermove", move);
    frameEl.addEventListener("pointerup", up);
    frameEl.addEventListener("pointercancel", up);
    const unbind = () => {
      frameEl.removeEventListener("pointerdown", down);
      frameEl.removeEventListener("pointermove", move);
      frameEl.removeEventListener("pointerup", up);
      frameEl.removeEventListener("pointercancel", up);
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const half = () => setClean(50);
      half();
      return unbind;
    }

    el.dataset.pin = "true";
    let frame = 0;
    const update = () => {
      frame = 0;
      if (manual.current) return;
      const rect = el.getBoundingClientRect();
      // The stage is full height on wide screens and only as tall as its content on phones,
      // where it sticks under the header: the scroll it stays pinned for is what is left over.
      const stage = el.firstElementChild as HTMLElement;
      const stick = parseFloat(getComputedStyle(stage).top) || 0;
      const travel = rect.height - stage.offsetHeight;
      if (travel <= 0) return;
      // Finish a little before the picture is released, so the clean result holds for a moment.
      const t = Math.min(1, Math.max(0, (stick - rect.top) / (travel * 0.88)));
      set(Math.round(t * 1000) / 10);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      cancelAnimationFrame(frame);
      delete el.dataset.pin;
      unbind();
    };
  }, []);

  const t = clean / 100;
  const bar = t * TRAVEL - GLOW; // the bar's lower edge, in picture units
  const done = Math.min(H, Math.max(0, bar)); // how far down the glass is clean
  const working = t > 0 && t < 1;

  return (
    <div ref={pin} className="ba-pin">
      <div className="ba-stage">
        <div className="container-x">
          <div className="section-head section-head--center">
            <h2 className="h2 heading-accent heading-accent--center">{heading}</h2>
          </div>
          <div ref={box} className="ba ba--feature ba--scrub" data-done={t >= 1 || undefined}>
            {/* The two pictures as plain images too, so search engines see them on the page (the old
                site had them as <img>). They sit under the drawing, at the same addresses as its
                <image>s, so each file loads once; "before" on top, as the scrub starts from it.
                They carry the alt text, and the drawing is hidden from screen readers. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={after.src} alt={after.alt} width={W} height={H} decoding="async" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={before.src} alt={before.alt} width={W} height={H} decoding="async" />
            <svg className="ba-scrub" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
              <defs>
                {/* The clean part: everything above the bristles, with a soft edge. */}
                <mask id="scrub-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                  <rect width={W} height={H} fill="#000" />
                  <rect width={W} height={Math.max(0, done - SOFT)} fill="#fff" />
                  <rect y={Math.max(0, done - SOFT)} width={W} height={Math.min(SOFT, done)} fill="url(#scrub-edge)" />
                </mask>
                <linearGradient id="scrub-edge" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#fff" />
                  <stop offset="1" stopColor="#000" />
                </linearGradient>
                {/* the bar: dark graphite, a light top edge and a darker underside */}
                <linearGradient id="scrub-bar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#8a929c" />
                  <stop offset="0.18" stopColor="#4a525c" />
                  <stop offset="0.6" stopColor="#2a3038" />
                  <stop offset="1" stopColor="#161a20" />
                </linearGradient>
                {/* the light under it: strong blue at the bar, fading down */}
                <linearGradient id="scrub-glow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#2f86e0" stopOpacity="1" />
                  <stop offset="0.3" stopColor="#5fa4ea" stopOpacity="0.8" />
                  <stop offset="0.55" stopColor="#a9cbf0" stopOpacity="0.45" />
                  <stop offset="1" stopColor="#dbe8f7" stopOpacity="0" />
                </linearGradient>
                {/* the light fades toward both ends of the bar */}
                <linearGradient id="scrub-ends" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#000" />
                  <stop offset="0.05" stopColor="#fff" />
                  <stop offset="0.95" stopColor="#fff" />
                  <stop offset="1" stopColor="#000" />
                </linearGradient>
                <mask id="scrub-glow-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={GLOW}>
                  <rect width={W} height={GLOW} fill="url(#scrub-ends)" />
                </mask>
              </defs>

              <image href={before.src} width={W} height={H} preserveAspectRatio="xMidYMid slice" />
              <image href={after.src} width={W} height={H} preserveAspectRatio="xMidYMid slice" mask="url(#scrub-mask)" />

              {working && (
                <g transform={`translate(0 ${bar.toFixed(1)})`} aria-hidden="true">
                  {/* the light under the bar, with fine streaks */}
                  <g mask="url(#scrub-glow-mask)">
                    <rect width={W} height={GLOW} fill="url(#scrub-glow)" />
                    {RAYS.map((r, i) => (
                      <line key={i} x1={r.x} x2={r.x} y1="0" y2={r.len} stroke="#ffffff" strokeOpacity={r.o} strokeWidth={r.w} />
                    ))}
                  </g>
                  {/* the bar, with a soft shadow */}
                  <rect x="-10" y={-BAR + 3} width={W + 20} height={BAR} rx={BAR / 2} fill="#020814" opacity="0.25" />
                  <rect x="-10" y={-BAR} width={W + 20} height={BAR} rx={BAR / 2} fill="url(#scrub-bar)" />
                </g>
              )}
            </svg>
            <span className="ba-gleam" aria-hidden="true" />
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={Math.round(clean)}
              className="ba-keys"
              aria-label="השוואה בין לפני השטיפה לאחריה: כמה מהמערכת נשטף"
              onChange={(e) => {
                manual.current = true;
                setClean(Number(e.target.value));
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
