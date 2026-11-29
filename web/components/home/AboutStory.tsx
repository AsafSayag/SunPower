import Link from "next/link";

/* Four photos, each a different kind of view: the team at work on a roof, a floating field to the
   horizon (an image the client supplied, toned down to a natural camera look), a long commercial roof
   from above, and the panels up close.
   Two rows, a wide and a narrow photo in each, the order swapped in the second row. */
const SHOTS = [
  { sizes: "(max-width: 62rem) 60vw, 28vw", src: "/media/roof-wide-960.webp", srcSet: "/media/roof-wide-960.webp 960w, /media/roof-wide-1920.webp 1920w", alt: "צוות סאן פאוור בעבודה על גג סולארי רחב, צילום אווירי", focus: "12% 45%" },
  { sizes: "(max-width: 62rem) 40vw, 19vw", src: "/media/reservoir-float-960.jpg", srcSet: "", alt: "מערכת סולארית צפה על מאגר מים בין שדות, צילום אווירי", focus: "38% 60%" },
  { sizes: "(max-width: 62rem) 40vw, 19vw", src: "/media/roof-long-960.jpg", srcSet: "/media/roof-long-960.jpg 960w, /media/roof-long-1440.jpg 1440w", alt: "גג תעשייתי ארוך מכוסה פאנלים סולאריים בין שדות, צילום אווירי", focus: "50% 45%" },
  { sizes: "(max-width: 62rem) 60vw, 28vw", src: "/media/panels-close-960.webp", srcSet: "/media/panels-close-960.webp 960w, /media/panels-close-1920.webp 1920w", alt: "שורות של פאנלים סולאריים, צילום אווירי מקרוב", focus: "50% 50%" },
];

/** The about section: the text on the right, and beside it a grid of four photos whose top and bottom
    edges line up with the start and end of the text. The text is the converted text of the old site, unchanged. */
export default function AboutStory({ title, paragraphs, cta }: { title: string; paragraphs: string[]; cta: { href: string; text: string } }) {
  return (
    <div className="container-x about-grid">
      <div className="about-text reveal">
        <div className="section-head">
          <h2 className="h2 heading-accent">{title}</h2>
        </div>
        {paragraphs.map((p, i) => (
          <p key={i} dangerouslySetInnerHTML={{ __html: p }} />
        ))}
        <Link href={cta.href} className="link-arrow">
          {cta.text}
        </Link>
      </div>
      <div className="about-collage">
        {SHOTS.map((s) => (
          <div key={s.src} className="about-shot reveal">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={s.src} srcSet={s.srcSet || undefined} sizes={s.srcSet ? s.sizes : undefined} alt={s.alt} width={1920} height={1080} loading="lazy" decoding="async" style={{ objectPosition: s.focus }} />
          </div>
        ))}
      </div>
    </div>
  );
}
