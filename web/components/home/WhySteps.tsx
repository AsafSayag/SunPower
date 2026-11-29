"use client";

import { useEffect, useRef } from "react";

type Item = { title: string; text: string };

/** "Why choose us": the four reasons as numbered steps on one green line.
    - Wide screens ("time"): the line runs across the full width. Each time the section comes into
      view the line fills from right to left and each step lights as the line passes its dot; when
      the section leaves the screen it resets, so the next visit plays it again.
    - Phones ("scroll"): the line runs down the side and follows the scroll. It fills up to a reading
      line two thirds down the screen, and each dot glows once the reading line reaches it.
    Without script, and for visitors who asked for less motion, the steps are simply lit.
    The title and the reasons are the converted text of the old site, unchanged. */
export default function WhySteps({ title, items }: { title: string; items: Item[] }) {
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = track.current!;
    const line = el.querySelector<HTMLElement>(".why-line")!;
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
        const first = mid(dots[0]);
        const last = mid(dots[dots.length - 1]);
        line.style.top = `${first - el.getBoundingClientRect().top}px`;
        line.style.height = `${last - first}px`;
        const read = window.innerHeight * 0.66;
        el.style.setProperty("--p", Math.min(1, Math.max(0, (read - first) / (last - first))).toFixed(3));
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
        line.style.top = line.style.height = "";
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
    <section className="section why-section">
      <div className="container-x">
        <div className="section-head reveal">
          <h2 className="h2 heading-accent">{title}</h2>
        </div>
        <div className="why-track" ref={track}>
          <div className="why-line" aria-hidden="true">
            <span />
          </div>
          <ol className="why-steps">
            {items.map((item, i) => (
              <li key={item.title} className="why-step" style={{ "--i": i } as React.CSSProperties}>
                <span className="why-dot" aria-hidden="true" />
                <span className="why-num" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="h3">{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
