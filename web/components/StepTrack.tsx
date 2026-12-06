"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Steps under dots that light one after the other: the home page's "why choose us" and the
    maintenance page's models. The children are an `ol.why-steps` of `li.why-step`, each with a
    `.why-dot` and its own `--i` (its place in the order); no step numbers, the order shows in the dots.
    - Wide screens ("time"): each time the steps come into view the dots light from right to left, one
      beat apart; when they leave the screen they reset, so the next visit plays it again.
    - Phones ("scroll"): each dot glows once a reading line two thirds down the screen reaches it.
    Without script, and for visitors who asked for less motion, the steps are simply lit.
    With `line` (the home page's "why choose us") one line joins the dots: across from the first dot
    to the last on wide screens, filling as the dots light; down the side on phones, filled to the
    reading line as it scrolls. */
export default function StepTrack({ className, line, children }: { className?: string; line?: boolean; children: ReactNode }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = track.current!;
    const bar = el.querySelector<HTMLElement>(":scope > .why-line");
    const steps = [...el.querySelectorAll<HTMLElement>(".why-step")];
    const dots = steps.map((s) => s.querySelector<HTMLElement>(".why-dot")!);
    const wide = window.matchMedia("(min-width: 62rem)");

    const timed = () => {
      el.dataset.mode = "time";
      el.dataset.state = "wait";
      const io = new IntersectionObserver(([e]) => (el.dataset.state = e.isIntersecting ? "go" : "wait"), { rootMargin: "0px 0px -20% 0px" });
      io.observe(el);
      return () => io.disconnect();
    };

    const scrolled = () => {
      el.dataset.mode = "scroll";
      let frame = 0;
      const mid = (d: HTMLElement) => {
        const r = d.getBoundingClientRect();
        return r.top + r.height / 2;
      };
      const update = () => {
        frame = 0;
        const read = window.innerHeight * 0.66;
        if (bar) {
          const first = mid(dots[0]);
          const last = mid(dots[dots.length - 1]);
          bar.style.top = `${first - el.getBoundingClientRect().top}px`;
          bar.style.height = `${last - first}px`;
          el.style.setProperty("--p", Math.min(1, Math.max(0, (read - first) / (last - first))).toFixed(3));
        }
        dots.forEach((d, i) => steps[i].toggleAttribute("data-on", mid(d) <= read));
      };
      const queue = () => {
        if (!frame) frame = requestAnimationFrame(update);
      };
      update();
      window.addEventListener("scroll", queue, { passive: true });
      window.addEventListener("resize", queue);
      return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("scroll", queue);
        window.removeEventListener("resize", queue);
        if (bar) bar.style.top = bar.style.height = "";
        el.style.removeProperty("--p");
        steps.forEach((s) => s.removeAttribute("data-on"));
      };
    };

    let stop = () => {};
    const apply = () => {
      stop();
      delete el.dataset.mode;
      delete el.dataset.state;
      stop = wide.matches ? timed() : scrolled();
    };
    apply();
    wide.addEventListener("change", apply);
    return () => {
      wide.removeEventListener("change", apply);
      stop();
    };
  }, []);

  return (
    <div className={className ? `why-track ${className}` : "why-track"} ref={track}>
      {line && (
        <div className="why-line" aria-hidden="true">
          <span />
        </div>
      )}
      {children}
    </div>
  );
}
