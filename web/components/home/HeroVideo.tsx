"use client";

import { useEffect, useRef, useState } from "react";

/* Full-screen opening film. The poster is plain HTML and paints at once; the video is added
   only after the page is interactive, and never for visitors who asked for less motion or data. */
export default function HeroVideo() {
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced || saveData) return;
    /* Phones get a 4:5 crop of the film at full source height (864x1080), matching the 4:5 hero
       set in globals.css, so the frame is not zoomed in as a 16:9 film would be on a tall screen. */
    const pick = () => setSrc(window.matchMedia("(max-width: 48rem)").matches ? "/video/hero-mobile.mp4" : "/video/hero-1080.mp4");
    if (document.readyState === "complete") pick();
    else window.addEventListener("load", pick, { once: true });
    return () => window.removeEventListener("load", pick);
  }, []);

  return (
    <section className="hero-film" aria-label="צילומי אוויר של מערכות סולאריות">
      {/* AVIF for current browsers, JPEG for the rest (this Mac's encoder cannot write WebP). */}
      <picture>
        <source
          type="image/avif"
          srcSet="/video/hero-poster-800.avif 800w, /video/hero-poster-1600.avif 1600w"
          sizes="100vw"
        />
        <img
          src="/video/hero-poster-1600.jpg"
          srcSet="/video/hero-poster-800.jpg 800w, /video/hero-poster-1600.jpg 1600w"
          sizes="100vw"
          alt=""
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="async"
        />
      </picture>
      {src && (
        <video
          ref={ref}
          src={src}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          className={playing ? "is-playing" : undefined}
          onPlaying={() => setPlaying(true)}
        />
      )}
      {/* Over the film: a navy curtain that draws aside as the page opens, then the logo and the
          slogan rising in one after the other (globals.css, .hero-film-*). */}
      <span className="hero-film-curtain" aria-hidden="true" />
      <div className="hero-film-brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero-film-logo" src="/media/brand/sunpower-logo-light.png" alt="SunPower" width={766} height={246} fetchPriority="high" />
        <p className="hero-film-slogan" lang="en" dir="ltr">
          <span>Sit Back.</span> <span>We&rsquo;ve Got It.</span>
        </p>
      </div>
      <a href="#intro" className="hero-film-hint" aria-label="המשך לתוכן">
        <span />
      </a>
    </section>
  );
}
