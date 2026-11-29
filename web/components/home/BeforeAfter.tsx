"use client";

import { useEffect, useRef, useState } from "react";
import Picture from "@/components/Picture";
import type { Img } from "@/lib/site";

/** Comparison slider: the dirty panel underneath, the washed one revealed from the right.
    With `heading` it is the featured comparison, cleaned by two small workers: the picture stays in
    place while the visitor scrolls, the workers walk down it sweeping with their brushes, and the
    clean panels show from the top down behind them. The page moves on once it is fully clean.
    Dragging with the mouse (or the arrow keys) takes over from the scroll. */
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

function Featured({ before, after, heading }: { before: Img; after: Img; heading: string }) {
  const [clean, setClean] = useState(0); // how much of the picture, from the top, is washed (0-100)
  const pin = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const manual = useRef(false);
  const sizes = "(max-width: 64rem) 100vw, 960px";

  useEffect(() => {
    const el = pin.current!;
    const frameEl = box.current!;
    // The workers walk and sweep only while the edge is moving, and stand still when the page rests.
    let idle = 0;
    let last = -1;
    const walk = (v: number) => {
      if (v === last) return;
      last = v;
      frameEl.dataset.walk = "";
      clearTimeout(idle);
      idle = window.setTimeout(() => delete frameEl.dataset.walk, 280);
    };
    const set = (v: number) => {
      setClean(v);
      walk(v);
    };
    // Mouse: drag up and down on the picture to wash it by hand.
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
      clearTimeout(idle);
    };

    // Less motion: no pinning or walking; the picture rests half cleaned.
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

  return (
    <div ref={pin} className="ba-pin">
      <div className="ba-stage">
        <div className="container-x">
          <div className="section-head section-head--center">
            <h2 className="h2 heading-accent heading-accent--center">{heading}</h2>
          </div>
          <div ref={box} className="ba ba--feature ba--brush" style={{ "--clean": clean } as React.CSSProperties}>
            <Picture image={sharp(before)} sizes={sizes} />
            <Picture image={sharp(after)} sizes={sizes} className="ba-after" />
            <span className="ba-crew" aria-hidden="true">
              <Worker className="ba-worker ba-worker--a" />
              <Worker className="ba-worker ba-worker--b" />
            </span>
            <span className="ba-tag ba-tag--before">לפני</span>
            <span className="ba-tag ba-tag--after">אחרי</span>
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

/** A small crew member walking toward the viewer with a panel brush, as in the company's photos:
    white helmet, blue shirt, orange safety harness, dark work trousers. The legs and the brush are
    their own groups so the walk and the sweep can move them (globals.css). */
function Worker({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 64 128">
      {/* shadow on the glass */}
      <ellipse cx="32" cy="104" rx="15" ry="3.6" fill="#020814" opacity="0.28" />
      {/* legs: dark trousers and boots, each swinging from the hip */}
      <g className="ba-leg ba-leg--l">
        <rect x="23.5" y="66" width="8" height="32" rx="3.5" fill="#2a313b" />
        <rect x="22.5" y="95" width="10" height="6" rx="3" fill="#3b2a1d" />
      </g>
      <g className="ba-leg ba-leg--r">
        <rect x="32.5" y="66" width="8" height="32" rx="3.5" fill="#323a45" />
        <rect x="31.5" y="95" width="10" height="6" rx="3" fill="#3b2a1d" />
      </g>
      {/* body: blue company shirt with the orange harness */}
      <path d="M20 42 Q20 36 26 35 L38 35 Q44 36 44 42 L45 68 Q45 71 42 71 L22 71 Q19 71 19 68 Z" fill="#2f63c4" />
      <path d="M20 42 Q20 36 26 35 L32 35 L32 71 L22 71 Q19 71 19 68 Z" fill="#ffffff" opacity="0.08" />
      <path d="M25 36 L30 70 M39 36 L34 70 M24 58 L40 58" stroke="#f08a24" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      {/* the brush: pole from the hands down to a brush head on the glass in front of the feet */}
      <g className="ba-sweep">
        <line x1="32" y1="56" x2="32" y2="114" stroke="#c9d1da" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="19" y="111" width="26" height="6" rx="3" fill="#3a4654" />
        <path d="M20 117 L44 117 L45 123 L19 123 Z" fill="#e9eef3" opacity="0.9" />
      </g>
      {/* arms reaching down to the pole */}
      <path d="M22 40 Q17 50 29 57" stroke="#2f63c4" strokeWidth="5.5" strokeLinecap="round" fill="none" />
      <path d="M42 40 Q47 50 35 57" stroke="#2a59b3" strokeWidth="5.5" strokeLinecap="round" fill="none" />
      <circle cx="30" cy="57" r="2.8" fill="#d9a47c" />
      <circle cx="34" cy="57" r="2.8" fill="#cf9a72" />
      {/* head and white helmet */}
      <circle cx="32" cy="27" r="7.2" fill="#d9a47c" />
      <path d="M23.5 25 Q24 14 32 13.5 Q40 14 40.5 25 Z" fill="#ffffff" />
      <path d="M22 25 L42 25" stroke="#e4e8ec" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M27 16.5 Q30 15 33 15.3" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.9" fill="none" />
    </svg>
  );
}

/* The featured picture is shown large, where the recompressed copies look soft. Small screens keep
   the light copies; anything wider gets the original file, untouched. */
function sharp(image: Img): Img {
  if (!image.srcset) return image;
  const small = image.srcset.split(", ").filter((entry) => Number(entry.match(/ (\d+)w$/)?.[1]) <= 640);
  return { ...image, srcset: [...small, `${image.src} ${image.width}w`].join(", ") };
}
