import Link from "next/link";
import { footerGroups, getPage } from "@/lib/site";
import MediaImg from "@/components/MediaImg";
import PanelFilm from "./PanelFilm";

/* The four films download for every desktop visitor as the columns near the screen, so they are
   kept light: re-encoded 19.12.2026 from 10-12 Mbit/s to at most 4.5 (19 MB together to 7 MB), with
   no visible loss. */

/** Photo for each service, from the company's own field footage in /public/media
    (a smaller and a larger file each, and AVIF copies at about a third of the weight, so the
    photos further down do not slow the opening on a phone). Keyed by the service page's slug. */
const PHOTOS: Record<string, { src: string; srcSet: string; avif?: string; focus?: string; film?: string; filmFocus?: string }> = {
  // Two of the crew in harnesses on a rooftop system, one spraying and one brushing (supplied by the
  // client, 07.12.2026, in place of the two spraying)
  "שטיפת-מערכות-סולאריות": {
    src: "/media/crew-brushing-1122.jpg",
    srcSet: "/media/crew-brushing-640.jpg 640w, /media/crew-brushing-1122.jpg 1122w",
    avif: "/media/crew-brushing-640.avif 640w, /media/crew-brushing-900.avif 900w, /media/crew-brushing-1122.avif 1122w",
    focus: "50% 28%",
    // Played while the column is open, on desktop: the same two spraying and brushing (supplied by
    // the client, 07.12.2026). At its full 1080×1350, without sound; cut at 4.4s, before
    // one of them turns to put a hand on the other's shoulder.
    film: "/video/wash-hover-1080.mp4",
    filmFocus: "55% 50%",
  },
  // A sprinkler of the system spraying the panels (supplied by the client, 02.12.2026)
  "מערכת-שטיפה-אוטומטית": {
    src: "/media/auto-sprinkler-1122.jpg",
    srcSet: "/media/auto-sprinkler-640.jpg 640w, /media/auto-sprinkler-1122.jpg 1122w",
    avif: "/media/auto-sprinkler-640.avif 640w, /media/auto-sprinkler-900.avif 900w, /media/auto-sprinkler-1122.avif 1122w",
    focus: "55% 55%",
    // Played while the column is open, on desktop (supplied by the client, 06.12.2026; the
    // original 1080×1350)
    film: "/video/autowash-hover-1080.mp4",
  },
  // Two of the team checking a rooftop system on a tablet (supplied by the client, 02.12.2026)
  "תחזוקה-כוללת1": {
    src: "/media/roof-inspection-1254.jpg",
    srcSet: "/media/roof-inspection-640.jpg 640w, /media/roof-inspection-1254.jpg 1254w",
    avif: "/media/roof-inspection-640.avif 640w, /media/roof-inspection-900.avif 900w, /media/roof-inspection-1254.avif 1254w",
    focus: "55% 45%",
    // Played while the column is open, on desktop (supplied by the client, 06.12.2026; the
    // original 640×368, without its sound track: it plays muted)
    film: "/video/maintenance-hover-640.mp4",
  },
  // A long factory roof covered in panels among fields, from the air (supplied by the client, 07.12.2026)
  "יזמות-משותפת1": {
    src: "/media/dev-roof-fields-1122.jpg",
    srcSet: "/media/dev-roof-fields-640.jpg 640w, /media/dev-roof-fields-1122.jpg 1122w",
    avif: "/media/dev-roof-fields-640.avif 640w, /media/dev-roof-fields-900.avif 900w, /media/dev-roof-fields-1122.avif 1122w",
    focus: "50% 60%",
    // Played while the column is open, on desktop: a drone flying over the same kind of roof
    // (supplied by the client, 07.12.2026). At its full 1916×1080, without sound, re-encoded from
    // 36 Mbit/s (23 MB), now at most 4.5 Mbit/s (2.7 MB) with no visible loss.
    film: "/video/dev-roof-hover-1080.mp4",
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
              {s.photo && (
                <span className="sp-panel-media" aria-hidden="true">
                  <MediaImg
                    src={s.photo.src}
                    srcSet={s.photo.srcSet}
                    avif={s.photo.avif}
                    sizes="(min-width: 62rem) 50vw, 100vw"
                    alt=""
                    width={1920}
                    height={1080}
                    loading="lazy"
                    decoding="async"
                    style={s.photo.focus ? { objectPosition: s.photo.focus } : undefined}
                  />
                  {s.photo.film && <PanelFilm src={s.photo.film} focus={s.photo.filmFocus} />}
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
