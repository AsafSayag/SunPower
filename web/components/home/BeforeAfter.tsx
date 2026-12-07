"use client";

import { useEffect, useRef, useState } from "react";
import Picture from "@/components/Picture";
import type { Img } from "@/lib/site";

/** Comparison slider: the dirty panel underneath, the washed one revealed from the right. The home
    page's featured comparison, scrubbed clean as the visitor scrolls, is ScrubFrame below.
    The mouse and the keyboard use the range input laid over it. A finger moves the line to where it
    is on the picture as it slides sideways: the input is not used for touch, as a phone only moves a
    range by its small thumb. The card allows only vertical panning (globals.css, touch-action), so a
    sideways swipe compares rather than scrolling a row the card sits in, and an upward or downward
    swipe still scrolls the page (the browser then cancels the pointer). */
export default function BeforeAfter({ before, after, sizes = "(max-width: 48rem) 100vw, 50vw" }: { before: Img; after: Img; sizes?: string }) {
  const [pos, setPos] = useState(50);
  const touchAt = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setPos(Math.min(100, Math.max(0, ((e.clientX - r.left) / r.width) * 100)));
  };
  return (
    <div className="ba" style={{ "--pos": `${pos}%` } as React.CSSProperties} onPointerMove={touchAt}>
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

/** The featured comparison's picture, scrubbed clean from the top down: a slim bar with a blue light
    under it sweeps it, the clean glass showing above it with a soft edge, and once all of it is clean
    a gleam of light runs over the glass. How much is clean (0-100) comes from the holder
    (ServicesCarousel, which drives it from the scroll); dragging with the mouse or the arrow keys
    reports through `onScrub`, and the holder then stops following the scroll. */
export function ScrubFrame({ before, after, clean, onScrub, className = "" }: { before: Img; after: Img; clean: number; onScrub: (v: number) => void; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const scrub = useRef(onScrub);
  /* The two photos (about 160KB each) sit far down the home page. They load lazily as plain images,
     and the drawing takes the same files only once both are in, so they do not compete with the
     opening on a phone. Until then the plain images show the same picture. */
  const [loaded, setLoaded] = useState({ after: false, before: false });
  const markLoaded = (key: "after" | "before") => setLoaded((was) => (was[key] ? was : { ...was, [key]: true }));
  const seen = (key: "after" | "before") => (el: HTMLImageElement | null) => {
    if (el?.complete && el.naturalWidth) markLoaded(key); // loaded before the page came to life
  };
  const ready = loaded.after && loaded.before;
  useEffect(() => {
    scrub.current = onScrub;
  });

  // Mouse: drag up and down on the picture to scrub it by hand.
  useEffect(() => {
    const frameEl = box.current!;
    let dragging = false;
    const at = (e: PointerEvent) => {
      const r = frameEl.getBoundingClientRect();
      scrub.current(Math.min(100, Math.max(0, ((e.clientY - r.top) / r.height) * 100)));
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      dragging = true;
      frameEl.setPointerCapture(e.pointerId);
      at(e);
    };
    const move = (e: PointerEvent) => dragging && at(e);
    const up = () => (dragging = false);
    frameEl.addEventListener("pointerdown", down);
    frameEl.addEventListener("pointermove", move);
    frameEl.addEventListener("pointerup", up);
    frameEl.addEventListener("pointercancel", up);
    return () => {
      frameEl.removeEventListener("pointerdown", down);
      frameEl.removeEventListener("pointermove", move);
      frameEl.removeEventListener("pointerup", up);
      frameEl.removeEventListener("pointercancel", up);
    };
  }, []);

  const t = clean / 100;
  const bar = t * TRAVEL - GLOW; // the bar's lower edge, in picture units
  const done = Math.min(H, Math.max(0, bar)); // how far down the glass is clean
  const working = t > 0 && t < 1;

  return (
    <div ref={box} className={`ba ba--scrub ${className}`} data-done={t >= 1 || undefined}>
      {/* The two pictures as plain images too, so search engines see them on the page (the old
          site had them as <img>). They sit under the drawing, at the same addresses as its
          <image>s, so each file loads once; "before" on top, as the scrub starts from it.
          They carry the alt text, and the drawing is hidden from screen readers. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={seen("after")} src={after.src} alt={after.alt} width={W} height={H} loading="lazy" decoding="async" onLoad={() => markLoaded("after")} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={seen("before")} src={before.src} alt={before.alt} width={W} height={H} loading="lazy" decoding="async" onLoad={() => markLoaded("before")} />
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

        {ready && <image href={before.src} width={W} height={H} preserveAspectRatio="xMidYMid slice" />}
        {ready && <image href={after.src} width={W} height={H} preserveAspectRatio="xMidYMid slice" mask="url(#scrub-mask)" />}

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
        onChange={(e) => onScrub(Number(e.target.value))}
      />
    </div>
  );
}
