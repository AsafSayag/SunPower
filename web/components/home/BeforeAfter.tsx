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

/* The picture's own frame, and the brush that sweeps it from the top down.
   The head is drawn in its own units, with its origin at the middle of the bristle tips, and scaled
   so its bar is a little wider than the picture and one pass cleans all of it. HEAD_W sets its size:
   a longer bar in its own units makes the bristles, bar and fitting smaller beside the picture. Built from whole numbers so the server and the browser draw the same. */
const W = 1200;
const H = 800;
const HEAD_W = 2000;
const HALF = HEAD_W / 2; // the bar's half length; the bristles stop 20 short of its ends
const SCALE = (W + 20) / HEAD_W;
const BRISTLE = 130; // the bristles' length, in head units
const SOFT = 24; // the soft edge of the clean part, in picture units
const TRAVEL = H + BRISTLE * SCALE; // the tips go from the top edge until the bristles have left the bottom one

/** A fixed pseudo-random number (0-999) for item `i`, so every visit draws the same brush. */
const hash = (i: number, salt: number) => (Math.imul(i + salt, 2654435761) >>> 0) % 1000;

/* The bristles' uneven tips, every 10 units along the bar. */
const TIPS = (() => {
  const pts: string[] = [];
  const edge = HALF - 20;
  for (let x = edge; x >= -edge; x -= 10) pts.push(`${x} ${(hash(x + 2000, 5) % 9) - 3}`);
  return `M${-edge} ${-BRISTLE} L${edge} ${-BRISTLE} L${pts.join(" L")} Z`;
})();
/* Single strands, darker and lighter than the rest, scattered along the bristles. */
const STRANDS = Array.from({ length: 90 }, (_, i) => {
  const h = hash(i, 11);
  return { x: -(HALF - 25) + ((h * 37) % (HEAD_W - 50)), w: 1.5 + (h % 3), dark: i % 3 !== 0, end: -4 + (h % 9) };
});
/* Water left on the glass behind the brush (above it), in picture units from the tips' line. */
const DROPS = Array.from({ length: 26 }, (_, i) => {
  const h = hash(i, 7);
  return { x: 30 + ((h * 41) % (W - 60)), y: -30 - (h % 170), r: 3 + (h % 7) };
});
const STREAKS = Array.from({ length: 12 }, (_, i) => {
  const h = hash(i, 23);
  return { x: 60 + i * 98 + (h % 40), len: 120 + (h % 160), w: 1.5 + (h % 2), o: 0.18 + (h % 20) / 100 };
});

/** The featured comparison, scrubbed clean as the visitor scrolls, after a real panel being washed
    with a soapy brush: the picture stays in place while a wide panel brush, its blue bristles down,
    sweeps it straight from the top down. The clean
    glass shows above it with a soft edge, under a film of water with fine streaks and drops that
    dries away behind it; once all of it is clean a gleam of light runs over the glass. The page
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
  const tips = t * TRAVEL; // the bristle tips' line, in picture units
  const done = Math.min(H, Math.max(0, tips)); // how far down the glass is clean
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
                <linearGradient id="scrub-wet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#e8f5ff" stopOpacity="0" />
                  <stop offset="1" stopColor="#e8f5ff" stopOpacity="0.24" />
                </linearGradient>
                {/* the bar: light grey with a brighter top edge */}
                <linearGradient id="scrub-bar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#f6f7f9" />
                  <stop offset="0.38" stopColor="#eef0f3" />
                  <stop offset="0.42" stopColor="#d9dde3" />
                  <stop offset="1" stopColor="#cfd4db" />
                </linearGradient>
                {/* the bristles: fine strands in a few blues, side by side */}
                <pattern id="scrub-strands" patternUnits="userSpaceOnUse" width="14" height="200">
                  <rect width="14" height="200" fill="#2a7ad6" />
                  <rect x="0" width="3" height="200" fill="#0d4fae" />
                  <rect x="3" width="4" height="200" fill="#3a8ce8" />
                  <rect x="7" width="2" height="200" fill="#0a2f6b" />
                  <rect x="9" width="3" height="200" fill="#4f9ff2" />
                  <rect x="12" width="2" height="200" fill="#1c68c9" />
                </pattern>
              </defs>

              <image href={before.src} width={W} height={H} preserveAspectRatio="xMidYMid slice" />
              <image href={after.src} width={W} height={H} preserveAspectRatio="xMidYMid slice" mask="url(#scrub-mask)" />

              {working && (
                <g className="ba-water" aria-hidden="true">
                  {/* the wet film behind the brush, brightest right above the bristles */}
                  <rect y={done - 220} width={W} height="220" fill="url(#scrub-wet)" />
                  {/* fine streaks the bristles leave, running the way it moves */}
                  {STREAKS.map((k) => (
                    <line key={k.x} x1={k.x} x2={k.x} y1={done - k.len} y2={done} stroke="#ffffff" strokeOpacity={k.o} strokeWidth={k.w} strokeLinecap="round" />
                  ))}
                  {/* drops on the glass, each with a bright edge and a glint */}
                  {DROPS.map((d, i) => (
                    <g key={i}>
                      <circle cx={d.x} cy={done + d.y} r={d.r} fill="#cfe8ff" fillOpacity="0.18" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.2" />
                      <circle cx={d.x - d.r * 0.35} cy={done + d.y - d.r * 0.35} r={d.r * 0.28} fill="#ffffff" fillOpacity="0.9" />
                    </g>
                  ))}
                </g>
              )}

              {working && (
                <g transform={`translate(${W / 2} ${tips.toFixed(1)}) scale(${SCALE.toFixed(4)})`} aria-hidden="true">
                  <g>
                    {/* a soft shadow under the head on the glass */}
                    <rect x={-(HALF - 10)} y="-198" width={HEAD_W - 20} height="212" rx="34" fill="#020814" opacity="0.18" transform="translate(10 12)" />
                    {/* the bristles: blue strands with uneven tips and a band of sheen */}
                    <path d={TIPS} fill="url(#scrub-strands)" />
                    <g strokeLinecap="butt">
                      {STRANDS.map((k, i) => (
                        <line key={i} x1={k.x} x2={k.x} y1={-BRISTLE} y2={k.end} stroke={k.dark ? "#061f47" : "#7cbaff"} strokeOpacity={k.dark ? 0.55 : 0.5} strokeWidth={k.w} />
                      ))}
                    </g>
                    <rect x={-(HALF - 20)} y="-94" width={HEAD_W - 40} height="20" fill="#ffffff" opacity="0.16" />
                    {/* the bar that holds them */}
                    <rect x={-HALF} y="-200" width={HEAD_W} height="72" rx="36" fill="url(#scrub-bar)" stroke="#aab1ba" strokeWidth="2.5" />
                    {/* the fitting on top of the bar: a plate, a ribbed stem and a knob */}
                    <rect x="-76" y="-214" width="152" height="32" rx="7" fill="#25282d" />
                    <rect x="-26" y="-280" width="52" height="70" rx="12" fill="#25282d" />
                    <g stroke="#3d4249" strokeWidth="2.5">
                      {[-14, -7, 0, 7, 14].map((x) => (
                        <line key={x} x1={x} x2={x} y1="-271" y2="-214" />
                      ))}
                    </g>
                    <circle cy="-292" r="14" fill="#25282d" />
                  </g>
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
