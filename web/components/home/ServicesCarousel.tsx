"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrubFrame } from "@/components/home/BeforeAfter";
import type { Img } from "@/lib/site";
import { stillMotion } from "@/lib/a11y";

/* The home page's "שירותים נוספים": three services in a carousel, the one in the middle large and the
   other two smaller at its sides. The washing of the Anot reservoir opens in the middle, scrubbed
   clean as the visitor scrolls while the page holds still, as it was before the carousel. The two 3D
   films (public/embeds/sp3d.html, one page with a scene per ?v=) run only in the middle; at the sides
   they are still frames, so the page never draws more than one film at a time. */

type Film = { key: string; title: string; scene: "t2" | "r1"; poster: string; alt: string };
type Slide = { key: "anot"; title: string } | Film;

const SLIDES: Slide[] = [
  { key: "anot", title: "שטיפת מערכת על מאגר צף" }, // renamed at the client's request, 07.12.2026
  { key: "drone", title: "סריקה תרמית ברחפן", scene: "t2", poster: "/embeds/poster-drone.jpg", alt: "רחפן עם מצלמה תרמית סורק שולחן פאנלים סולאריים" },
  { key: "panel", title: "החלפת פאנל שבור", scene: "r1", poster: "/embeds/poster-panel.jpg", alt: "פאנל סולארי שבור מוחלף בפאנל זהה בשדה סולארי" },
];
const N = SLIDES.length;

/** Where slide `i` sits when `active` is in the middle: 0 the middle, 1 the next (on the left, as
    Hebrew reads), -1 the previous (on the right). Three slides, so each side always holds one. */
const place = (i: number, active: number) => ((i - active + N + 1) % N) - 1;

export default function ServicesCarousel({ before, after }: { before: Img; after: Img }) {
  const [active, setActive] = useState(0);
  const [clean, setClean] = useState(0); // how much of the Anot picture is scrubbed (0-100)
  const pin = useRef<HTMLDivElement>(null);
  const manual = useRef(false); // the visitor scrubs by hand: stop following the scroll
  const released = useRef(false); // the page no longer holds still for the scrub
  const tween = useRef(0);
  const settle = useRef(0);
  const still = useRef(false); // reduced motion: no pin, the picture rests half done
  const cleanNow = useRef(0);
  useEffect(() => {
    cleanNow.current = clean;
  }, [clean]);

  /* The scrub follows the scroll while the page holds the stage in place (data-pin="true"). */
  useEffect(() => {
    const el = pin.current!;
    if (stillMotion()) {
      still.current = true;
      const half = () => setClean(50);
      half();
      return;
    }
    el.dataset.pin = "true";
    let frame = 0;
    const update = () => {
      frame = 0;
      if (manual.current || released.current) return;
      const rect = el.getBoundingClientRect();
      // The stage is full height on wide screens and only as tall as its content on phones,
      // where it sticks under the header: the scroll it stays pinned for is what is left over.
      const stage = el.firstElementChild as HTMLElement;
      const stick = parseFloat(getComputedStyle(stage).top) || 0;
      const travel = rect.height - stage.offsetHeight;
      if (travel <= 0) return;
      // Finish a little before the picture is released, so the clean result holds for a moment.
      const t = Math.min(1, Math.max(0, (stick - rect.top) / (travel * 0.88)));
      setClean(Math.round(t * 1000) / 10);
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
      cancelAnimationFrame(tween.current);
      cancelAnimationFrame(settle.current);
      delete el.dataset.pin;
    };
  }, []);

  /* Leaving the Anot slide lets the page go on: the extra scroll the stage was held for is taken
     away, and the window moves by the same amount so nothing on screen jumps. The scrub then
     finishes by itself. */
  const release = useCallback(() => {
    const el = pin.current;
    cancelAnimationFrame(settle.current);
    if (released.current || !el) return;
    released.current = true;
    if (el.dataset.pin === "true") {
      const stage = el.firstElementChild as HTMLElement;
      const rect = el.getBoundingClientRect();
      const stick = parseFloat(getComputedStyle(stage).top) || 0;
      const travel = rect.height - stage.offsetHeight;
      const shift = Math.min(travel, Math.max(0, stick - rect.top));
      el.dataset.pin = "done";
      if (shift > 0) window.scrollTo({ top: window.scrollY - shift, behavior: "instant" });
    }
    const from = cleanNow.current;
    if (from >= 100) return;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - start) / 1400);
      setClean(from + (100 - from) * (1 - Math.pow(1 - p, 3)));
      if (p < 1) tween.current = requestAnimationFrame(step);
    };
    tween.current = requestAnimationFrame(step);
  }, []);

  /* Back to the Anot slide: the picture is dirty again and the page holds still for the scrub once
     more. If the stage is above the point where it pins, the window first glides it there (about half
     a second), so it does not jump; the pin comes back once it has arrived. */
  const repin = useCallback(() => {
    const el = pin.current;
    if (!released.current || !el) return;
    cancelAnimationFrame(tween.current);
    cancelAnimationFrame(settle.current);
    manual.current = false;
    if (still.current) {
      released.current = false;
      setClean(50);
      return;
    }
    setClean(0);
    const stage = el.firstElementChild as HTMLElement;
    const stick = parseFloat(getComputedStyle(stage).top) || 0;
    const pinNow = () => {
      el.dataset.pin = "true";
      released.current = false;
      window.dispatchEvent(new Event("scroll")); // set the scrub from where the page now is
    };
    const above = stick - el.getBoundingClientRect().top;
    if (above <= 1) return pinNow();
    // The glide is driven here, frame by frame, rather than by the browser's smooth scroll, which
    // can be cut short; the pin comes back exactly where the stage has arrived.
    const from = window.scrollY;
    const start = performance.now();
    const glide = (now: number) => {
      const p = Math.min(1, (now - start) / 520);
      window.scrollTo({ top: from - above * (1 - Math.pow(1 - p, 3)), behavior: "instant" });
      if (p < 1) settle.current = requestAnimationFrame(glide);
      else pinNow();
    };
    settle.current = requestAnimationFrame(glide);
  }, []);

  const go = useCallback(
    (i: number) => {
      const next = (i + N) % N;
      if (next === 0) repin();
      else release();
      setActive(next);
    },
    [release, repin],
  );

  /* Touch: a sideways swipe moves the carousel (the picture itself follows only the scroll). Moving the
     finger to the right brings the slide on the left, the next one. */
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = swipe.current;
    swipe.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) go(active + (dx > 0 ? 1 : -1));
  };

  return (
    <div ref={pin} className="ba-pin">
      <div className="ba-stage">
        <div className="container-x">
          <div className="section-head section-head--center">
            <h2 className="h2 heading-accent heading-accent--center">שירותים נוספים</h2>
          </div>
          <div className="svc-car" role="region" aria-roledescription="קרוסלה" aria-label="שירותים נוספים">
            <div className="svc-track" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onPointerCancel={() => (swipe.current = null)}>
              {SLIDES.map((s, i) => {
                const pos = place(i, active);
                return (
                  <div key={s.key} className="svc-slide" data-pos={pos} role="group" aria-roledescription="שקופית" aria-label={s.title} aria-hidden={pos !== 0 || undefined} inert={pos !== 0}>
                    {s.key === "anot" ? (
                      <ScrubFrame
                        before={before}
                        after={after}
                        clean={clean}
                        className="svc-ba"
                        onScrub={(v) => {
                          manual.current = true;
                          cancelAnimationFrame(tween.current);
                          setClean(v);
                        }}
                      />
                    ) : (
                      <FilmSlide film={s as Film} on={pos === 0} />
                    )}
                  </div>
                );
              })}
              {/* The side slides as buttons over them (the slides themselves are inert when aside). */}
              {SLIDES.map((s, i) => {
                const pos = place(i, active);
                return pos === 0 ? null : (
                  <button key={s.key} type="button" className="svc-peek" data-pos={pos} onClick={() => go(i)} tabIndex={-1} aria-hidden="true">
                    <span>{s.title}</span>
                  </button>
                );
              })}
            </div>
            <div className="svc-bar">
              <button type="button" className="svc-arrow" onClick={() => go(active - 1)} aria-label={`הקודם: ${SLIDES[(active - 1 + N) % N].title}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
              </button>
              <div className="svc-now">
                <h3 className="svc-title" aria-live="polite">{SLIDES[active].title}</h3>
                <div className="svc-dots">
                  {SLIDES.map((s, i) => (
                    <button key={s.key} type="button" aria-label={s.title} aria-current={i === active || undefined} onClick={() => go(i)} />
                  ))}
                </div>
              </div>
              <button type="button" className="svc-arrow" onClick={() => go(active + 1)} aria-label={`הבא: ${SLIDES[(active + 1) % N].title}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A 3D film: its still frame always, and the film itself over it once it has been in the middle.
    The film page is loaded the first time it comes to the middle and is kept, paused, when it moves
    aside; back in the middle it plays from the start. It shows only after its own opening fade, so
    the still frame passes straight into the moving picture. */
function FilmSlide({ film, on }: { film: Film; on: boolean }) {
  const [loaded, setLoaded] = useState(false); // the film page has been asked for
  const [ready, setReady] = useState(false); // its scene is built
  const frame = useRef<HTMLIFrameElement>(null);
  if (on && !loaded) setLoaded(true);

  useEffect(() => {
    const hear = (e: MessageEvent) => {
      if (e.origin === location.origin && e.source === frame.current?.contentWindow && e.data?.sp3d === "ready") setReady(true);
    };
    window.addEventListener("message", hear);
    return () => window.removeEventListener("message", hear);
  }, []);

  useEffect(() => {
    const sp = (frame.current?.contentWindow as (Window & { __sp?: { play(): void; pause(): void } }) | null)?.__sp;
    if (!ready || !sp) return;
    if (on) sp.play();
    else sp.pause();
  }, [on, ready]);

  // The film's own parallax follows the pointer; a layer over it takes the pointer (and the swipe).
  const point = (e: React.PointerEvent<HTMLDivElement>) => {
    const sp = (frame.current?.contentWindow as (Window & { __sp?: { ptr(x: number, y: number): void } }) | null)?.__sp;
    if (!sp) return;
    if (e.type === "pointerleave") return sp.ptr(0, 0);
    const r = e.currentTarget.getBoundingClientRect();
    sp.ptr(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
  };

  return (
    <div className="svc-film" data-live={(on && ready) || undefined}>
      <Image src={film.poster} alt={film.alt} fill sizes="(max-width: 48rem) 80vw, 60rem" />
      {loaded && <iframe ref={frame} src={`/embeds/sp3d.html?v=${film.scene}&paused`} title={film.title} tabIndex={-1} />}
      <div className="svc-film-touch" onPointerMove={point} onPointerLeave={point} />
    </div>
  );
}
