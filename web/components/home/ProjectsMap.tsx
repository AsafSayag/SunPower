"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { mapProjects } from "@/content/projectsMap";
import { OUTLINE, smooth } from "@/lib/israelMap";

const COVERAGE_TITLE = "פריסה ארצית: מהגליל ועד אילת";
const COVERAGE_TEXT =
  "צוותי סאן פאוור פועלים בכל הארץ. אנחנו מנהלים, מתחזקים ושוטפים מערכות סולאריות על גגות, על הקרקע, על מאגרי מים ועל דפנות מאגרים, בכל אזור שבו הלקוחות שלנו מחזיקים מערכות.";

// The map's own projection: the country alone, with a little room round it.
const S = 150;
const x = (lon: number) => 14 + (lon - 34.2) * 0.853 * S;
const y = (lat: number) => 14 + (33.38 - lat) * S;
const W = Math.ceil(x(35.95)) + 14;
const H = Math.ceil(y(29.45)) + 14;
const LAND = smooth(OUTLINE, x, y);
// How far each point's button may reach, as a share of the map's width: the distance to its nearest
// neighbour, so where two systems stand close together (Haifa and Yagur) each keeps its own point.
const REACH = mapProjects.map((a) =>
  Math.min(...mapProjects.filter((b) => b !== a).map((b) => Math.hypot(x(a.lon) - x(b.lon), y(a.lat) - y(b.lat)))) / W * 100,
);
const [EYEBROW, REST] = COVERAGE_TITLE.split(/:\s*/);
// A system's size as the card shows it: in kilowatts, at most one decimal (21,193 / 262.4).
const kwFmt = new Intl.NumberFormat("he-IL", { maximumFractionDigits: 1 });
const size = (kw: number) => `${kwFmt.format(kw)} קילוואט`;

/* Three of the kinds of system the text names, in photos from the site; captioned by kind, not by
   place, until photos of named projects are supplied. */
const KINDS: { src: string; alt: string; caption: string; focus?: string }[] = [
  { src: "/media/roof-long-960.jpg", alt: "מערכת סולארית על גג מבנה חקלאי", caption: "גגות" },
  { src: "/media/reservoir-sunny-960.webp", alt: "מערכת סולארית צפה על מאגר מים", caption: "מאגרי מים" },
  { src: "/media/roof-wide-960.webp", alt: "צוות סאן פאוור שוטף פאנלים על גג", caption: "צוותים בשטח", focus: "12% 50%" },
];

/** The coverage section of the home page and the knowledge centre: on navy, the heading, the text and three photos of the kinds of
    system; beside them on the light page (under them on a phone), the country as a fine blue
    outline with the company's systems marked on it by small points. Pointing at a point on a
    computer, or tapping it on a phone, opens a card with the system's photo, its place and
    its size; another tap, a tap elsewhere or Escape closes it. The points are buttons, so the
    cards open from the keyboard too. The points are in content/projectsMap.ts. */
export default function ProjectsMap() {
  const [open, setOpen] = useState<number | null>(null);
  const [place, setPlace] = useState<{ left: number; top: number; mode: "side" | "above" | "below" } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const id = useId();

  const hovers = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const show = useCallback((i: number) => setOpen(i), []);
  // Under a mouse the card belongs to its point: it goes the moment the pointer leaves the point
  // (the card holds nothing to click, so there is no need to reach it).
  const hide = () => setOpen(null);

  // Place the card by its point. Where there is room beside the country, level with the point on
  // that side, west of the country first (away from the text beside the map), so it covers no other
  // point; otherwise centred over the point within the map's panel, under it in the upper half of
  // the country and above it in the lower.
  useEffect(() => {
    if (open === null || !stage.current || !card.current) return setPlace(null);
    const s = stage.current.getBoundingClientRect();
    const point = stage.current.querySelector<HTMLElement>(`[data-pin="${open}"]`)!.getBoundingClientRect();
    const map = stage.current.querySelector<HTMLElement>(".pmap-country")!.getBoundingClientRect();
    const [cw, ch] = [card.current.offsetWidth, card.current.offsetHeight];
    const cy = point.top + point.height / 2 - s.top;
    const top = Math.min(Math.max(cy - ch / 2, 8), s.height - ch - 8);
    // (the room counts up to the window's edge: the card may run out of the stage into the margin)
    if (map.left > cw + 40) return setPlace({ left: map.left - s.left - 24 - cw, top, mode: "side" });
    // East of the country only while the text is above the map, not beside it on that side.
    const head = stage.current.parentElement!.querySelector<HTMLElement>(".section-head")!.getBoundingClientRect();
    const textBeside = head.bottom > s.top + 1;
    if (!textBeside && document.documentElement.clientWidth - map.right > cw + 40) return setPlace({ left: map.right - s.left + 24, top, mode: "side" });
    const cx = point.left + point.width / 2 - s.left;
    const left = Math.min(Math.max(cx - cw / 2, 8), s.width - cw - 8);
    const below = cy < s.height * 0.5;
    setPlace({ left, top: below ? point.bottom - s.top + 12 : point.top - s.top - 12, mode: below ? "below" : "above" });
  }, [open]);

  // A tap anywhere but on a point or the card, or Escape, closes the card.
  useEffect(() => {
    if (open === null) return;
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.(".pmap-pin, .pmap-card")) setOpen(null);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(null);
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const p = open === null ? null : mapProjects[open];

  return (
    <div className="pmap">
      <div className="section-head section-head--center reveal">
        {/* The title's first part ("פריסה ארצית") as a small line over the rest; the colon stays in
            the heading for readers and search engines, hidden on screen. */}
        <h2 id="coverage-title" className="h2 heading-accent heading-accent--center">
          <span className="pmap-eyebrow">
            {EYEBROW}
            <span className="visually-hidden">:</span>
          </span>{" "}
          {REST}
        </h2>
        <p className="pmap-intro">{COVERAGE_TEXT}</p>
        <ul className="pmap-kinds">
          {KINDS.map((k) => (
            <li key={k.caption}>
              <figure>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={k.src} alt={k.alt} width={960} height={540} loading="lazy" decoding="async" style={k.focus ? { objectPosition: k.focus } : undefined} />
                <figcaption>{k.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>

      <div className="pmap-stage reveal" ref={stage}>
        <div className="pmap-country" style={{ aspectRatio: `${W} / ${H}` }}>
          <svg className="pmap-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <path d={LAND} className="pmap-land" />
          </svg>

          <ul className="pmap-pins">
            {mapProjects.map((pr, i) => (
              <li key={`${pr.place}-${i}`} style={{ left: `${(x(pr.lon) / W) * 100}%`, top: `${(y(pr.lat) / H) * 100}%`, "--i": i, "--reach": REACH[i].toFixed(2) } as React.CSSProperties}>
                <button
                  type="button"
                  className="pmap-pin"
                  data-pin={i}
                  aria-expanded={open === i}
                  aria-controls={`${id}-card`}
                  aria-label={`${pr.place}, ${size(pr.kw)}`}
                  onPointerEnter={(e) => e.pointerType === "mouse" && hovers() && show(i)}
                  onPointerLeave={(e) => e.pointerType === "mouse" && hovers() && hide()}
                  // Keyboard focus opens the card; a tap's focus does not, the tap's click does.
                  onFocus={(e) => e.currentTarget.matches(":focus-visible") && show(i)}
                  onClick={(e) => {
                    // A mouse click lands on a card the hover already opened: leave it open.
                    if (e.detail > 0 && hovers()) return show(i);
                    setOpen((o) => (o === i ? null : i));
                  }}
                />
              </li>
            ))}
          </ul>
        </div>

        <div
          ref={card}
          id={`${id}-card`}
          className="pmap-card"
          role="region"
          aria-live="polite"
          aria-label={p ? `${p.place}, ${size(p.kw)}` : undefined}
          data-open={p && place ? "" : undefined}
          data-mode={place?.mode}
          style={place ? { left: place.left, top: place.top } : undefined}
        >
          {p && (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`/media/sites/${p.photo}.jpg`} alt="" width={640} height={480} decoding="async" style={p.focus ? { objectPosition: p.focus } : undefined} />
              <div className="pmap-card-body">
                <p className="pmap-card-name">{p.place}</p>
                <p className="pmap-card-place">גודל המערכת: {size(p.kw)}</p>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
