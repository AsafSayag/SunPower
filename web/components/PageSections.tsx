import Link from "next/link";
import { Fragment } from "react";
import AutoWash from "@/components/AutoWash";
import FormJump from "@/components/FormJump";
import ServiceBento, { type ServiceItem } from "@/components/ServiceBento";
import Founders, { type Founder } from "@/components/Founders";
import Gallery, { type GalleryItem } from "@/components/Gallery";
import LeadForm from "@/components/LeadForm";
import PageHero, { type HeroImage } from "@/components/PageHero";
import StatsBand, { type Stat } from "@/components/StatsBand";
import StepTrack from "@/components/StepTrack";
import RoofCalculator from "@/components/RoofCalculator";
import WashCalculator from "@/components/WashCalculator";
import { articles } from "@/content/knowledge";
import type { FormField } from "@/lib/forms";
import { articlePath, KNOWLEDGE } from "@/lib/knowledge";
import { footerGroups, headerContact, home, type Page } from "@/lib/site";

const MARKER = /(<div data-(?:calc|form|gallery)="[^"]*"><\/div>)/;
const FORM = /<div data-form="(\d+)"><\/div>/;
// Up to three short blocks right before a form are its introduction.
const FORM_INTRO = /((?:<(p|h3)>(?:(?!<\/\2>)[\s\S])*<\/\2>\s*){1,3})$/;

// Pages whose grid of service cards is shown as light tiles with photos (ServiceBento).
// The cards carry only small icons, so each service is shown with a photo from the company's own
// field footage in /public/media, chosen by the card's title.
const SERVICE_PHOTOS: Record<string, Record<string, ServiceItem["photo"]>> = {
  "תחזוקה-כוללת1": {
    "ניטור וקבלת החלטות": media("roof-long", "jpg", 960, 1440),
    "תחזוקה מונעת": media("roof-team", "webp", 960, 1920),
    "מערך ניהולי ללקוח": media("roof-wide", "webp", 960, 1920),
    "תחזוקת שבר": media("crew-rooftop", "jpg", 640, 960),
    "גיזום שדות קרקעיים ומאגרי מים": media("reservoir-wide", "webp", 960, 1920),
    "איתור תקלות בצילום תרמי": media("panels-close", "webp", 960, 1920),
    "תיקון ליקויי בטיחות": media("crew-washing", "jpg", 640, 960),
  },
};
const FEATURE_GRID = /<div class="feature-grid">([\s\S]*?<\/article>)<\/div>/;
const FEATURE = /<h3 class="feature-title">([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g;

function media(name: string, ext: string, small: number, large: number): ServiceItem["photo"] {
  return { src: `/media/${name}-${small}.${ext}`, srcSet: `/media/${name}-${small}.${ext} ${small}w, /media/${name}-${large}.${ext} ${large}w` };
}

const text = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

/** The cards of a feature grid, each with its photo. Every card needs one: a card without a photo
    would drop out of the page, so its absence fails the build instead. */
function serviceItems(cards: string, photos: Record<string, ServiceItem["photo"]>): ServiceItem[] {
  return [...cards.matchAll(FEATURE)].map(([, h, p]) => {
    const title = text(h);
    if (!photos[title]) throw new Error(`No photo for the service card "${title}"`);
    return { title, text: text(p), photo: photos[title] };
  });
}

function Blocks({ html, page }: { html: string; page: Page }) {
  const galleries = (page as Page & { galleries?: GalleryItem[][] }).galleries ?? [];
  return (
    <>
      {html.split(MARKER).map((part, i) => {
        const photos = SERVICE_PHOTOS[page.slug];
        const grid = photos ? part.match(FEATURE_GRID) : null;
        if (grid) {
          const [before, after] = [part.slice(0, grid.index), part.slice(grid.index! + grid[0].length)];
          return (
            <Fragment key={i}>
              {before.trim() && <div className="prose" dangerouslySetInnerHTML={{ __html: before }} />}
              <ServiceBento items={serviceItems(grid[1], photos!)} />
              {after.trim() && <div className="prose" dangerouslySetInnerHTML={{ __html: after }} />}
            </Fragment>
          );
        }
        if (part.startsWith('<div data-calc="roof"')) return <RoofCalculator key={i} />;
        if (part.startsWith('<div data-calc="wash"')) return <WashCalculator key={i} />;
        const g = part.match(/^<div data-gallery="(\d+)"/);
        if (g) return <Gallery key={i} items={galleries[Number(g[1])]} as={page.slug.startsWith("פרויקטים") ? "h3" : "p"} lead={SERVICE.has(page.slug) ? FEATURED_PROJECT : undefined} />;
        if (!part.trim()) return null;
        // On the company page a block's photos stand beside its text rather than under it.
        const media = page.slug === ABOUT ? part.indexOf('<div class="media-row"') : -1;
        if (media > 0) {
          return (
            <div key={i} className="about-split">
              <div className="prose" dangerouslySetInnerHTML={{ __html: part.slice(0, media) }} />
              <div className="about-media" dangerouslySetInnerHTML={{ __html: part.slice(media) }} />
            </div>
          );
        }
        return <Fragment key={i}><div className="prose" dangerouslySetInnerHTML={{ __html: part }} /></Fragment>;
      })}
    </>
  );
}

// Service pages laid out with the richer modules: opening statement and a comparison in the hero,
// the opening text beside a field photo, then the calculator, key statements as a light tile, one
// project's before-and-after large with the rest in a row, and a button that follows to the form.
const SERVICE = new Set(["שטיפת-מערכות-סולאריות"]);
// The project shown large, ahead of the row of the others (matched in its caption)
const FEATURED_PROJECT = "מאגר יסודות";
// The photo beside the opening text: two of the crew washing a rooftop system
const INTRO_PHOTO = {
  src: "/media/crew-spraying-1122.jpg",
  srcSet: "/media/crew-spraying-640.jpg 640w, /media/crew-spraying-1122.jpg 1122w",
  alt: "שני אנשי צוות סאן פאוור בקסדות ורתמות בטיחות שוטפים פאנלים סולאריים על גג",
};
// The company page: its sections are laid out as an editorial page (globals.css, .inner--about).
const ABOUT = "אודות-החברה-1";
// The company page and the service pages open on a short banner hero (PageHero `banner`); the
// automatic washing page, a service page too, sets it on its own hero (AutoWash.tsx).
const BANNER = new Set([ABOUT, ...SERVICE, "תחזוקה-כוללת1", "יזמות-משותפת1"]);
// The company page introduces its two founders, each in a framed card, right before "למה אנחנו כאן";
// that section then stands on its own, without the two field photos the old page set beside it.
const WHY = "למה אנחנו כאן";
// Under it, "החזון שלנו" and "מה מייחד אותנו" stand side by side as one section, without the
// drawing the old page set beside the second.
const VISION = "החזון שלנו";
const UNIQUE = "מה מייחד אותנו";
// The founders' roles and bios, in the client's words (01.12 and 02.12.2026).
const FOUNDERS: Founder[] = [
  {
    name: "אוריין",
    role: "מנכ\"ל ובעלים",
    bio: [
      "בעל תואר ראשון בשיווק ומנהל עסקים, איש של אנשים ושל פתרונות. הוא מאמין שבבסיס של כל שיתוף פעולה טוב עומדים יחס אישי, זמינות ושקיפות מלאה מול הלקוח.",
      "הוא אוהב שהכול מסודר ומקצועי ומקפיד על כל פרט, ממענה ללקוח ועד סיום העבודה בשטח. ומחוץ לעבודה? שחקן טניס לא רע בכלל",
    ],
    photo: "founder-orian",
    alt: "אוריין, ממייסדי סאן פאוור, בחולצה לבנה וידיים שלובות",
  },
  {
    name: "עילי",
    role: "מנהל מקצועי ובעלים",
    bio: [
      "עילי שירת ביחידת קומנדו וממשיך לשרת כלוחם פעיל במילואים. את המשמעת, הדיוק והאחריות שרכש בשירות הוא מביא איתו לכל פרויקט.",
      "כמייסד וכמנהל המקצועי של החברה הוא מפתח פתרונות תחזוקה עצמאיים ויצירתיים, ופועל בנחישות כדי שכל מערכת תעבוד במיטבה.",
    ],
    photo: "founder-ilay",
    alt: "עילי, ממייסדי סאן פאוור, בחולצה לבנה וידיים שלובות",
  },
];
// The photo that opens each page, from the company's own drone footage. Pages not listed here
// (the legal documents) keep the drawn field of panels; the washing page opens on the home page's
// safety film (PageHero `film`).
const HERO: Record<string, HeroImage> = {
  // Two of the team washing a rooftop system, one spraying and one brushing (supplied by the client, 03.12.2026)
  "אודות-החברה-1": { name: "about-wash-team", jpg: 1672, alt: "שני אנשי צוות סאן פאוור בקסדות ורתמות בטיחות שוטפים פאנלים סולאריים על גג", focus: "27% 30%" },
  // Close on two technicians' hands, testing and fastening a rooftop system (supplied by the client, 02.12.2026)
  "תחזוקה-כוללת1": { name: "maintenance-hands", jpg: 1672, alt: "טכנאי סאן פאוור בודק במכשיר מדידה ושני מהדק פאנל סולארי על גג", focus: "50% 40%" },
  "פרויקטים-נבחרים1": { name: "reservoir-wide", alt: "מערכת סולארית צפה על מאגר מים בין שדות, צילום אווירי" },
  "יזמות-משותפת1": { name: "reservoir-grid", alt: "מערכת סולארית צפה רחבת היקף, צילום אווירי" },
  "צרו-קשר-1": { name: "roof-wide", alt: "גג סולארי רחב עם צוות סאן פאוור בעבודה, צילום אווירי", focus: "12% 45%" },
  "דרושים1": { name: "office-team", alt: "צוות סאן פאוור משוחח ועובד יחד במשרד", focus: "50% 30%", shade: "black" },
  "צוות-שטיפת-מערכות-סולאריות1": { name: "roof-team", alt: "צוות שטיפה של סאן פאוור על גג סולארי", focus: "40% 35%" },
  "מנטר-מערכות-סולאריות": { name: "panels-close", alt: "שורות של פאנלים סולאריים, צילום אווירי מקרוב" },
  "מנהלת-משרד1": { name: "reservoir-horizon", alt: "מערכת סולארית צפה על מאגר מים, צילום אווירי", focus: "50% 60%" },
};
// The about page shows the company's four figures, as the home page does, right after the sentence
// that follows its hero: that sentence finishes the introduction, and the figures then bear it out.
const FIGURES = new Set(["אודות-החברה-1"]);
const FORM_ID = "lead-form";
// The pages whose contact section is laid out like the washing page's, each with its field photo.
const CONTACT_STAGE: Record<string, { src: string; srcSet: string; width: number; height: number; focus?: string }> = {
  "שטיפת-מערכות-סולאריות": { src: "/media/roof-long-1440.jpg", srcSet: "/media/roof-long-960.jpg 960w, /media/roof-long-1440.jpg 1440w", width: 1440, height: 810 },
  "יזמות-משותפת1": { src: "/media/reservoir-sunny-1672.webp", srcSet: "/media/reservoir-sunny-960.webp 960w, /media/reservoir-sunny-1672.webp 1672w", width: 1672, height: 940 },
  "תחזוקה-כוללת1": { src: "/media/roof-inspection-1254.jpg", srcSet: "/media/roof-inspection-640.jpg 640w, /media/roof-inspection-1254.jpg 1254w", width: 1254, height: 1254, focus: "50% 40%" },
};
// The office phone and the email, as beside the home page form.
const office = headerContact.find((l) => l.href.startsWith("tel:"));
const email = footerGroups[0]?.links.find((l) => l.href.startsWith("mailto:"));
const CONTACT = "צרו-קשר-1";
// The automatic washing page has its own layout (AutoWash.tsx).
const AUTO_WASH = "מערכת-שטיפה-אוטומטית";

/** The contact page: a field photo opens it with the title and the ways to reach us on it, and the
    form card starts on the photo and runs below it. The converted text and its order in the page stay
    as they are; only where each block sits on the screen changes. */
function ContactStage({ page, titleHtml, blocks, forms }: { page: Page; titleHtml: string; blocks: string[]; forms: FormField[][] }) {
  const photo = HERO[page.slug];
  return (
    <main id="main" className="inner contact-page">
      <section className="contact-stage">
        <div className="contact-photo">
          {photo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/media/${photo.name}-1920.webp`}
              srcSet={`/media/${photo.name}-960.webp 960w, /media/${photo.name}-1920.webp 1920w`}
              sizes="100vw"
              alt={photo.alt}
              width={1920}
              height={1080}
              fetchPriority="high"
              decoding="async"
              style={photo.focus ? { objectPosition: photo.focus } : undefined}
            />
          )}
        </div>
        <div className="contact-intro">
          <h1 className="h1 reveal-immediate" dangerouslySetInnerHTML={{ __html: titleHtml }} />
        </div>
        {blocks.map((block, i) => {
          const form = block.match(FORM);
          if (!form) return <div key={i} className="contact-talk prose reveal-immediate" dangerouslySetInnerHTML={{ __html: block }} />;
          const after = block.slice(form.index! + form[0].length);
          return (
            <div key={i} className="contact-card reveal-immediate" id={form[1] === "0" ? FORM_ID : undefined}>
              <div className="prose" dangerouslySetInnerHTML={{ __html: block.slice(0, form.index) }} />
              <LeadForm fields={forms[Number(form[1])]} page={page.slug} />
              {after.trim() && <div className="prose" dangerouslySetInnerHTML={{ __html: after }} />}
            </div>
          );
        })}
      </section>
      {/* Under the form, the site's two calculators, each across the grid as on its own page: the
          yearly gain from washing (in the washing page's navy) and the rent for a roof (light). */}
      <section className="page-section contact-calcs" aria-label="מחשבונים">
        <div className="container-x">
          <div className="calc-band reveal">
            <WashCalculator />
          </div>
          <div className="reveal">
            <RoofCalculator />
          </div>
        </div>
      </section>
    </main>
  );
}
const FORM_CTA = "צור קשר";
const STATEMENT = /^\s*(<h3>[\s\S]*?<\/h3>\s*<p>[\s\S]*?<\/p>)([\s\S]*)$/;

/** Joins the last `n` words of a paragraph's HTML with no-break spaces, so its last line never holds
    fewer than `n` words. Only the spaces in its text are touched, never those inside a tag. */
function keepLastWords(html: string, n: number) {
  const parts = html.split(/(<[^>]+>)/);
  let left = n - 1;
  for (let i = parts.length - 1; i >= 0 && left > 0; i--) {
    if (parts[i].startsWith("<")) continue;
    const chars = parts[i].split("");
    for (let j = chars.length - 1; j >= 0 && left > 0; j--) {
      if (chars[j] === " ") {
        chars[j] = "\u00a0";
        left--;
      }
    }
    parts[i] = chars.join("");
  }
  return parts.join("");
}

type Band = { node: React.ReactNode; className?: string };

/** Splits one block of a service page into bands. The text and its order stay as converted. */
function serviceBands(html: string, page: Page): Band[] {
  const parts = html.split(MARKER).filter((p) => p.trim());
  const bands: Band[] = [];
  let buffer = "";
  const flush = () => {
    if (buffer.trim()) bands.push({ node: <Blocks html={buffer} page={page} /> });
    buffer = "";
  };
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const next = parts[i + 1] ?? "";
    const marker = part.startsWith("<div data-");
    const statement = marker ? null : part.match(STATEMENT);
    if (!marker && !statement && next.startsWith("<div data-calc=")) {
      // The text that stood beside the calculator opens the page, its first sentence as the lead and
      // the rest as body text, beside a field photo; the calculator follows it across the grid.
      flush();
      const intro = part.replace(/<p>([\s\S]*?)<br>\s*/, '<p class="service-lead">$1</p><p>').replace(/<br>\s*/g, "</p><p>");
      bands.push({
        className: "service-intro",
        node: (
          <div className="service-intro-grid">
            <div className="prose reveal" dangerouslySetInnerHTML={{ __html: intro }} />
            <figure className="service-intro-photo reveal">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={INTRO_PHOTO.src} srcSet={INTRO_PHOTO.srcSet} sizes="(max-width: 61.99rem) 100vw, 40vw" alt={INTRO_PHOTO.alt} width={1122} height={1402} loading="lazy" decoding="async" />
            </figure>
          </div>
        ),
      });
      bands.push({
        className: "calc-band",
        node: <div className="reveal">{next.startsWith('<div data-calc="roof"') ? <RoofCalculator /> : <WashCalculator />}</div>,
      });
      i++;
    } else if (statement) {
      flush();
      // The statement's text runs on in as few lines as it can: the converted text's line breaks
      // become spaces, except the one after a sentence set in bold, which ends the first paragraph;
      // no line of a paragraph ends with fewer than five words.
      const lines = statement[1]
        .replace(/<br>\s*<\/strong>/g, "</strong><br>")
        .replace(/<\/strong><br>\s*/g, "</strong></p><p>")
        .replace(/\s*<br>\s*/g, " ")
        .replace(/<p>([\s\S]*?)<\/p>/g, (_, text: string) => `<p>${keepLastWords(text, 5)}</p>`);
      bands.push({ className: "statement", node: <div className="prose reveal" dangerouslySetInnerHTML={{ __html: lines }} /> });
      buffer = statement[2];
    } else {
      buffer += part;
    }
  }
  flush();
  return bands;
}

// The maintenance page: its claim set large beside its text, the line "יש גורם אחד..." standing out
// under "ניהול לפני ביצוע", the models' sentence laid out as three stops under dots that light in turn (StepTrack), and the closing
// sentence large before the form. Each part is cut from the converted HTML, word for word; a part
// that is not found stops the build rather than going missing.
const MAINT = "תחזוקה-כוללת1";
const MAINT_CLAIM = /^\s*<h2>([\s\S]*?)<\/h2>\s*(<p>[\s\S]*<\/p>)\s*$/;
const MAINT_PULL = /<br>\s*(יש גורם אחד[^<]*)<\/p>/;
const MAINT_MODELS = /^\s*(<h2>[\s\S]*?<\/h2>)\s*<p>([^<]*)<br>\s*(החל מ)([^,<]+), (דרך )([^,<]+), (ועד )([^,<]+), ([^<]+)<\/p>\s*$/;

function maintenanceBand(block: string, page: Page, key: string): Band | null {
  const must = <T,>(m: T | null, what: string) => {
    if (!m) throw new Error(`Maintenance page: ${what} not found in the converted page`);
    return m;
  };
  if (block.includes("אצל אחרים")) {
    const [, claim, text] = must(block.match(MAINT_CLAIM), "the opening claim");
    return {
      className: "maint-open",
      node: (
        <div className="maint-open-grid reveal">
          <h2 className="maint-claim" dangerouslySetInnerHTML={{ __html: claim }} />
          <div className="prose" dangerouslySetInnerHTML={{ __html: text }} />
        </div>
      ),
    };
  }
  if (block.includes("ניהול לפני ביצוע")) {
    must(block.match(MAINT_PULL), "the line 'יש גורם אחד'");
    return { className: "maint-manage", node: <Blocks key={key} html={block.replace(MAINT_PULL, '</p><p class="maint-pull">$1</p>')} page={page} /> };
  }
  if (block.includes("מודלים מותאמים לארגון")) {
    const m = must(block.match(MAINT_MODELS), "the models' sentence");
    // The three models as stops, each opening with the sentence's own linking words
    const stops = [
      [m[3], m[4]],
      [m[5], m[6]],
      [m[7], m[8]],
    ];
    return {
      className: "maint-models",
      node: (
        <div className="reveal">
          <div className="prose" dangerouslySetInnerHTML={{ __html: `${m[1]}<p>${m[2]}</p>` }} />
          <StepTrack className="maint-steps">
            <ol className="why-steps">
              {stops.map(([link, name], i) => (
                <li key={name} className="why-step" style={{ "--i": i } as React.CSSProperties}>
                  <span className="why-dot" aria-hidden="true" />
                  <p>
                    {link}
                    <strong>{name}</strong>
                  </p>
                </li>
              ))}
            </ol>
          </StepTrack>
          <p className="maint-steps-foot">{m[9]}</p>
        </div>
      ),
    };
  }
  return null;
}

/** "More on this in the knowledge centre": the articles linked to a page, if any. */
function RelatedArticles({ slug, center }: { slug: string; center?: boolean }) {
  const related = articles.filter((a) => a.relatedPages.includes(slug));
  if (related.length === 0) return null;
  return (
    <section className="page-section" aria-labelledby="related-articles">
      <div className="container-x">
        <h2 id="related-articles" className={center ? "h2 heading-accent heading-accent--center" : "h2 heading-accent"}>
          עוד בנושא במרכז הידע
        </h2>
        <ul className="card-list">
          {related.map((a) => (
            <li key={a.slug} className="card">
              <h3 className="h3">
                <Link href={articlePath(a.slug)}>{a.title}</Link>
              </h3>
              <p>{a.description}</p>
            </li>
          ))}
        </ul>
        <p className="section-foot">
          <Link href={KNOWLEDGE} className="link-arrow">
            לכל המאמרים, השאלות והמונחים
          </Link>
        </p>
      </div>
    </section>
  );
}

/** Lays out a converted page: hero, one band per H2 block, and a contact band around each form. */
export default function PageSections({ page }: { page: Page }) {
  const h1 = page.html.match(/<h1>([\s\S]*?)<\/h1>/);
  let rest = h1 ? page.html.replace(h1[0], "") : page.html;

  // The paragraph that follows the title opens the page as its lead.
  const leadMatch = rest.match(/^\s*(<p>(?:(?!<\/p>)[\s\S])*<\/p>)/);
  const lead = leadMatch && !/data-|<img/.test(leadMatch[1]) ? leadMatch[1] : "";
  if (lead) rest = rest.replace(leadMatch![0], "");

  // On a service page that opens with a statement (an H2 right after the title), the statement joins the hero.
  const service = SERVICE.has(page.slug);
  const opening = service && !lead ? rest.match(/^\s*<h2>([\s\S]*?)<\/h2>/) : null;
  if (opening) rest = rest.replace(opening[0], "");

  // On the company page the lead opens the first section instead of the hero, beside the sentence
  // that already follows it, so the photo carries only the title.
  // There its first sentence stands as the statement and the second becomes its own paragraph; every
  // paragraph before the first H2 keeps its last two words together, so no line ends on a lone word.
  const leadInHero = page.slug !== ABOUT;
  if (lead && !leadInHero) {
    const cut = rest.search(/<h2>/);
    const opening = (lead.replace(/<br>\s*/, "</p><p>") + rest.slice(0, cut)).replace(/ ([^\s<>]+[^\s]*)<\/p>/g, "&nbsp;$1</p>");
    rest = opening + rest.slice(cut);
  }

  const blocks = rest.split(/(?=<h2>)/).filter((b) => b.trim());
  const plain = blocks.length > 6; // long documents (privacy policy) read better as one column
  const forms = page.forms as FormField[][];

  if (page.slug === AUTO_WASH) {
    return <AutoWash page={page} forms={forms} related={<RelatedArticles slug={page.slug} />} formId={FORM_ID} />;
  }
  if (page.slug === CONTACT) {
    return <ContactStage page={page} titleHtml={h1?.[1] ?? page.crumb} blocks={blocks} forms={forms} />;
  }

  const sections: Band[] = [];
  const add = (key: string, html: string, className?: string) => {
    if (service) sections.push(...serviceBands(html, page));
    else sections.push({ className, node: <Blocks key={key} html={html} page={page} /> });
  };
  blocks.forEach((block, i) => {
    const own = page.slug === MAINT ? maintenanceBand(block, page, `${i}`) : null;
    if (own) {
      sections.push(own);
      return;
    }
    if (page.slug === ABOUT && block.includes(WHY)) {
      sections.push({
        className: "founders-band",
        node: (
          <>
            <div className="section-head section-head--center reveal">
              <h2 className="h2 heading-accent heading-accent--center">האנשים שמאחורי החברה</h2>
            </div>
            <Founders people={FOUNDERS} />
            <p className="section-foot founders-foot">
              <a href={`#${FORM_ID}`} className="btn btn--primary btn--arrow">
                מוזמנים להתייעץ איתנו
              </a>
            </p>
          </>
        ),
      });
      block = block.replace(/<div class="media-row"[\s\S]*?<\/div>/, "");
      // The section's first sentence stands on its own as the page's claim, set large (.about-claim).
      block = block.replace(/<p>([^<]*?\.)\s+/, '<p class="about-claim">$1</p><p>');
      sections.push({ className: "about-why", node: <Blocks key={`${i}`} html={block} page={page} /> });
      return;
    }
    // "מה מייחד אותנו" runs on into the drawing, then the form's heading and the form; its text goes
    // beside the vision, and the form stays where it is.
    const uniqueText = (b: string) => {
      const end = b.search(/<div class="media-row"|<h3>|<div data-form=/);
      return end < 0 ? b : b.slice(0, end);
    };
    if (page.slug === ABOUT && block.includes(VISION)) {
      const unique = blocks.find((b) => b.includes(UNIQUE));
      sections.push({
        className: "about-pair",
        node: (
          <div className="about-pair-grid">
            <div className="prose reveal" dangerouslySetInnerHTML={{ __html: block }} />
            {unique && <div className="prose reveal" dangerouslySetInnerHTML={{ __html: uniqueText(unique) }} />}
          </div>
        ),
      });
      return;
    }
    if (page.slug === ABOUT && block.includes(UNIQUE)) {
      block = block.slice(uniqueText(block).length).replace(/<div class="media-row"[\s\S]*?<\/div>/, "");
      if (!block.trim()) return;
    }
    const form = block.match(FORM);
    if (!form) {
      add(`${i}`, block);
      return;
    }
    const before = block.slice(0, form.index);
    const after = block.slice(form.index! + form[0].length);
    const intro = before.match(FORM_INTRO);
    const onlyHeading = /^\s*<h2>[\s\S]*<\/h2>\s*$/.test(before);
    let body = onlyHeading ? "" : intro ? before.slice(0, intro.index) : before;
    let side = onlyHeading ? before : intro ? intro[1] : "";
    const stage = CONTACT_STAGE[page.slug];
    // Beside a staged form the first line stands as the heading; a line wholly in bold there closes
    // the section above (the development page's "יציבות, שקיפות..."), so it goes back to that section.
    const closer = stage && !onlyHeading ? side.match(/^\s*<p><strong>(?:(?!<\/p>)[\s\S])*<\/strong><\/p>\s*/) : null;
    if (closer && side.slice(closer[0].length).trim()) {
      body += closer[0];
      side = side.slice(closer[0].length);
    }
    // On the maintenance page the sentence before the form closes the page, large and alone
    if (body.trim()) add(`${i}-body`, body, page.slug === MAINT ? "maint-close" : undefined);
    // On the company page the form closes the page with the office phone and email under its
    // heading, for those who would rather call or write; its card runs down onto the footer. The
    // pages in CONTACT_STAGE have the same, laid out like the client's reference
    // (gscapital.co.il/contact): the text on the light page, the form as a glass card on a field
    // photo cut on a slant.
    const about = page.slug === ABOUT;
    const withLines = about || !!stage;
    sections.push({ className: about ? "about-contact footer-overlap" : stage ? (page.slug === MAINT ? "service-contact maint-contact" : "service-contact") : undefined, node: (
      <div key={`${i}-form`} className="form-band" data-band="form" id={form[1] === "0" ? FORM_ID : undefined}>
        {withLines ? (
          <div className="form-band-side">
            <div className="prose" dangerouslySetInnerHTML={{ __html: side }} />
            <ul className="contact-lines">
              {[office, email].map((l) =>
                l ? (
                  <li key={l.href}>
                    <a href={l.href}>
                      <bdi className="contact-line-value" dir="ltr">
                        {l.text}
                      </bdi>
                    </a>
                  </li>
                ) : null,
              )}
            </ul>
          </div>
        ) : (
          <div className="form-band-side prose" dangerouslySetInnerHTML={{ __html: side }} />
        )}
        {stage ? (
          <div className="form-stage">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="form-stage-photo" src={stage.src} srcSet={stage.srcSet} sizes="(min-width: 56rem) 50vw, 100vw" alt="" width={stage.width} height={stage.height} loading="lazy" decoding="async" style={stage.focus ? { objectPosition: stage.focus } : undefined} />
            <div className="form-card">
              <LeadForm fields={forms[Number(form[1])]} page={page.slug} />
            </div>
          </div>
        ) : (
          <div className="form-card">
            <LeadForm fields={forms[Number(form[1])]} page={page.slug} />
          </div>
        )}
      </div>
    ) });
    if (after.trim()) add(`${i}-after`, after);
  });
  if (FIGURES.has(page.slug) && home?.stats) {
    sections.splice(1, 0, { className: "stats-band", node: <StatsBand stats={home.stats as Stat[]} /> });
  }

  return (
    <main id="main" className={plain ? "inner inner--plain" : service ? "inner inner--service" : page.slug === ABOUT ? "inner inner--about" : page.slug === MAINT ? "inner inner--maint" : "inner"}>
      <PageHero
        titleHtml={h1?.[1] ?? page.crumb}
        lead={lead && leadInHero ? <div dangerouslySetInnerHTML={{ __html: lead }} /> : undefined}
        // "לא קבלן שטיפות | שותף תפעולי..." on two lines: the bar breaks the line, and stays in the
        // heading for readers and search engines, hidden on screen.
        statementHtml={opening?.[1].replace(/\s*\|\s*/, '<span class="visually-hidden"> | </span><br>')}
        image={HERO[page.slug]}
        film={service}
        banner={BANNER.has(page.slug)}
      />
      {sections.map((s, i) => (
        <section key={i} className={s.className ? `page-section ${s.className}` : "page-section"}>
          <div className="container-x">{s.node}</div>
        </section>
      ))}
      {/* On the maintenance page, centred like the rest of the page */}
      <RelatedArticles slug={page.slug} center={page.slug === MAINT} />
      {service && forms.length > 0 && <FormJump target={FORM_ID} label={FORM_CTA} />}
    </main>
  );
}
