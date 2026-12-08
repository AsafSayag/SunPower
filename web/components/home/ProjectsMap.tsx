"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { mapProjects } from "@/content/projectsMap";
import { RELIEF, place as onRelief, spread } from "@/lib/israelRelief";
import MediaImg from "@/components/MediaImg";

const COVERAGE_TITLE = "פריסה ארצית: מהגליל ועד אילת";
const COVERAGE_TEXT =
  "צוותי סאן פאוור פועלים בכל הארץ. אנחנו מנהלים, מתחזקים ושוטפים מערכות סולאריות על גגות, על הקרקע, על מאגרי מים ועל דפנות מאגרים, בכל אזור שבו הלקוחות שלנו מחזיקים מערכות.";

// The country is a picture of a relief model (lib/israelRelief.ts). Each system stands where the
// picture shows its place, and points closer than GAP of the picture's pixels are moved a little
// apart, so every one can be seen and pressed on its own.
const GAP = 50;
const { w: W, h: H, img: IMG } = RELIEF;
const PINS = spread(mapProjects.map((pr) => onRelief(pr.lon, pr.lat)), GAP);
// How far each point's button may reach, as a share of the map's width: the distance to its nearest
// neighbour, so where two systems stand close together (Haifa and Yagur) each keeps its own point.
const REACH = PINS.map((a) => (Math.min(...PINS.filter((b) => b !== a).map((b) => Math.hypot(a[0] - b[0], a[1] - b[1]))) / W) * 100);
const pct = (n: number) => `${n.toFixed(2)}%`;
// How far from a point a finger's tap still opens it, in screen pixels (half of 44px, the size
// Apple and WCAG's AAA level set for a finger's target)
const SNAP = 22;
const [EYEBROW, REST] = COVERAGE_TITLE.split(/:\s*/);
// A system's size as the card shows it: in kilowatts, at most one decimal (21,193 / 262.4).
const kwFmt = new Intl.NumberFormat("he-IL", { maximumFractionDigits: 1 });
const size = (kw: number) => `${kwFmt.format(kw)} קילוואט`;

/* Three of the kinds of system the text names, in photos from the site; captioned by kind, not by
   place, until photos of named projects are supplied. */
const KINDS: { src: string; alt: string; caption: string; focus?: string }[] = [
  { src: "/media/roof-long-960.jpg", alt: "מערכת סולארית על גג מבנה חקלאי", caption: "גגות" },
  { src: "/media/reservoir-panels-960.jpg", alt: "מערכת סולארית צפה על מאגר מים", caption: "מאגרי מים", focus: "50% 62%" },
  { src: "/media/roof-wide-960.webp", alt: "צוות סאן פאוור שוטף פאנלים על גג", caption: "צוותים בשטח", focus: "12% 50%" },
];

/** The coverage section of the home page and the knowledge centre: on navy, the heading, the text and three photos of the kinds of
    system; beside them on the light page (under them on a phone), the country as a relief model cut
    from a slab of sky blue, with the company's systems marked on it by small points, each with a
    soft ring that beats outward to show it can be pressed. Pointing at a point on a
    computer, or tapping it on a phone, opens a card with the system's photo, its place and
    its size; another tap, a tap elsewhere or Escape closes it. The points are buttons, so the
    cards open from the keyboard too. The points are in content/projectsMap.ts. */
export default function ProjectsMap() {
  const [open, setOpen] = useState<number | null>(null);
  const [place, setPlace] = useState<{ left: number; top: number; mode: "side" | "above" | "below" } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const country = useRef<HTMLDivElement>(null);
  const finger = useRef(false); // the last press on the map was a finger (or a pen), not a mouse

  const id = useId();

  const hovers = () => window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const show = useCallback((i: number) => setOpen(i), []);
  // Under a mouse the card belongs to its point: it goes the moment the pointer leaves the point
  // (the card holds nothing to click, so there is no need to reach it).
  const hide = () => setOpen(null);
  // A finger is wider than the points, and some stand only a few kilometres apart. So a tap
  // anywhere on the map opens the point nearest to it, within SNAP pixels: every point answers to
  // a fingertip-wide circle (44px), and between two close points the nearer one wins. A tap on the
  // open point, or near it, closes its card; a tap on the map far from every point closes it too.
  const tap = (e: React.MouseEvent) => {
    if (!finger.current || e.detail === 0) return;
    let near: number | null = null;
    let best = SNAP;
    country.current!.querySelectorAll<HTMLElement>(".pmap-pin").forEach((pin, i) => {
      const r = pin.getBoundingClientRect();
      const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
      if (d <= best) [near, best] = [i, d];
    });
    setOpen((o) => (near === null || o === near ? null : near));
  };

  // Place the card by its point, where it hides the fewest other points. In order, the first that
  // hides none: beside the country, level with the point (west first, away from the text beside the
  // map; east only while the text is above it); beside the point itself, west then east (east may
  // lie over the text beside the map, rather than over other points), level with it, then hanging
  // down from it, then rising to it; centred
  // on the point within the map's panel, under it in the upper half of the country and above it in
  // the lower. If every place hides some, the one that hides fewest.
  useEffect(() => {
    if (open === null || !stage.current || !card.current) return setPlace(null);
    const s = stage.current.getBoundingClientRect();
    const point = stage.current.querySelector<HTMLElement>(`[data-pin="${open}"]`)!.getBoundingClientRect();
    const map = stage.current.querySelector<HTMLElement>(".pmap-country")!.getBoundingClientRect(); // the box round the country
    const [cw, ch] = [card.current.offsetWidth, card.current.offsetHeight];
    const cy = point.top + point.height / 2 - s.top;
    const top = Math.min(Math.max(cy - ch / 2, 8), s.height - ch - 8);
    const head = stage.current.parentElement!.querySelector<HTMLElement>(".section-head")!.getBoundingClientRect();
    const textBeside = head.bottom > s.top + 1;
    // (a card may run out of the stage into the margin, up to the window's edges)
    const [minLeft, maxLeft] = [8 - s.left, document.documentElement.clientWidth - s.left - cw - 8];
    const cx = point.left + point.width / 2 - s.left;
    const below = cy < s.height * 0.5;
    type Place = { left: number; top: number; mode: "side" | "above" | "below" };
    const places: Place[] = [];
    if (map.left > cw + 40) places.push({ left: map.left - s.left - 24 - cw, top, mode: "side" });
    if (!textBeside && document.documentElement.clientWidth - map.right > cw + 40) places.push({ left: map.right - s.left + 24, top, mode: "side" });
    // Beside the point: level with it, then hanging down from it, then rising up to it (the card's
    // top or foot at the point), each within the map's panel.
    const clampTop = (t: number) => Math.min(Math.max(t, 8), s.height - ch - 8);
    const levels = [top, clampTop(cy - 24), clampTop(cy - ch + 24)];
    const west = point.left - s.left - 16 - cw;
    const east = point.right - s.left + 16;
    for (const t of levels) {
      if (west >= minLeft) places.push({ left: west, top: t, mode: "side" });
      if (east <= maxLeft) places.push({ left: east, top: t, mode: "side" }); // (over the text for a moment, rather than over points)
    }
    const left = Math.min(Math.max(cx - cw / 2, 8), s.width - cw - 8);
    places.push({ left, top: below ? point.bottom - s.top + 12 : point.top - s.top - 12, mode: below ? "below" : "above" });
    // How many other points a place hides (an "above" card hangs up from its top)
    const others = [...stage.current.querySelectorAll<HTMLElement>(".pmap-pin")]
      .filter((el) => el.dataset.pin !== String(open))
      .map((el) => el.getBoundingClientRect())
      .map((r) => [r.left + r.width / 2 - s.left, r.top + r.height / 2 - s.top]);
    const hides = (p: Place) => {
      const t = p.mode === "above" ? p.top - ch : p.top;
      return others.filter(([x, y]) => x > p.left && x < p.left + cw && y > t && y < t + ch).length;
    };
    setPlace(places.reduce((best, p) => (hides(p) < hides(best) ? p : best)));
  }, [open]);

  // A tap anywhere but on a point or the card, or Escape, closes the card.
  useEffect(() => {
    if (open === null) return;
    const away = (e: PointerEvent) => {
      // (a finger on the map is handled by its tap, which may pick a point near it)
      if (e.pointerType !== "mouse" && country.current?.contains(e.target as Node)) return;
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
                <MediaImg src={k.src} alt={k.alt} width={960} height={540} loading="lazy" decoding="async" style={k.focus ? { objectPosition: k.focus } : undefined} />
                <figcaption>{k.caption}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>

      <div className="pmap-stage reveal" ref={stage}>
        <div className="pmap-country" ref={country} style={{ "--map-ratio": `${W} / ${H}` } as React.CSSProperties} onPointerDown={(e) => (finger.current = e.pointerType !== "mouse")} onClick={tap}>
          {/* the picture runs past the box, by its shadow */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="pmap-relief" src={IMG.src} alt="" width={IMG.w} height={IMG.h} loading="lazy" decoding="async" draggable={false} style={{ left: pct((IMG.x / W) * 100), top: pct((IMG.y / H) * 100), width: pct((IMG.w / W) * 100), height: pct((IMG.h / H) * 100) }} />

          <ul className="pmap-pins">
            {mapProjects.map((pr, i) => (
              <li key={`${pr.place}-${i}`} style={{ left: pct((PINS[i][0] / W) * 100), top: pct((PINS[i][1] / H) * 100), "--i": i, "--reach": REACH[i].toFixed(2) } as React.CSSProperties}>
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
                    if (finger.current && e.detail > 0) return; // a tap: the map's own (tap, above) picks the point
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
              <MediaImg src={`/media/sites/${p.photo}.jpg`} alt="" width={640} height={480} decoding="async" style={p.focus ? { objectPosition: p.focus } : undefined} />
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
