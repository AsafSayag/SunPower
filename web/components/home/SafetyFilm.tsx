"use client";

import { useLazyFilm } from "@/components/useLazyFilm";

/* A film of the team at work, as a backdrop, in one of two cuts:
   - "crew" (the home page's safety section): two of the company's technicians in helmets and
     harnesses washing panels on a roof (the client's film, 03.12.2026, its closing drone shot cut
     short), then a technician meeting the client in his warehouse (from "בדיקת מבנה
     פנימי", 0:02-0:07). 15.5 seconds in full 1080p: 19 MB on wide screens, 10 MB on phones.
   - "aerial" (the washing page's opening, PageHero `film`): the team washing a roof, filmed from the
     air (1.8 MB, one file for every screen).
   The still paints with the page; the film comes in over it as useLazyFilm allows. On the washing
   page the still is the page's main image (`eager`). */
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
  const { host, video, load, playing, onPlaying } = useLazyFilm();

  return (
    <div ref={host} className="safety-media">
      <div className="safety-media-inner" data-parallax="36">
        {/* The still: AVIF copies first (a third to a half lighter), the original for browsers without it */}
        <picture>
        <source type="image/avif" srcSet={`/media/${f.still}-960.avif 960w, /media/${f.still}-1920.avif 1920w`} sizes="100vw" />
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
        </picture>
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
            onPlaying={onPlaying}
          >
            {f.phone && <source media="(max-width: 47.99rem)" src={f.phone} type="video/mp4" />}
            <source src={f.wide} type="video/mp4" />
          </video>
        )}
      </div>
    </div>
  );
}
