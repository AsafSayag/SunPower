"use client";

import { useEffect, useRef, useState } from "react";

/* A film of the team at work, as a backdrop, in one of two cuts:
   - "crew" (the home page's safety section): two of the company's technicians in helmets and
     harnesses washing panels on a roof (the client's film, 03.12.2026), full 1080p: 20 MB on wide
     screens, 10 MB on phones.
   - "aerial" (the washing page's opening, PageHero `film`): the team washing a roof, filmed from the
     air (1.8 MB, one file for every screen).
   The still paints with the page. The film is fetched only when it comes near the screen, plays
   only while it is on screen, and never for visitors who asked for less motion or data. On the
   washing page the still is the page's main image (`eager`). */
const FILMS = {
  crew: {
    still: "safety-crew",
    stillExt: "jpg",
    alt: "שני טכנאי סאן פאוור בקסדות ורתמות בטיחות שוטפים פאנלים סולאריים על גג",
    phone: "/media/safety-crew-mobile.mp4",
    wide: "/media/safety-crew-1080.mp4",
  },
  aerial: {
    still: "roof-team",
    stillExt: "webp",
    alt: "צוות סאן פאוור בקסדות ורתמות שוטף פאנלים על גג, צילום אווירי",
    phone: null,
    wide: "/media/safety-team-720.mp4",
  },
};

export default function SafetyFilm({ cut = "crew", eager = false }: { cut?: keyof typeof FILMS; eager?: boolean }) {
  const f = FILMS[cut];
  const host = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced || saveData) return;
    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setLoad(true);
          near.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    const visible = new IntersectionObserver((entries) => {
      const v = video.current;
      if (!v) return;
      if (entries[0].isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    near.observe(el);
    visible.observe(el);
    return () => {
      near.disconnect();
      visible.disconnect();
    };
  }, []);

  return (
    <div ref={host} className="safety-media">
      <div className="safety-media-inner" data-parallax="36">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`/media/${f.still}-1920.${f.stillExt}`}
          srcSet={`/media/${f.still}-960.${f.stillExt} 960w, /media/${f.still}-1920.${f.stillExt} 1920w`}
          sizes="100vw"
          alt={f.alt}
          width={1920}
          height={1080}
          decoding="async"
          {...(eager ? { fetchPriority: "high" as const } : { loading: "lazy" as const })}
        />
        {load && (
          <video
            ref={video}
            muted
            loop
            playsInline
            autoPlay
            preload="auto"
            aria-hidden="true"
            tabIndex={-1}
            className={playing ? "is-playing" : undefined}
            onPlaying={() => setPlaying(true)}
          >
            {f.phone && <source media="(max-width: 47.99rem)" src={f.phone} type="video/mp4" />}
            <source src={f.wide} type="video/mp4" />
          </video>
        )}
      </div>
    </div>
  );
}
