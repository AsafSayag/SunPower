import LeadForm from "@/components/LeadForm";
import type { FormField } from "@/lib/forms";
import type { Page } from "@/lib/site";
import MediaImg from "@/components/MediaImg";

/* The automatic washing page, laid out as a product page: an opening film of the sprinklers at work,
   what the system is (the text beside the rooftop photo), why (the benefits and the field photos
   together on tiles of different sizes), what comes in the kit, the tagline, then the form (as on
   the contact page). Every word comes from the converted page: each part is
   cut out of its HTML below, and a part that is not found stops the build rather than going missing.
   The one exception is the tagline, which the old site showed as a picture of text; it is set here as
   live text with the same words. */

const pick = (html: string, re: RegExp, what: string) => {
  const m = html.match(re);
  if (!m) throw new Error(`AutoWash: ${what} not found in the converted page`);
  return m;
};

function parse(html: string) {
  const title = pick(html, /<h1>([\s\S]*?)<\/h1>/, "title")[1];
  const top = html.slice(0, pick(html, /<div class="feature-grid">/, "benefits").index);
  const paras = [...top.matchAll(/<p>([\s\S]*?)<\/p>/g)].map((m) => m[1]);
  if (paras.length !== 5) throw new Error(`AutoWash: expected 5 paragraphs before the benefits, found ${paras.length}`);
  const kit = [...pick(top, /<ul>([\s\S]*?)<\/ul>/, "kit list")[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].trim());
  const photoRow = pick(top, /<div class="media-row" data-count="5">([\s\S]*?)<\/div>/, "photos")[1];
  const photos = [...photoRow.matchAll(/<img ([^>]*)>/g)].map((m) => {
    // Attribute values come HTML-escaped; React escapes again, so decode the one entity they carry.
    const attr = (n: string) => (m[1].match(new RegExp(`${n}="([^"]*)"`))?.[1] ?? "").replaceAll("&amp;", "&");
    return { src: attr("src"), alt: attr("alt"), srcSet: attr("srcset") };
  });
  const benefits = [...html.matchAll(/<article class="feature">[\s\S]*?<h2 class="feature-title">([\s\S]*?)<\/h2>(<p>[\s\S]*?<\/p>)<\/article>/g)].map((m) => ({
    title: m[1],
    body: m[2],
  }));
  if (kit.length !== 7 || photos.length !== 5 || benefits.length !== 6) throw new Error("AutoWash: the kit, photos or benefits changed shape");
  return { title, lead: paras[0], how: paras[1], kitTitle: paras[2], formIntro: [paras[3], paras[4]], kit, photos, benefits };
}

/* Line drawings on a 24 x 24 grid, one per kit item and one per benefit, in the order of the text. */
const KIT_ICONS = [
  "M4 5h16l-6 7v6l-4 2v-8z", // filter unit
  "M6 3h12v18H6z M9 7h6 M9 11h2 M13 11h2 M9 15h6", // control cabinet
  "M3 7h9a5 5 0 0 1 5 5v9 M3 11h9a1 1 0 0 1 1 1v9 M3 5v8 M15 21h4", // pipes and fittings
  "M12 2v3 M7 5l10 3-10 3 10 3-10 3 10 3 M12 20v2", // spring clip
  "M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1z M11 18h2 M9.5 9l2 2 3.5-4", // app
  "M5 6h5v14H5z M14 6h5v14h-5z M5 10h5 M14 10h5 M7.5 3v3 M16.5 3v3", // spare filters
  "M12 3l7 3v5c0 4.5-2.9 8.3-7 10-4.1-1.7-7-5.5-7-10V6z M9 12l2 2 4-4", // warranty
];
const BENEFIT_ICONS = [
  "M3 17l6-6 4 4 7-8 M15 7h5v5", // profit
  "M12 4c4.4 0 8 1.3 8 3s-3.6 3-8 3-8-1.3-8-3 3.6-3 8-3z M4 7v5c0 1.7 3.6 3 8 3s8-1.3 8-3V7 M4 12v5c0 1.7 3.6 3 8 3s8-1.3 8-3v-5", // saving
  "M4 16a8 8 0 1 1 16 0 M12 16l4-5 M8 20h8", // getting the most from the investment
  "M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-5h4v5", // the roof
  "M5 16a7 7 0 0 1 14 0 M3 16h18v3H3z M12 9V6 M9.5 9.6V13 M14.5 9.6V13", // safety
  "M12 3v8 M7 6.3a8 8 0 1 0 10 0", // simple to run
];

const ROOFTOP = {
  src: "/media/auto-rooftop-1122.webp",
  srcSet: "/media/auto-rooftop-600.jpg 600w, /media/auto-rooftop-1122.webp 1122w",
  alt: "ממטרות מערכת השטיפה האוטומטית מתיזות מים על פאנלים סולאריים בגג בניין",
};

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** The opening film: the system's sprinklers washing the panels, in an endless silent loop (the
    client's own footage, cut out of a presentation recording, 02.12.2026), in the same short banner
    as the other service pages. Both cuts are taken around a sprinkler spraying the panels: a wide
    strip for the banner's shape, and a closer one at the phone hero's shape. The poster shows at
    once, and stays alone for visitors who asked for less motion. */
function WashFilm() {
  return (
    <div className="page-hero-media wash-film" data-parallax="hero">
      <picture>
        {/* AVIF first: about a quarter of the JPEG's weight; the JPEGs stay for browsers without it */}
        <source media="(max-width: 47.99rem)" type="image/avif" srcSet="/video/autowash-poster-mobile.avif" />
        <source media="(max-width: 47.99rem)" srcSet="/video/autowash-poster-mobile.jpg" />
        <source type="image/avif" srcSet="/video/autowash-poster-1800.avif" />
        <img src="/video/autowash-poster-1800.jpg" alt="ממטרות מערכת השטיפה האוטומטית מתיזות מים על פאנלים סולאריים" width={1800} height={440} fetchPriority="high" decoding="async" />
      </picture>
      <video muted loop playsInline autoPlay preload="auto" aria-hidden="true" tabIndex={-1}>
        <source media="(max-width: 47.99rem)" src="/video/autowash-mobile.mp4" type="video/mp4" />
        <source src="/video/autowash-1800.mp4" type="video/mp4" />
      </video>
    </div>
  );
}

export default function AutoWash({ page, forms, related, formId }: { page: Page; forms: FormField[][]; related: React.ReactNode; formId: string }) {
  const t = parse(page.html);
  // Four photos: the client's photo of the system's sprinklers on a rooftop (03.12.2026) beside the
  // explanation, and three of the page's five among the benefits (its first, 2-2, gave way to the
  // rooftop photo; its fifth, 7-2, is nearly the same shot as 2-2).
  const [p1, p2, p3] = [t.photos[1], t.photos[3], t.photos[2]];
  const photo = (p: { src: string; srcSet?: string; alt: string }, area: string) => (
    <figure key={p.src} className="wash-tile wash-tile--photo reveal" style={{ "--area": area } as React.CSSProperties}>
      <MediaImg src={p.src} srcSet={p.srcSet || undefined} sizes="(max-width: 47.99rem) 100vw, (max-width: 61.99rem) 50vw, 33vw" alt={p.alt} width={600} height={800} loading="lazy" decoding="async" />
    </figure>
  );
  const benefit = (i: number) => {
    const b = t.benefits[i];
    return (
      <article key={b.title} className={`wash-tile wash-benefit reveal${i === 0 ? " wash-benefit--lead" : ""}`} style={{ "--area": `b${i}` } as React.CSSProperties}>
        <Icon d={BENEFIT_ICONS[i]} />
        <h2 className="h3" dangerouslySetInnerHTML={{ __html: b.title }} />
        <div dangerouslySetInnerHTML={{ __html: b.body }} />
      </article>
    );
  };

  return (
    <main id="main" className="wash-page">
      <header className="page-hero page-hero--photo page-hero--banner page-hero--arc wash-hero">
        <WashFilm />
        <div className="container-x">
          <div className="page-hero-main">
            <h1 className="h1 reveal-immediate" dangerouslySetInnerHTML={{ __html: t.title }} />
            <div className="page-hero-lead reveal-immediate">
              <p dangerouslySetInnerHTML={{ __html: t.lead }} />
            </div>
          </div>
        </div>
      </header>

      {/* What it is: the explanation beside the client's photo of the sprinklers on a rooftop, on the
          white card that rises over the hero's arc (.hero-lift, .hero-card) */}
      <section className="page-section wash-intro hero-lift">
        <div className="container-x">
          <div className="hero-card">
            <p className="wash-how-text reveal" dangerouslySetInnerHTML={{ __html: t.how }} />
            <figure className="wash-intro-photo reveal">
              <MediaImg src={ROOFTOP.src} srcSet={ROOFTOP.srcSet} sizes="(max-width: 61.99rem) 100vw, 50vw" alt={ROOFTOP.alt} width={1122} height={1402} loading="lazy" decoding="async" />
            </figure>
          </div>
        </div>
      </section>

      {/* Why: the six benefits and three field photos on one grid of tiles. The first benefit, the
          money it saves, takes the large tile; globals.css places the rest (grid areas b0-b5, p1-p3). */}
      <section className="page-section">
        <div className="container-x">
          <div className="wash-bento">
            {benefit(0)}
            {photo(p1, "p1")}
            {benefit(1)}
            {benefit(2)}
            {photo(p2, "p2")}
            {benefit(3)}
            {benefit(4)}
            {benefit(5)}
            {photo(p3, "p3")}
          </div>
        </div>
      </section>

      {/* What comes in the kit: its title on one side, the seven parts as a list on the other, on one light tile */}
      <section className="page-section">
        <div className="container-x">
          <div className="wash-kit-tile reveal">
            <p className="wash-kit-title" dangerouslySetInnerHTML={{ __html: t.kitTitle }} />
            <ul className="wash-kit">
              {t.kit.map((item, i) => (
                <li key={item}>
                  <Icon d={KIT_ICONS[i]} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="page-section wash-close">
        <div className="container-x">
          <p className="wash-tagline reveal">
            מינימום לכלוך, <strong>מקסימום תפוקה!</strong>
            <span>מערכת שטיפה אוטומטית למערכות סולאריות</span>
          </p>
        </div>
      </section>

      {/* The form as on the contact page: a field photo band with the invitation on it, and the
          form card starting on the photo and running below it. */}
      <section className="contact-stage wash-contact">
        <div className="contact-photo">
          <MediaImg src="/media/roof-wide-1920.webp" srcSet="/media/roof-wide-960.webp 960w, /media/roof-wide-1920.webp 1920w" sizes="100vw" alt="" style={{ objectPosition: "12% 45%" }} width={1920} height={1080} loading="lazy" decoding="async" />
        </div>
        <div className="contact-intro">
          <p className="wash-contact-title reveal" dangerouslySetInnerHTML={{ __html: t.formIntro[0] }} />
        </div>
        <div className="contact-talk">
          <p className="wash-contact-sub reveal" dangerouslySetInnerHTML={{ __html: t.formIntro[1] }} />
        </div>
        <div className="contact-card" id={formId}>
          <LeadForm fields={forms[0]} page={page.slug} />
        </div>
      </section>

      {related}
    </main>
  );
}
