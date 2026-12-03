"use client";

import { useEffect, useRef, useState } from "react";

/* Backdrop of the safety section: two of the company's technicians in helmets and harnesses washing
   panels on a roof (the client's film, 03.12.2026). The still, the film's first frame, paints with
   the page. The film (full 1080p: 20 MB on wide screens, 10 MB on phones) is fetched only when the
   section comes near the screen, plays only while it is on screen, and never for visitors who asked
   for less motion or data. The washing page opens on it too (PageHero `film`), where the still is
   the page's main image (`eager`). */
export default function SafetyFilm({ eager = false }: { eager?: boolean }) {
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
          src="/media/safety-crew-1920.jpg"
          srcSet="/media/safety-crew-960.jpg 960w, /media/safety-crew-1920.jpg 1920w"
          sizes="100vw"
          alt="שני טכנאי סאן פאוור בקסדות ורתמות בטיחות שוטפים פאנלים סולאריים על גג"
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
            <source media="(max-width: 47.99rem)" src="/media/safety-crew-mobile.mp4" type="video/mp4" />
            <source src="/media/safety-crew-1080.mp4" type="video/mp4" />
          </video>
        )}
      </div>
    </div>
  );
}
