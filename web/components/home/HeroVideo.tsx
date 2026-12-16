"use client";

import { useEffect, useRef, useState } from "react";
import { stillMotion } from "@/lib/a11y";
import { afterLoad } from "@/lib/afterLoad";

/* Full-screen opening film. The poster, the film's first frame, is plain HTML and paints at once. The
   film is added only after the page has loaded, and takes the poster's place only once enough of it
   has arrived to play through without stopping, so on a slow connection the visitor sees a still
   picture and never a film that freezes. Never for visitors who asked for less motion or data. */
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
    return afterLoad(() => setSrc(window.matchMedia("(max-width: 48rem)").matches ? "/video/hero-mobile.mp4" : "/video/hero-1080.mp4"));
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!src || !v) return;
    return playWhenReady(v, () => setPlaying(true));
  }, [src]);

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
      {/* decoding="sync": the page's first paint carries the poster with it. With "async" Safari painted the
          page without it and added it on its next turn, which on a busy iPhone came 1.6 seconds later. */}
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
          decoding="sync"
        />
      </picture>
      {src && (
        <video
          ref={ref}
          src={src}
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          tabIndex={-1}
          className={playing ? "is-playing" : undefined}
        />
      )}
      {/* Over the film: the logo and the slogan rising in one after the other (globals.css, .hero-film-*). */}
      <div className="hero-film-brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="hero-film-logo" src="/media/brand/sunpower-logo-light-520.webp" alt="SunPower" width={766} height={246} fetchPriority="high" decoding="sync" />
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

/** Starts the film from its first frame, and calls `show`, once the rest of it will arrive faster than
    it plays. It is first started unseen and held at once: an iPhone loads no film it was not asked to
    play. If the browser stops loading early (an iPhone may), the film starts with what there is; if it
    refuses to play (an iPhone's low power mode), the poster simply stays. */
function playWhenReady(v: HTMLVideoElement, show: () => void): () => void {
  const asked = performance.now();
  let started = false;
  let off = false;
  let had = 0;
  let grew = asked;
  v.muted = true;

  const enough = () => {
    const length = v.duration;
    if (!length || v.readyState < HTMLMediaElement.HAVE_FUTURE_DATA || !v.buffered.length) return false;
    const now = performance.now();
    const got = v.buffered.end(v.buffered.length - 1);
    if (got > had) {
      had = got;
      grew = now;
    }
    const left = length - got;
    if (left < 0.2 || now - grew > 3000) return true;
    const perSecond = (now - asked) / 1000 / got; // seconds of waiting for each second of film
    return got > 1 && left * perSecond < length * 0.7;
  };
  const check = () => {
    if (started || off || !enough()) return;
    started = true;
    window.clearInterval(timer);
    if (v.currentTime > 0) v.currentTime = 0;
    v.play().then(() => !off && show(), () => {});
  };
  const hold = () => {
    check();
    if (!started) v.pause();
  };
  const timer = window.setInterval(check, 200);
  v.addEventListener("playing", hold);
  v.play().catch(() => {});

  return () => {
    off = true;
    window.clearInterval(timer);
    v.removeEventListener("playing", hold);
  };
}
