"use client";

import { useLazyFilm } from "@/components/useLazyFilm";

/** A service column's film over its still (ServicePanels): the still shows at once, and the film
    fades in over it once it plays (useLazyFilm: fetched near the screen, playing only on screen,
    never for visitors who asked for less motion or data). Decorative, like the column's photos. */
export default function PanelFilm({ still, srcSet, film, focus }: { still: string; srcSet: string; film: string; focus?: string }) {
  const { host, video, load, playing, onPlaying } = useLazyFilm<HTMLSpanElement>();
  const style = focus ? { objectPosition: focus } : undefined;
  return (
    <span ref={host} className="sp-panel-media" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={still} srcSet={srcSet} sizes="(min-width: 62rem) 50vw, 100vw" alt="" width={1920} height={1080} loading="lazy" decoding="async" style={style} />
      {load && (
        <video
          ref={video}
          src={film}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          tabIndex={-1}
          className={playing ? "is-playing" : undefined}
          onPlaying={onPlaying}
          style={style}
        />
      )}
    </span>
  );
}
