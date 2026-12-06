"use client";

import { useEffect, useRef } from "react";
import { stillMotion } from "@/lib/a11y";

export type Founder = { name: string; role: string; bio: string[]; photo: string; alt: string };

/** The founders on the company page, one framed card each: the photo, and under it the name and a
    role, and a few paragraphs about them. As a card comes up into view it rises and tips forward from lying back
    to standing flat, with a thin frame set behind it in depth; under a mouse it then leans toward
    the pointer, with a soft light where the pointer is. The scroll writes --p (0 to 1) and the
    pointer --rx/--ry/--mx/--my on each card; globals.css (.founder) does the drawing. */
export default function Founders({ people }: { people: Founder[] }) {
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const cards = [...(list.current?.querySelectorAll<HTMLElement>(".founder") ?? [])];
    if (!cards.length || stillMotion()) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const vh = innerHeight;
      cards.forEach((card, i) => {
        // 0 while the card's top is at the bottom of the screen, 1 once it is 45% up; the second
        // card a little behind the first, so they settle one after the other.
        const top = card.getBoundingClientRect().top + i * 40;
        const p = Math.min(1, Math.max(0, (vh - top) / (vh * 0.45)));
        card.style.setProperty("--p", p.toFixed(3));
      });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);

    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const off: (() => void)[] = [];
    if (fine) {
      cards.forEach((card) => {
        const move = (e: PointerEvent) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          card.style.setProperty("--ry", `${((x - 0.5) * 8).toFixed(2)}deg`);
          card.style.setProperty("--rx", `${((0.5 - y) * 6).toFixed(2)}deg`);
          card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
          card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
        };
        const leave = () => {
          card.style.setProperty("--ry", "0deg");
          card.style.setProperty("--rx", "0deg");
        };
        card.addEventListener("pointermove", move);
        card.addEventListener("pointerleave", leave);
        off.push(() => {
          card.removeEventListener("pointermove", move);
          card.removeEventListener("pointerleave", leave);
        });
      });
    }

    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      off.forEach((f) => f());
    };
  }, []);

  return (
    <ul className="founders" ref={list}>
      {people.map((f) => (
        <li key={f.name} className="founder-stage">
          <article className="founder">
            <span className="founder-frame" aria-hidden="true" />
            <div className="founder-body">
              <div className="founder-photo">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/media/${f.photo}-1120.webp`}
                  srcSet={`/media/${f.photo}-560.webp 560w, /media/${f.photo}-1120.webp 1120w`}
                  sizes="(min-width: 48rem) 28rem, 90vw"
                  alt={f.alt}
                  width={1122}
                  height={1402}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="founder-card">
                <h3 className="founder-name">{f.name}</h3>
                <p className="founder-role">{f.role}</p>
                {f.bio.map((line) => (
                  <p key={line} className="founder-bio">
                    {line}
                  </p>
                ))}
              </div>
              <span className="founder-glare" aria-hidden="true" />
            </div>
          </article>
        </li>
      ))}
    </ul>
  );
}
