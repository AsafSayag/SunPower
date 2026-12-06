"use client";

import { useEffect, useRef, useState } from "react";
import { A11Y_CHANGED, stillMotion } from "@/lib/a11y";

/** The desktop columns' view: where a mouse can hover them (and they sit side by side). */
const HOVER_DESKTOP = "(min-width: 62rem) and (hover: hover) and (pointer: fine)";

/** A silent film over a service column's photo, played while that column is open (under the
    pointer or keyboard focus) and stopped back at its start when it closes. Only on desktop with a
    mouse, and never for visitors who asked for less motion or data: anywhere else the film is not
    even downloaded, and the photo stays alone. On desktop it downloads as the column nears the screen.
    The film always fills the whole column; `focus` picks the part of it the tall column keeps. */
export default function PanelFilm({ src, focus }: { src: string; focus?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const v = video.current;
    const panel = v?.closest(".sp-panel");
    if (!v || !panel) return;
    const desktop = window.matchMedia(HOVER_DESKTOP);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    // The system setting or the accessibility menu's "stop animations" (stillMotion covers both).
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const allowed = () => desktop.matches && !stillMotion() && !saveData;

    // Downloaded only once the column comes near the screen, so the home page's first load stays light.
    let near = false;
    const sync = () => setOn(near && allowed());
    const approach = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          near = true;
          sync();
          approach.disconnect();
        }
      },
      { rootMargin: "600px 0px" },
    );
    approach.observe(panel);
    desktop.addEventListener("change", sync);
    reduced.addEventListener("change", sync);
    window.addEventListener(A11Y_CHANGED, sync);

    const open = () => {
      if (!allowed()) return;
      v.muted = true;
      v.play().catch(() => {});
    };
    const close = () => {
      v.pause();
      v.currentTime = 0;
      setPlaying(false);
    };
    const blur = (e: Event) => {
      if (!panel.contains((e as FocusEvent).relatedTarget as Node | null)) close();
    };
    panel.addEventListener("pointerenter", open);
    panel.addEventListener("pointerleave", close);
    panel.addEventListener("focusin", open);
    panel.addEventListener("focusout", blur);
    return () => {
      approach.disconnect();
      desktop.removeEventListener("change", sync);
      reduced.removeEventListener("change", sync);
      window.removeEventListener(A11Y_CHANGED, sync);
      panel.removeEventListener("pointerenter", open);
      panel.removeEventListener("pointerleave", close);
      panel.removeEventListener("focusin", open);
      panel.removeEventListener("focusout", blur);
    };
  }, []);

  return (
    <video
      ref={video}
      className="sp-panel-film"
      style={focus ? { objectPosition: focus } : undefined}
      src={on ? src : undefined}
      data-playing={playing || undefined}
      onPlaying={() => setPlaying(true)}
      muted
      loop
      playsInline
      preload={on ? "auto" : "none"}
      disablePictureInPicture
      aria-hidden="true"
      tabIndex={-1}
    />
  );
}
