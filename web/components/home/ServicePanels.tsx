import Link from "next/link";
import { footerGroups, getPage } from "@/lib/site";
import PanelFilm from "@/components/home/PanelFilm";

/** Photo for each service, from the company's own field footage in /public/media
    (a smaller and a larger file each), and for one a film over it. Keyed by the service page's slug. */
const PHOTOS: Record<string, { src: string; srcSet: string; focus?: string; film?: string }> = {
  // The washing page's opening film: the team washing a roof, from the air (1280x720, the largest
  // copy there is), over its own first frame as the still
  "שטיפת-מערכות-סולאריות": {
    src: "/media/roof-team-1920.webp",
    srcSet: "/media/roof-team-960.webp 960w, /media/roof-team-1920.webp 1920w",
    focus: "50% 40%",
    film: "/media/safety-team-720.mp4",
  },
  // The automatic washing page's opening film: a sprinkler of the system spraying the panels. Its
  // closer cut (770x616, the phone hero's), the tallest of the two, over its own poster as the still
  "מערכת-שטיפה-אוטומטית": {
    src: "/video/autowash-poster-mobile.jpg",
    srcSet: "/video/autowash-poster-mobile.jpg 770w",
    focus: "68% 55%",
    film: "/video/autowash-mobile.mp4",
  },
  // Two of the team checking a rooftop system on a tablet (supplied by the client, 02.12.2026)
  "תחזוקה-כוללת1": {
    src: "/media/roof-inspection-1254.jpg",
    srcSet: "/media/roof-inspection-640.jpg 640w, /media/roof-inspection-1254.jpg 1254w",
    focus: "55% 45%",
  },
  // A floating system on a reservoir, from the air (the client's film, 03.12.2026; full 1080p,
  // without its opening black frames, so the loop does not blink), over its first frame as the still
  "יזמות-משותפת1": {
    src: "/media/reservoir-film-1920.jpg",
    srcSet: "/media/reservoir-film-960.jpg 960w, /media/reservoir-film-1920.jpg 1920w",
    focus: "50% 45%",
    film: "/media/reservoir-film-1080.mp4",
  },
};

/** The four services as tall photo columns side by side. The one under the pointer (or keyboard
    focus) widens and darkens, and the page's own summary opens under its name. On phones and
    tablets the columns stack as wide rows. Names and summaries come from the converted site. */
export default function ServicePanels() {
  const group = footerGroups.find((g) => g.title === "השירותים שלנו");
  if (!group) return null;
  const items = group.links.map((l) => {
    const slug = decodeURIComponent(l.href).replace(/^\/|\/$/g, "");
    return { href: l.href, name: l.text, text: getPage(slug)?.description ?? "", photo: PHOTOS[slug] };
  });

  return (
    <section className="service-panels" aria-labelledby="service-panels-title">
      <div className="container-x">
        <div className="section-head section-head--center reveal">
          <h2 id="service-panels-title" className="h2 heading-accent heading-accent--center">
            {group.title}
          </h2>
        </div>
      </div>
      <ul className="sp-panels">
        {items.map((s) => (
          <li key={s.href} className="sp-panel reveal">
            <Link href={s.href}>
              {s.photo?.film ? (
                <PanelFilm still={s.photo.src} srcSet={s.photo.srcSet} film={s.photo.film} focus={s.photo.focus} />
              ) : s.photo && (
                <span className="sp-panel-media" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={s.photo.src}
                    srcSet={s.photo.srcSet}
                    sizes="(min-width: 62rem) 50vw, 100vw"
                    alt=""
                    width={1920}
                    height={1080}
                    loading="lazy"
                    decoding="async"
                    style={s.photo.focus ? { objectPosition: s.photo.focus } : undefined}
                  />
                </span>
              )}
              <span className="sp-panel-text">
                <span className="sp-panel-name">{s.name}</span>
                {s.text && <span className="sp-panel-summary">{s.text}</span>}
              </span>
              <svg className="sp-panel-arrow" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
