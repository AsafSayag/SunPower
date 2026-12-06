import HeroField from "@/components/HeroField";
import SafetyFilm from "@/components/home/SafetyFilm";

/** A field photo behind the hero. `name` is a file pair in /public/media: <name>-960.webp and <name>-1920.webp,
    or, with `jpg`, <name>-960.jpg and <name>-<jpg>.jpg (a photo supplied as JPEG, kept at its own width).
    `shade: "black"` lays a black gradient over it instead of the navy one, for bright photos. */
export type HeroImage = { name: string; alt: string; focus?: string; shade?: "black"; jpg?: number };

type Props = {
  title?: string;
  titleHtml?: string;
  lead?: React.ReactNode;
  meta?: React.ReactNode;
  /** The page's opening H2, shown under the title (service pages). */
  statementHtml?: string;
  actions?: React.ReactNode;
  aside?: React.ReactNode;
  image?: HeroImage;
  /** Open on the film of the team at work on a roof, from the air (SafetyFilm `aerial`), instead of a photo */
  film?: boolean;
  /** A short banner hero (about, knowledge centre and service pages): about a fifth of the screen's
      width tall over the title, instead of most of the screen */
  banner?: boolean;
  /** End on a gentle arc instead of a straight line, with room under the text for a card that rises
      over the arc (the section after the hero, given the class `hero-lift`) */
  arc?: boolean;
};

/** Opening band of every inner page: the page's single H1 and an optional lead.
    With `image` the band opens on a photo from the field; without it, on the drawn field of panels. */
export default function PageHero({ title, titleHtml, lead, meta, statementHtml, actions, aside, image, film, banner, arc }: Props) {
  const cls = ["page-hero", aside && "page-hero--split", (image || film) && "page-hero--photo", image?.shade === "black" && "page-hero--black", banner && "page-hero--banner", arc && "page-hero--arc"].filter(Boolean).join(" ");
  return (
    <header className={cls}>
      {film ? (
        <SafetyFilm cut="aerial" eager />
      ) : image ? (
        <div className="page-hero-media" data-parallax="hero">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.jpg ? `/media/${image.name}-${image.jpg}.jpg` : `/media/${image.name}-1920.webp`}
            srcSet={image.jpg ? `/media/${image.name}-960.jpg 960w, /media/${image.name}-${image.jpg}.jpg ${image.jpg}w` : `/media/${image.name}-960.webp 960w, /media/${image.name}-1920.webp 1920w`}
            sizes="100vw"
            alt={image.alt}
            width={image.jpg ?? 1920}
            height={image.jpg ? Math.round((image.jpg * 9) / 16) : 1080}
            fetchPriority="high"
            decoding="async"
            style={image.focus ? { objectPosition: image.focus } : undefined}
          />
        </div>
      ) : (
        <HeroField />
      )}
      <div className="container-x">
        <div className="page-hero-main">
        {titleHtml ? (
          <h1 className="h1 reveal-immediate" dangerouslySetInnerHTML={{ __html: titleHtml }} />
        ) : (
          <h1 className="h1 reveal-immediate">{title}</h1>
        )}
        {meta && <p className="page-hero-meta reveal-immediate">{meta}</p>}
        {lead && <div className="page-hero-lead reveal-immediate">{lead}</div>}
        {statementHtml && <h2 className="page-hero-statement reveal-immediate" dangerouslySetInnerHTML={{ __html: statementHtml }} />}
        {actions && <div className="page-hero-actions reveal-immediate">{actions}</div>}
        </div>
        {aside && <div className="page-hero-aside reveal-immediate">{aside}</div>}
      </div>
    </header>
  );
}
