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

/* The scrub path, in the picture's own 1200 x 800 frame: rows from the top down, right to left and
   back again with a round turn at each end, the way a panel brush is worked over a field.
   Built from whole numbers so the server and the browser draw exactly the same thing. */
const W = 1200;
const H = 800;
const ROWS = 3;
const GAP = 266; // between rows; the scrub is wider than this, so the rows overlap with no gaps
const TOP = (H - GAP * (ROWS - 1)) / 2;
const LEFT = 90;
const RIGHT = W - 90;
const R = GAP / 2;
const STRAIGHT = RIGHT - LEFT;
const TURN = Math.PI * R;
const LENGTH = ROWS * STRAIGHT + (ROWS - 1) * TURN;
const PATH = Array.from({ length: ROWS }, (_, i) => {
  const y = TOP + i * GAP;
  const [from, to] = i % 2 ? [LEFT, RIGHT] : [RIGHT, LEFT];
  const row = `${i === 0 ? `M${from} ${y}` : ""} L${to} ${y}`;
  if (i === ROWS - 1) return row;
  return `${row} A${R} ${R} 0 0 ${i % 2 ? 1 : 0} ${to} ${y + GAP}`;
}).join(" ");

/** Where the brush is after `t` (0-1) of the path. */
function at(t: number) {
  let d = Math.max(0, Math.min(1, t)) * LENGTH;
  for (let i = 0; i < ROWS; i++) {
    const y = TOP + i * GAP;
    const rtl = i % 2 === 0;
    if (d <= STRAIGHT || i === ROWS - 1) {
      const s = Math.min(d, STRAIGHT);
      return { x: rtl ? RIGHT - s : LEFT + s, y };
    }
    d -= STRAIGHT;
    if (d <= TURN) {
      const a = d / R; // round the end of the row, down to the next one
      return { x: rtl ? LEFT - R * Math.sin(a) : RIGHT + R * Math.sin(a), y: y + R - R * Math.cos(a) };
    }
    d -= TURN;
  }
  return { x: LEFT, y: TOP + (ROWS - 1) * GAP };
}

/* Water drops left on the glass just behind the brush (in the head's own frame, behind is -x),
   fixed so every visit draws the same. */
const DROPS = Array.from({ length: 18 }, (_, i) => {
  const h = (Math.imul(i + 7, 2654435761) >>> 0) % 1000;
  return { x: -60 - (h % 150), y: -140 + ((h * 7) % 280), r: 3 + (h % 7) };
});

/** Where the brush is, and which way it is heading (degrees), after `t` of the path. */
function along(t: number) {
  const p = at(t);
  const a = at(t - 0.004);
  const b = at(t + 0.004);
  return { ...p, a: (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI };
}

const POLE_ANGLE = 78; // the pole runs down and a little to the side, out of the frame
/* Bristle tips along the head's two long sides, uneven like a real brush. */
const BRISTLES = Array.from({ length: 26 }, (_, i) => {
  const h = (Math.imul(i + 3, 2654435761) >>> 0) % 100;
  return { y: -94 + i * 7.5, front: 5 + (h % 9), back: 3 + ((h >> 3) % 6) };
});

const WET = 0.05; // the freshly wet glass right behind the brush, as a share of the path
const TRAIL = 0.18; // the thinner film of water further back, drying away
/* Fine streaks of water along the stroke, at different heights across the brush's width. */
const STREAKS = [
  { dy: -128, w: 2, o: 0.35, len: 0.09 },
  { dy: -96, w: 1.5, o: 0.22, len: 0.14 },
  { dy: -55, w: 3, o: 0.3, len: 0.07 },
  { dy: -18, w: 1.5, o: 0.2, len: 0.16 },
  { dy: 24, w: 2.5, o: 0.32, len: 0.1 },
  { dy: 63, w: 1.5, o: 0.22, len: 0.13 },
  { dy: 101, w: 2, o: 0.3, len: 0.08 },
  { dy: 131, w: 1.5, o: 0.2, len: 0.15 },
];

/** The featured comparison, scrubbed clean as the visitor scrolls, after a real panel being washed
    with a soapy brush: the picture stays in place while a panel brush on a yellow telescopic pole
    works over it row by row, the clean panels show along its path with brush-stroke edges, a film of water with fine
    streaks and drops is left behind it, drying away, and once all of it is clean a gleam of
    light runs over the glass. The page moves on once it is fully clean. Dragging with the mouse
    (or the arrow keys) takes over from the scroll; with less motion it rests half done. */
function Featured({ before, after, heading }: { before: Img; after: Img; heading: string }) {
  const [clean, setClean] = useState(0); // how much of the path is scrubbed (0-100)
  const pin = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const manual = useRef(false);

  useEffect(() => {
    const el = pin.current!;
    const frameEl = box.current!;
    // The brush scrubs only while it is moving, and rests when the page rests.
    let idle = 0;
    let last = -1;
    const set = (v: number) => {
      setClean(v);
      if (v === last) return;
      last = v;
      frameEl.dataset.moving = "";
      clearTimeout(idle);
      idle = window.setTimeout(() => delete frameEl.dataset.moving, 220);
    };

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
      clearTimeout(idle);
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
  const brush = along(t);
  const working = t > 0 && t < 1;
  // Dashes in the path's own units: older Safari ignores a normalised path length when it lays out dashes.
  const reveal = { strokeDasharray: `${LENGTH} ${LENGTH}`, strokeDashoffset: LENGTH * (1 - t) };
  const dash = (len: number) => ({ strokeDasharray: `${len * LENGTH} ${LENGTH * 3}`, strokeDashoffset: -(t - len) * LENGTH });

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
                {/* The clean path: a full stroke over a wider, fainter one, so its edges are soft. Plain
                    strokes only, no SVG filter: Safari on phones draws filters in software, far too
                    slowly to follow the scroll. */}
                <mask id="scrub-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
                  <rect width={W} height={H} fill="#000" />
                  <g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" {...reveal}>
                    <path d={PATH} strokeWidth="340" strokeOpacity="0.45" />
                    <path d={PATH} strokeWidth="300" />
                  </g>
                </mask>
                <linearGradient id="scrub-pole" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#ffe27a" />
                  <stop offset="0.45" stopColor="#f2c230" />
                  <stop offset="1" stopColor="#b8890f" />
                </linearGradient>
                <linearGradient id="scrub-bristle" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#dfe6ee" />
                  <stop offset="0.5" stopColor="#ffffff" />
                  <stop offset="1" stopColor="#d3dce6" />
                </linearGradient>
                <linearGradient id="scrub-block" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="#5a6573" />
                  <stop offset="0.5" stopColor="#3a4350" />
                  <stop offset="1" stopColor="#262d36" />
                </linearGradient>
              </defs>

              <image href={before.src} width={W} height={H} preserveAspectRatio="xMidYMid slice" />
              <image href={after.src} width={W} height={H} preserveAspectRatio="xMidYMid slice" mask="url(#scrub-mask)" />

              {working && (
                <g className="ba-water" fill="none" strokeLinecap="butt" strokeLinejoin="round">
                  {/* the wet film: a faint blue tint, brighter right behind the brush */}
                  <path d={PATH} stroke="#bfe0ff" strokeOpacity="0.12" strokeWidth="290" {...dash(TRAIL)} />
                  <path d={PATH} stroke="#e8f5ff" strokeOpacity="0.2" strokeWidth="290" {...dash(WET)} />
                  {/* fine wet streaks the bristles leave along the stroke */}
                  {STREAKS.map((k) => (
                    <path key={k.dy} d={PATH} transform={`translate(0 ${k.dy})`} stroke="#ffffff" strokeOpacity={k.o} strokeWidth={k.w} {...dash(k.len)} />
                  ))}
                </g>
              )}

              {working && (
                <g transform={`translate(${brush.x.toFixed(1)} ${brush.y.toFixed(1)})`} aria-hidden="true">
                  {/* the telescopic pole, coming in from below the picture as if the worker stands there */}
                  <g transform={`rotate(${POLE_ANGLE})`}>
                    <rect x="10" y="-6" width="1500" height="22" rx="11" fill="#020814" opacity="0.22" />
                    <rect x="0" y="-11" width="1500" height="22" rx="11" fill="url(#scrub-pole)" />
                    <rect x="300" y="-12" width="26" height="24" rx="4" fill="#1d232b" />
                    <rect x="620" y="-12" width="26" height="24" rx="4" fill="#1d232b" />
                    <rect x="40" y="-14" width="70" height="28" rx="8" fill="#2a323c" />
                  </g>
                  {/* the brush head, its long side across the way it moves, scrubbing a little while it moves */}
                  <g transform={`rotate(${brush.a.toFixed(1)})`}>
                    {/* drops of water on the glass behind the head, each with a bright edge and a glint */}
                    {DROPS.map((d, i) => (
                      <g key={i}>
                        <circle cx={d.x} cy={d.y} r={d.r} fill="#cfe8ff" fillOpacity="0.18" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1.2" />
                        <circle cx={d.x - d.r * 0.35} cy={d.y - d.r * 0.35} r={d.r * 0.28} fill="#ffffff" fillOpacity="0.9" />
                      </g>
                    ))}
                    <g transform="scale(1.45)">
                    <g className="ba-head">
                      <rect x="-26" y="-104" width="70" height="208" rx="18" fill="#020814" opacity="0.25" />
                      {/* soft white bristles, a fringe wider than the block that holds them */}
                      <rect x="-30" y="-100" width="60" height="200" rx="14" fill="url(#scrub-bristle)" />
                      <g stroke="#ffffff" strokeWidth="2" strokeLinecap="round" opacity="0.7">
                        {BRISTLES.map((b) => (
                          <g key={b.y}>
                            <line x1="29" y1={b.y} x2={29 + b.front} y2={b.y} />
                            <line x1="-29" y1={b.y} x2={-29 - b.back} y2={b.y} />
                          </g>
                        ))}
                      </g>
                      {/* the block, and the fitting the pole screws into */}
                      <rect x="-15" y="-92" width="30" height="184" rx="9" fill="url(#scrub-block)" />
                      <rect x="-12" y="-86" width="5" height="172" rx="2.5" fill="#ffffff" opacity="0.28" />
                      <circle r="17" fill="#1d232b" />
                      <circle r="8" fill="#f2c230" />
                    </g>
                    </g>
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
