"use client";

import { useEffect, useRef, useState } from "react";
import { stillMotion } from "@/lib/a11y";
import { afterOpening } from "@/lib/loader";

/* Full-screen opening film. The poster is plain HTML and paints at once; the video is added
   only after the page has loaded and the opening animation, if there was one, is over
   (lib/loader.ts), and never for visitors who asked for less motion or data. */
export default function HeroVideo() {
  const [src, setSrc] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const reduced = stillMotion();
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced || saveData) return;
    /* Phones get a 4:5 crop of the film at full source height (864x1080), matching the 4:5 hero
       set in globals.css, so the frame is not zoomed in as a 16:9 film would be on a tall screen. */
    const pick = () => setSrc(window.matchMedia("(max-width: 48rem)").matches ? "/video/hero-mobile.mp4" : "/video/hero-1080.mp4");
    /* The film is asked for only once the opening animation has left the screen and the poster
       shows: megabytes of film coming down while the animation plays would hold back what the
       page needs first, and the poster (the page's main content, LCP) with it. */
    const root = document.documentElement;
    let watch: MutationObserver | null = null;
    let timer = 0;
    const cancel = afterOpening(() => {
      if (!root.classList.contains("sp-loading")) return pick();
      watch = new MutationObserver(() => {
        if (root.classList.contains("sp-loading")) return;
        watch?.disconnect();
        timer = window.setTimeout(pick, 600); // the animation's fade is over and the poster is painted
      });
      watch.observe(root, { attributes: true, attributeFilter: ["class"] });
    });
    return () => {
      cancel();
      watch?.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <section className="hero-film" aria-label="צילומי אוויר של מערכות סולאריות">
      {/* The film's first frame, in the film's own size for the screen: phones get the first frame of
          their 4:5 film (864x1080), wider screens that of the 16:9 one (1920x1080). A poster
          smaller than the screen is stretched, and the browser then counts the film, which arrives
          seconds later, as the page's main content (LCP) in its place. AVIF for current browsers,
          JPEG for the rest (this Mac's encoder cannot write WebP). */}
      {/* The poster is asked for from the <head> (React moves these links there), ahead of the scripts:
          Safari gives a picture in the page a low place in the queue, and on a phone the hero stayed
          empty until it came. Browsers without AVIF skip the links by their type. */}
      <link rel="preload" as="image" type="image/avif" href="/video/hero-poster-mobile.avif" media="(max-width: 48rem)" fetchPriority="high" />
      <link rel="preload" as="image" type="image/avif" href="/video/hero-poster-1920.avif" media="(min-width: 48.01rem)" fetchPriority="high" />
      <picture>
        <source media="(max-width: 48rem)" type="image/avif" srcSet="/video/hero-poster-mobile.avif" />
        <source media="(max-width: 48rem)" srcSet="/video/hero-poster-mobile.jpg" />
        <source type="image/avif" srcSet="/video/hero-poster-1920.avif" />
        <img
          src="/video/hero-poster-1920.jpg"
          alt=""
          width={1920}
          height={1080}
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
      {/* Over the film: the logo and the slogan rising in one after the other (globals.css, .hero-film-*). */}
      <div className="hero-film-brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero-film-logo" src="/media/brand/sunpower-logo-light-520.webp" alt="SunPower" width={766} height={246} fetchPriority="high" />
        <p className="hero-film-slogan" lang="en" dir="ltr">
          <span>We keep the sun working</span> <span>for you</span>
        </p>
      </div>
      <a href="#intro" className="hero-film-hint" aria-label="המשך לתוכן">
        <span />
      </a>
    </section>
  );
}
