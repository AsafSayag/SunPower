import Link from "next/link";
import AboutPhotos from "@/components/home/AboutPhotos";

/** The about section: the text on the right, and beside it the founders' photo, which changes from
    the formal shot to the smiling one as the visitor scrolls. The text is the converted text of the
    old site, unchanged. */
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
      <AboutPhotos />
    </div>
  );
}
