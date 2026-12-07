"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { mapProjects } from "@/content/projectsMap";
import { KINNERET, OUTLINE, sampled, smooth } from "@/lib/israelMap";
import type { MapGl } from "@/components/home/israelMapGl";
import MediaImg from "@/components/MediaImg";
import { afterOpening } from "@/lib/loader";

const COVERAGE_TITLE = "פריסה ארצית: מהגליל ועד אילת";
const COVERAGE_TEXT =
  "צוותי סאן פאוור פועלים בכל הארץ. אנחנו מנהלים, מתחזקים ושוטפים מערכות סולאריות על גגות, על הקרקע, על מאגרי מים ועל דפנות מאגרים, בכל אזור שבו הלקוחות שלנו מחזיקים מערכות.";

// The map's own projection: the country alone, with a little room round it.
const S = 150;
const x = (lon: number) => 14 + (lon - 34.2) * 0.853 * S;
const y = (lat: number) => 14 + (33.38 - lat) * S;
const W = Math.ceil(x(35.95)) + 14;
const H = Math.ceil(y(29.45)) + 14;
// (the Sea of Galilee cut out of it)
const LAND = smooth(OUTLINE, x, y) + smooth(KINNERET, x, y);
// Back from the drawing to the globe, for the 3D map's relief (israelMapGl.ts)
const lonLat = (px: number, py: number): [number, number] => [34.2 + (px - 14) / (0.853 * S), 33.38 - (py - 14) / S];
const EDGE = sampled(OUTLINE, x, y); // the country's outline, as points
const PINS = mapProjects.map((pr): [number, number] => [x(pr.lon), y(pr.lat)]);
// The country as a raised relief: the face lifted off the page by DEPTH map units, its side walls
// built from copies of the shape stepped down and to the east (the light comes from the north-west).
const DEPTH = 10;
const WALL = Array.from({ length: DEPTH }, (_, k) => k + 1);
// How far each point's button may reach, as a share of the map's width: the distance to its nearest
// neighbour, so where two systems stand close together (Haifa and Yagur) each keeps its own point.
const REACH = mapProjects.map((a) =>
  Math.min(...mapProjects.filter((b) => b !== a).map((b) => Math.hypot(x(a.lon) - x(b.lon), y(a.lat) - y(b.lat)))) / W * 100,
);
// The northernmost and southernmost points
const SOUTH = PINS.reduce((m, p, i) => (p[1] > PINS[m][1] ? i : m), 0);
const NORTH = PINS.reduce((m, p, i) => (p[1] < PINS[m][1] ? i : m), 0);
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
  { src: "/media/reservoir-sunny-960.webp", alt: "מערכת סולארית צפה על מאגר מים", caption: "מאגרי מים" },
  { src: "/media/roof-wide-960.webp", alt: "צוות סאן פאוור שוטף פאנלים על גג", caption: "צוותים בשטח", focus: "12% 50%" },
];

/** The coverage section of the home page and the knowledge centre: on navy, the heading, the text and three photos of the kinds of
    system; beside them on the light page (under them on a phone), the country as a raised blue
    relief, lit from the north-west, with the company's systems marked on it by small points. Pointing at a point on a
    computer, or tapping it on a phone, opens a card with the system's photo, its place and
    its size; another tap, a tap elsewhere or Escape closes it. The points are buttons, so the
    cards open from the keyboard too. The points are in content/projectsMap.ts. */
export default function ProjectsMap() {
  const [open, setOpen] = useState<number | null>(null);
  const [place, setPlace] = useState<{ left: number; top: number; mode: "side" | "above" | "below" } | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const country = useRef<HTMLDivElement>(null);
  const model = useRef<MapGl | null>(null); // the 3D model, once it is up
  const finger = useRef(false); // the last press on the map was a finger (or a pen), not a mouse

  /* The country in 3D (israelMapGl.ts), once the page is up and the map is near the screen: the
     points then stand where the model shows each place. If WebGL fails, the drawing below stays. */
  useEffect(() => {
    const host = country.current;
    if (!host) return;
    let gl: MapGl | null = null;
    let gone = false;
    let cancelOpening = () => {};
    const place = () => {
      if (!gl) return;
      const at = gl.project(PINS);
      // How wide the drawing now shows on screen, for the points' reach (globals.css, .pmap-pin):
      // measured along the two points farthest apart from north to south, where the tilted model
      // is the most foreshortened, so two neighbours' buttons never overlap.
      const [a, b] = [SOUTH, NORTH];
      if (a !== b) host.style.setProperty("--map-w", `${((Math.hypot(at[a].x - at[b].x, at[a].y - at[b].y) / Math.hypot(PINS[a][0] - PINS[b][0], PINS[a][1] - PINS[b][1])) * W * 0.9).toFixed(1)}px`); // with a tenth to spare for the perspective
      host.querySelectorAll<HTMLElement>(".pmap-pins > li").forEach((li, i) => {
        li.style.left = `${at[i].x}px`;
        li.style.top = `${at[i].y}px`;
      });
    };
    const upgrade = async () => {
      try {
        const { createMapGl } = await import("@/components/home/israelMapGl");
        const made = await createMapGl(host, { W, H, outline: EDGE, hole: sampled(KINNERET, x, y, 6), smoothUpTo: 27, lonLat, onFrame: place });
        if (gone) return made.dispose();
        gl = made;
        model.current = made;
        place();
        host.classList.add("is-gl");
      } catch {
        gl = null;
      }
    };
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        cancelOpening = afterOpening(() => void upgrade());
      },
      { rootMargin: "800px 0px" },
    );
    near.observe(host);
    return () => {
      gone = true;
      near.disconnect();
      cancelOpening();
      gl?.dispose();
      model.current = null;
      host.classList.remove("is-gl");
    };
  }, []);
  const id = useId();
  const uid = `pm${id.replace(/[^a-zA-Z0-9]/g, "")}`; // for the SVG's own gradients and filters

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
    // The country as drawn: the 3D model's outline on screen, which fills only part of its frame;
    // the frame itself while the flat drawing shows (it is cut to the country's shape).
    const frame = stage.current.querySelector<HTMLElement>(".pmap-country")!.getBoundingClientRect();
    const edge = model.current?.project(EDGE.map((e): [number, number] => [e.x, e.y]));
    const map = edge
      ? { left: frame.left + Math.min(...edge.map((e) => e.x)), right: frame.left + Math.max(...edge.map((e) => e.x)) }
      : frame;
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
          <svg className="pmap-svg" viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            <defs>
              {/* the face: turquoise on the coastal plain in the south-west, deeper blue to the north-east */}
              <linearGradient id={`${uid}-face`} x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor="#5ee6fb" />
                <stop offset="0.5" stopColor="#4ccaf4" />
                <stop offset="1" stopColor="#4cb0ea" />
              </linearGradient>
              <linearGradient id={`${uid}-wall`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#38acdf" />
                <stop offset="1" stopColor="#2493d2" />
              </linearGradient>
              {/* hills and ridges: fractal noise lit from the north-west, laid over the face's colour */}
              <filter id={`${uid}-relief`} x="0" y="0" width="1" height="1" colorInterpolationFilters="sRGB">
                <feTurbulence type="fractalNoise" baseFrequency="0.07 0.05" numOctaves="5" seed="11" result="noise" />
                <feDiffuseLighting in="noise" surfaceScale="1.7" lightingColor="#ffffff" result="light">
                  <feDistantLight azimuth="225" elevation="58" />
                </feDiffuseLighting>
                <feComposite in="light" in2="SourceGraphic" operator="arithmetic" k1="0.32" k2="0" k3="0.8" k4="0" />
              </filter>
              <filter id={`${uid}-shadow`} x="-30%" y="-10%" width="160%" height="125%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
            </defs>
            {/* its soft shadow on the page, then the side walls, then the face with a light rim */}
            <path fillRule="evenodd" d={LAND} className="pmap-shadow" transform={`translate(${DEPTH * 0.9} ${DEPTH * 1.8})`} filter={`url(#${uid}-shadow)`} />
            {WALL.map((k) => (
              <path fillRule="evenodd" key={k} d={LAND} fill={`url(#${uid}-wall)`} transform={`translate(${(k * 0.4).toFixed(1)} ${k})`} />
            ))}
            <path fillRule="evenodd" d={LAND} fill={`url(#${uid}-face)`} filter={`url(#${uid}-relief)`} />
            <path fillRule="evenodd" d={LAND} className="pmap-land" />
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
