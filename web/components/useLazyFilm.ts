"use client";

import { useEffect, useRef, useState } from "react";

/** A silent background film that costs nothing until it is needed: `load` turns true once `host`
    comes near the screen (render the <video> only then), the film plays only while `host` is on
    screen, and never for visitors who asked for less motion or data (the still stays alone).
    `playing` turns true on the film's first frame, to fade it in over the still. The film is started
    by hand (muted) whenever it is on screen, also when it arrives while already there, instead of
    trusting the browser's autoplay. */
export function useLazyFilm<T extends HTMLElement = HTMLDivElement>() {
  const host = useRef<T>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [load, setLoad] = useState(false);
  const [playing, setPlaying] = useState(false);
  const onScreen = useRef(false);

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
      onScreen.current = entries[0].isIntersecting;
      const v = video.current;
      if (!v) return;
      if (onScreen.current) start(v);
      else v.pause();
    });
    near.observe(el);
    visible.observe(el);
    return () => {
      near.disconnect();
      visible.disconnect();
    };
  }, []);

  // The film has just been put on the page: start it if its place is already on screen.
  useEffect(() => {
    if (load && onScreen.current && video.current) start(video.current);
  }, [load]);

  return { host, video, load, playing, onPlaying: () => setPlaying(true) };
}

function start(v: HTMLVideoElement) {
  v.muted = true;
  v.play().catch(() => {});
}
