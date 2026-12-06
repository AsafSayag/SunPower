"use client";

import { useEffect, useRef, useState } from "react";

const PHOTOS = [
  { name: "team-arms", width: 1068, height: 708, alt: "אוריין ועילי, מייסדי סאן פאוור, בחולצות לבנות וידיים שלובות", focus: "52% 50%" },
  { name: "team-thumbs", width: 1528, height: 1016, alt: "אוריין ועילי, מייסדי סאן פאוור, מחייכים ומצביעים אל המצלמה", focus: "50% 50%" },
];

/** The founders: the formal photo first, and once the whole frame is on screen (its middle at about
    two thirds of the screen's height) it fades quickly into the smiling one, early enough that one
    scroll through the section shows both; back again when scrolling up. The switch happens at a
    point, not along the scroll, so each photo stays whole on screen for a while however fast the
    visitor scrolls. The gap between the two points keeps it from flickering at the line. */
export default function AboutPhotos() {
  const ref = useRef<HTMLDivElement>(null);
  const [second, setSecond] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      const middle = (r.top + r.height / 2) / window.innerHeight;
      setSecond((was) => (was ? middle < 0.84 : middle < 0.68));
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(check); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="about-photo reveal" data-second={second || undefined}>
      {PHOTOS.map((p, i) => (
        <picture key={p.name}>
          {/* An 800px copy for phones (about a fifth of the full one), the full photo for wide screens */}
          <source type="image/avif" srcSet={`/media/${p.name}-800.avif 800w, /media/${p.name}.avif ${p.width}w`} sizes="(min-width: 62rem) 45vw, 92vw" />
          {/* Screen readers hear only the photo on show */}
          <img aria-hidden={(i === 1) !== second || undefined} src={`/media/${p.name}.jpg`} alt={p.alt} width={p.width} height={p.height} loading="lazy" decoding="async" style={{ objectPosition: p.focus }} />
        </picture>
      ))}
    </div>
  );
}
