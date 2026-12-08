import Link from "next/link";
import { Fragment } from "react";
import AutoWash from "@/components/AutoWash";
import FormJump from "@/components/FormJump";
import ServiceBento, { type ServiceItem } from "@/components/ServiceBento";
import Founders, { type Founder } from "@/components/Founders";
import Gallery, { type GalleryItem, type GalleryLead } from "@/components/Gallery";
import LeadForm from "@/components/LeadForm";
import PageQuestions from "@/components/PageQuestions";
import PageHero, { HeroPicture, type HeroImage } from "@/components/PageHero";
import StatsBand, { type Stat } from "@/components/StatsBand";
import StepTrack from "@/components/StepTrack";
import RoofCalculator from "@/components/RoofCalculator";
import WashCalculator from "@/components/WashCalculator";
import { articles } from "@/content/knowledge";
import type { FormField } from "@/lib/forms";
import { articlePath, KNOWLEDGE } from "@/lib/knowledge";
import { footerGroups, headerContact, home, type Img, type Page } from "@/lib/site";
import MediaImg from "@/components/MediaImg";

const MARKER = /(<div data-(?:calc|form|gallery)="[^"]*"><\/div>)/;
const FORM = /<div data-form="(\d+)"><\/div>/;
// Up to three short blocks right before a form are its introduction.
const FORM_INTRO = /((?:<(p|h3)>(?:(?!<\/\2>)[\s\S])*<\/\2>\s*){1,3})$/;

// Pages whose grid of service cards is shown as light tiles with photos (ServiceBento).
// The cards carry only small icons, so each service is shown with a photo from the company's own
// field footage in /public/media, chosen by the card's title.
const SERVICE_PHOTOS: Record<string, Record<string, ServiceItem["photo"]>> = {
  "תחזוקה-כוללת1": {
    // A man following the systems on two monitoring screens, the wide version (supplied by the client, 07.12.2026)
    "ניטור וקבלת החלטות": media("monitoring-desk", "jpg", 640, 1200, "50% 40%"),
    "תחזוקה מונעת": media("roof-team", "webp", 960, 1920),
    // A weekly washing report in the client portal (supplied by the client, 07.12.2026), cut to the
    // report's card so no light margin shows at the frame's edges; held to its right side, where the
    // Hebrew title and the table start
    "מערך ניהולי ללקוח": media("client-report", "jpg", 640, 1200, "100% 50%"),
    // A broken panel beside the identical ones that replace it, from the panel-replacement animation
    // (supplied by the client, 07.12.2026); framed low, on the two panels and their caption
    "תחזוקת שבר": media("panel-swap", "jpg", 640, 1200, "50% 88%"),
    "גיזום שדות קרקעיים ומאגרי מים": media("reservoir-wide", "webp", 960, 1920),
    // The same field in plain sight and through a thermal camera, a drone between them (supplied by the client, 07.12.2026),
    // cut free of the pale sky at its top corner; framed low, so the caption at its foot stays whole on a phone
    "איתור תקלות בצילום תרמי": media("thermal-scan", "jpg", 640, 1200, "50% 85%"),
    // A skylight on a panel roof covered by a safety grid (supplied by the client, 07.12.2026)
    "תיקון ליקויי בטיחות": media("skylight-guard", "jpg", 640, 1200),
  },
};
const FEATURE_GRID = /<div class="feature-grid">([\s\S]*?<\/article>)<\/div>/;
const FEATURE = /<h3 class="feature-title">([\s\S]*?)<\/h3>\s*<p>([\s\S]*?)<\/p>/g;

function media(name: string, ext: string, small: number, large: number, focus?: string): ServiceItem["photo"] {
  return { src: `/media/${name}-${small}.${ext}`, srcSet: `/media/${name}-${small}.${ext} ${small}w, /media/${name}-${large}.${ext} ${large}w`, focus };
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
// The project shown large, ahead of the row of the others (matched in its caption), with its own
// wide 3:1 photos (2172 px), sharp in the wide frame where the old site's 1536 px pair was cropped
const yesodot = (k: "before" | "after", alt: string): Img => ({
  src: `/media/yesodot-${k}-2172.webp`,
  srcset: `/media/yesodot-${k}-1086.webp 1086w, /media/yesodot-${k}-2172.webp 2172w`,
  alt,
  width: 2172,
  height: 724,
});
const FEATURED_PROJECT: GalleryLead = {
  match: "מאגר יסודות",
  before: yesodot("before", "המערכת הסולארית הצפה במאגר יסודות לפני השטיפה, הפאנלים מאובקים"),
  after: yesodot("after", "המערכת הסולארית הצפה במאגר יסודות אחרי השטיפה, הפאנלים נקיים"),
};
// The photo beside the opening text: two of the crew washing a rooftop system, seen from straight
// above, one spraying and one brushing (supplied by the client, 07.12.2026)
const INTRO_PHOTO = {
  src: "/media/crew-overhead-1122.jpg",
  srcSet: "/media/crew-overhead-640.jpg 640w, /media/crew-overhead-1122.jpg 1122w",
  alt: "שני אנשי צוות סאן פאוור בקסדות ורתמות בטיחות על גג, אחד מרסס מים על הפאנלים הסולאריים והשני מקרצף אותם במברשת, צילום מלמעלה",
};
// The company page: its sections are laid out as an editorial page (globals.css, .inner--about).
const ABOUT = "אודות-החברה-1";
// The company, careers and service pages open on a short banner hero (PageHero `banner`); the
// automatic washing page, a service page too, sets it on its own hero (AutoWash.tsx).
// The three job pages (the careers page's "הגישו מועמדות"), laid out by jobBands.
const JOB_PAGES = new Set(["צוות-שטיפת-מערכות-סולאריות1", "מנטר-מערכות-סולאריות", "מנהלת-משרד1"]);
const BANNER = new Set([ABOUT, ...SERVICE, "תחזוקה-כוללת1", "יזמות-משותפת1", "דרושים1", ...JOB_PAGES]);
// These heroes also end on a gentle arc, and the page's first section rises over it as a white card
// (PageHero `arc`, .hero-lift and .hero-card in globals.css).
const ARC = BANNER;
// The company page introduces its two founders, each in a framed card, right before "למה אנחנו כאן";
// that section then stands on its own, without the two field photos the old page set beside it.
const WHY = "למה אנחנו כאן";
// Under it, "החזון שלנו" and "מה מייחד אותנו" stand side by side as one section, without the
// drawing the old page set beside the second.
const VISION = "החזון שלנו";
const UNIQUE = "מה מייחד אותנו";
// Their two light tiles' line icons: an eye for the vision, a shield with a tick for what sets us apart
const ABOUT_ICONS = {
  vision: ["M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"],
  unique: ["M12 3.5 5 6v5.5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V6l-7-2.5Z", "m9 12 2 2 4-4"],
};
// The founders' roles and bios, in the client's words (01.12 and 02.12.2026).
const FOUNDERS: Founder[] = [
  {
    name: "אוריין פרי",
    role: "מנכ\"ל ובעלים",
    bio: [
      "בעל תואר ראשון בשיווק ומנהל עסקים, איש של אנשים ושל פתרונות. הוא מאמין שבבסיס של כל שיתוף פעולה טוב עומדים יחס אישי, זמינות ושקיפות מלאה מול הלקוח.",
      "הוא אוהב שהכול מסודר ומקצועי ומקפיד על כל פרט, ממענה ללקוח ועד סיום העבודה בשטח. ומחוץ לעבודה? שחקן טניס לא רע בכלל",
    ],
    photo: "founder-orian",
    alt: "אוריין פרי, ממייסדי סאן פאוור, בחולצה לבנה וידיים שלובות",
  },
  {
    name: "עילי וקנין",
    role: "מנהל מקצועי ובעלים",
    bio: [
      "עילי שירת ביחידת קומנדו וממשיך לשרת כלוחם פעיל במילואים. את המשמעת, הדיוק והאחריות שרכש בשירות הוא מביא איתו לכל פרויקט.",
      "כמייסד וכמנהל המקצועי של החברה הוא מפתח פתרונות תחזוקה עצמאיים ויצירתיים, ופועל בנחישות כדי שכל מערכת תעבוד במיטבה.",
    ],
    photo: "founder-ilay",
    alt: "עילי וקנין, ממייסדי סאן פאוור, בחולצה לבנה וידיים שלובות",
  },
];
// The photo that opens each page, from the company's own drone footage. Pages not listed here
// (the legal documents) keep the drawn field of panels; the washing page opens on the home page's
// safety film (PageHero `film`).
const HERO: Record<string, HeroImage> = {
  // Three of the team walking along a rooftop system, one with a brush and one with a hose (supplied by the client, 07.12.2026)
  "אודות-החברה-1": { name: "about-crew-walk", jpg: 1672, alt: "שלושה אנשי צוות סאן פאוור בקסדות ורתמות בטיחות הולכים על גג בין שורות פאנלים סולאריים, עם מברשת וצינור", focus: "18% 50%" },
  // Close on two technicians' hands, testing and fastening a rooftop system (supplied by the client, 02.12.2026)
  "תחזוקה-כוללת1": { name: "maintenance-hands", jpg: 1672, alt: "טכנאי סאן פאוור בודק במכשיר מדידה ושני מהדק פאנל סולארי על גג", focus: "50% 40%" },
  "פרויקטים-נבחרים1": { name: "reservoir-wide", alt: "מערכת סולארית צפה על מאגר מים בין שדות, צילום אווירי" },
  // An industrial park with a large solar roof, from the air (supplied by the client, 03.12.2026)
  "יזמות-משותפת1": { name: "dev-rooftop-park", jpg: 1672, alt: "מבנה תעשייה עם מערכת סולארית רחבת היקף על הגג, בפארק תעשייה בין גבעות, צילום אווירי", focus: "35% 50%" },
  // The same industrial park at golden hour as the development page (chosen by the client, 03.12.2026)
  "צרו-קשר-1": { name: "dev-rooftop-park", jpg: 1672, alt: "מבנה תעשייה עם מערכת סולארית רחבת היקף על הגג, בפארק תעשייה בין גבעות, צילום אווירי", focus: "40% 50%" },
  "דרושים1": { name: "office-team", alt: "צוות סאן פאוור משוחח ועובד יחד במשרד", focus: "50% 30%", shade: "black" },
  "צוות-שטיפת-מערכות-סולאריות1": { name: "roof-team", alt: "צוות שטיפה של סאן פאוור על גג סולארי", focus: "40% 35%" },
  // A member of the team in a hi-vis vest checking the system's output on a tablet, on a rooftop (supplied by the client, 07.12.2026)
  "מנטר-מערכות-סולאריות": { name: "monitor-tablet", jpg: 1672, alt: "איש צוות סאן פאוור באפוד זוהר בודק בטאבלט את נתוני הייצור ליד שורות פאנלים סולאריים על גג", focus: "70% 35%" },
  // An office worker at a laptop with production charts, rooftop panels outside the window (supplied by the client, 07.12.2026)
  "מנהלת-משרד1": { name: "office-laptop", jpg: 1672, alt: "עובדת משרד ליד מחשב נייד עם גרפים של נתוני ייצור, ומאחורי החלון שורות פאנלים סולאריים", focus: "58% 45%" },
};
// The about page shows the company's four figures, as the home page does, on a white card that rises
// over the arc its hero ends on (.hero-lift); the opening sentences follow under the card.
const FIGURES = new Set(["אודות-החברה-1"]);
const FORM_ID = "lead-form";
// The pages whose contact section is laid out like the washing page's, each with its field photo.
const CONTACT_STAGE: Record<string, { src: string; srcSet: string; width: number; height: number; focus?: string }> = {
  "שטיפת-מערכות-סולאריות": { src: "/media/roof-long-1440.jpg", srcSet: "/media/roof-long-960.jpg 960w, /media/roof-long-1440.jpg 1440w", width: 1440, height: 810 },
  "יזמות-משותפת1": { src: "/media/reservoir-sunny-1672.webp", srcSet: "/media/reservoir-sunny-960.webp 960w, /media/reservoir-sunny-1672.webp 1672w", width: 1672, height: 940 },
  // A floating solar system on a reservoir at sunset, from the air (chosen by the client, 03.12.2026)
  "אודות-החברה-1": { src: "/media/reservoir-float-960.jpg", srcSet: "/media/reservoir-float-960.jpg 960w", width: 960, height: 541, focus: "70% 50%" },
  "תחזוקה-כוללת1": { src: "/media/roof-inspection-1254.jpg", srcSet: "/media/roof-inspection-640.jpg 640w, /media/roof-inspection-1254.jpg 1254w", width: 1254, height: 1254, focus: "50% 40%" },
  // The job pages close on the application form the same way, each on a photo of that work
  "צוות-שטיפת-מערכות-סולאריות1": { src: "/media/crew-spraying-1122.jpg", srcSet: "/media/crew-spraying-640.jpg 640w, /media/crew-spraying-1122.jpg 1122w", width: 1122, height: 1402, focus: "50% 45%" },
  "מנטר-מערכות-סולאריות": { src: "/media/knowledge-monitor-1671.jpg", srcSet: "/media/knowledge-monitor-960.jpg 960w, /media/knowledge-monitor-1671.jpg 1671w", width: 1671, height: 941, focus: "30% 40%" },
  "מנהלת-משרד1": { src: "/media/office-team-1920.webp", srcSet: "/media/office-team-960.webp 960w, /media/office-team-1920.webp 1920w", width: 1920, height: 1081, focus: "50% 35%" },
};
// WhatsApp, named "צרו קשר", in place of the office phone beside the forms (client's request, 07.12.2026)
const whatsapp = headerContact.find((l) => l.href.includes("wa.me"));
// On the development page it reaches Orian's number instead, with the same opening message (client's
// request, 07.12.2026)
const DEV_WHATSAPP = "972545622992";
const whatsappFor = (slug: string) => (whatsapp && slug === DEV ? whatsapp.href.replace(/wa\.me\/\d+/, `wa.me/${DEV_WHATSAPP}`) : whatsapp?.href);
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
          {photo && <HeroPicture image={photo} />}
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
              <MediaImg src={INTRO_PHOTO.src} srcSet={INTRO_PHOTO.srcSet} sizes="(max-width: 61.99rem) 100vw, 40vw" alt={INTRO_PHOTO.alt} width={1122} height={1402} loading="lazy" decoding="async" />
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
// under "ניהול לפני ביצוע", the models' sentence laid out as three stops under dots that light in turn, joined by one line
// as on the home page (StepTrack `line`), and the closing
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
        <div className="claim-grid reveal">
          <h2 className="claim-large" dangerouslySetInnerHTML={{ __html: claim }} />
          <div className="prose" dangerouslySetInnerHTML={{ __html: text }} />
        </div>
      ),
    };
  }
  if (block.includes("ניהול לפני ביצוע")) {
    must(block.match(MAINT_PULL), "the line 'יש גורם אחד'");
    return { className: "maint-manage", node: <Blocks key={key} html={block.replace(MAINT_PULL, '</p><p class="pull-line">$1</p>')} page={page} /> };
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
          <StepTrack className="dot-steps dot-steps--3 dot-steps--line" line>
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
          <p className="dot-steps-foot">{m[9]}</p>
        </div>
      ),
    };
  }
  return null;
}

// The development page, told as one story for a reader new to the field, each part in the order a
// newcomer asks about it: who we are (the statement large beside its text, with a button to the
// contact page); the two ways to work with us, side by side, each in one of the site's blues
// (partnership navy, rental accent blue); what the rental brings (the calculator, which counts the
// rental model, in the same accent blue); what we take care of (the four stages as white cards on a
// solid blue tile, under "שותפות אמיתית..." set large); and why the choice of partner matters (the strategic decision, its four questions as tiles, its closing
// sentence standing out). The words are the converted page's, unchanged, only their order on screen
// moves. Each part is cut from the converted HTML; a part that is not found stops the build rather
// than going missing.
const DEV = "יזמות-משותפת1";
const DEV_PARTNER = "שותפות יזמית";
const DEV_RENTAL = "שכירות גג ארוכת טווח";
const DEV_OPEN = /^\s*<h2>([\s\S]*?)<\/h2>\s*<p>([\s\S]*?)<br>([^<]*)<\/p>\s*<a href="([^"]+)">([^<]*)<\/a>\s*<div data-calc="roof"><\/div>\s*$/;
const DEV_DECISION = /^\s*(<h2>[\s\S]*?<\/h2>[\s\S]*?)<ul>([\s\S]*?)<\/ul>\s*<ul>([\s\S]*?)<\/ul>\s*<p>([^<]*)<br>([^<]*)<\/p>\s*<div class="feature-grid">([\s\S]*)<\/div>\s*$/;
const DEV_STAGE = /<article class="feature">[\s\S]*?(<img [^>]*>)[\s\S]*?<h3 class="feature-title">([\s\S]*?)<\/h3><\/article>/g;
// A model: its name, what it is, whom it suits (after the old site's tick), a label and its three
// points (once one line split by bullets and spaces), and its closing line in bold
const DEV_MODEL = /^\s*<h2>([^<]*)<\/h2>\s*<p>([^<]*)<\/p>\s*<p><strong>([^<]*?)(?:<br>)?<\/strong>(?:<br>)?\s*\u2714\uFE0F?\s*([^<]*)<\/p>\s*<p><strong>([^<]*)<\/strong><br>([^<]*)<\/p>\s*<p><strong>([^<]*)<\/strong><\/p>/;

function devModel(block: string) {
  const m = block.match(DEV_MODEL);
  if (!m) throw new Error(`Development page: a model not found in the converted page`);
  return m[0];
}

function ModelTile({ html, tone }: { html: string; tone: "partner" | "rental" }) {
  const [, name, what, fitLabel, fit, label, points, foot] = html.match(DEV_MODEL)!;
  return (
    <article className={`dev-model dev-model--${tone} reveal`}>
      <h2 className="h3">{name}</h2>
      <p className="dev-model-what">{what}</p>
      <p className="dev-model-fit">
        <strong>{fitLabel}</strong> {fit.trim()}
      </p>
      <p className="dev-model-label">{label}</p>
      <ul className="dev-model-points">
        {points.split("\u2022").map((p) => p.trim()).filter(Boolean).map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p className="dev-model-foot">{foot}</p>
    </article>
  );
}

// The four stages' icons: thin line drawings in the site's blue, in place of the old site's dense
// pictures, chosen by the stage's title (a stage without one fails the build rather than going bare)
const DEV_STAGE_ICONS: Record<string, string[]> = {
  "איתור ובדיקת נכסים": ["M3 10.5 12 4l9 6.5", "M5 9v11h6", "M16.5 19.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", "m18.6 18.6 2.4 2.4"],
  "בניית מודל עסקי ומימון": ["M4 20h16", "M7 16v-3", "M11 16v-6", "M15 16v-4", "M19 16V7", "m5 9 4-3.5 3 2 6-4.5", "M15 3h3v3"],
  "תכנון, רישוי והקמה": ["M8 4H6.5A1.5 1.5 0 0 0 5 5.5v14A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-14A1.5 1.5 0 0 0 17.5 4H16", "M9 3h6v3H9z", "m9 13.5 2 2 4-4"],
  "ניהול ותפעול ארוך טווח": ["M20 12a8 8 0 1 1-2.35-5.65", "M20 4v4h-4", "M12 8v4l2.5 1.5"],
};

/** A thin line drawing in the site's blue, in a pale round badge (the development page's stages,
    the careers page's jobs). `paths` are SVG path data on a 24-unit square. */
function LineIcon({ paths }: { paths: string[] }) {
  return (
    <span className="line-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        {paths.map((d) => (
          <path key={d} d={d} />
        ))}
      </svg>
    </span>
  );
}

/** The development page's decision block, cut into its parts: the text before the questions, the
    four questions, the closing sentence in two lines, and the four stages, each with its line icon. */
function devDecision(block: string) {
  const m = block.match(DEV_DECISION);
  if (!m) throw new Error("Development page: the strategic decision not found in the converted page");
  const [, intro, ul1, ul2, close, closeMore, grid] = m;
  const questions = [...`${ul1}${ul2}`.matchAll(/<li>([\s\S]*?)<\/li>/g)].map(([, q]) => text(q));
  const stages = [...grid.matchAll(DEV_STAGE)].map(([, , title]) => {
    const name = text(title);
    if (!DEV_STAGE_ICONS[name]) throw new Error(`Development page: no icon for the stage "${name}"`);
    return { title: name, icon: DEV_STAGE_ICONS[name] };
  });
  if (questions.length !== 4 || stages.length !== 4) throw new Error("Development page: the four questions and four stages not found");
  return { intro, questions, close: close.trim(), closeMore: closeMore.trim(), stages };
}

/** The development page's sections for one block of the converted page, in the story's order: the
    opening block also brings the two models, the calculator and the path band (the opening's
    "שותפות אמיתית..." set large in white on a solid tile of the site's blue, over the four stages
    as white cards, the one break in the light page); the decision block brings itself; the models' own blocks then add
    nothing (the rental block's form stays in the page loop). Null for a block this does not handle. */
function developmentBands(block: string, blocks: string[]): Band[] | null {
  const must = <T,>(m: T | null, what: string) => {
    if (!m) throw new Error(`Development page: ${what} not found in the converted page`);
    return m;
  };
  if (block.includes('data-calc="roof"')) {
    // The old site's button led to the contact page; it now leads to this page's own form (asked for 07.12.2026).
    const [, claim, textHtml, tagline, , button] = must(block.match(DEV_OPEN), "the opening");
    const partner = must(blocks.find((b) => b.includes(DEV_PARTNER)) ?? null, "the partnership model");
    const rental = must(blocks.find((b) => b.includes(DEV_RENTAL)) ?? null, "the rental model");
    const { stages } = devDecision(must(blocks.find((b) => b.includes("feature-grid")) ?? null, "the strategic decision"));
    if (partner.slice(devModel(partner).length).trim()) throw new Error("Development page: text after the partnership model would be lost");
    return [
      {
        className: "dev-open",
        node: (
          <div className="claim-grid reveal">
            <h2 className="claim-large" dangerouslySetInnerHTML={{ __html: claim }} />
            <div className="prose">
              <p dangerouslySetInnerHTML={{ __html: textHtml }} />
              <p className="dev-open-cta">
                <a href={`#${FORM_ID}`} className="btn btn--primary">
                  {button.trim()}
                </a>
              </p>
            </div>
          </div>
        ),
      },
      {
        className: "dev-models",
        node: (
          <div className="dev-models-grid">
            <ModelTile html={devModel(partner)} tone="partner" />
            <ModelTile html={devModel(rental)} tone="rental" />
          </div>
        ),
      },
      { className: "dev-calc", node: <RoofCalculator /> },
      {
        className: "dev-path-band",
        node: (
          <div className="dev-path reveal">
            <p className="dev-path-claim">
              {/* Each of its three short sentences on a line of its own */}
              {tagline.trim().split(/(?<=\.)\s+/).map((s) => (
                <span key={s}>{s} </span>
              ))}
            </p>
            <ol className="dev-path-steps">
              {stages.map((s) => (
                <li key={s.title}>
                  <LineIcon paths={s.icon} />
                  <h3>{s.title}</h3>
                </li>
              ))}
            </ol>
          </div>
        ),
      },
    ];
  }
  if (block.includes("feature-grid")) {
    const { intro, questions, close, closeMore } = devDecision(block);
    return [
      {
        className: "dev-decision",
        node: (
          <>
            <div className="prose reveal" dangerouslySetInnerHTML={{ __html: intro }} />
            <ul className="dev-questions">
              {questions.map((q) => (
                <li key={q} className="reveal">{q}</li>
              ))}
            </ul>
            <div className="prose dev-decision-close reveal">
              <p className="pull-line">{close}</p>
              <p>{closeMore}</p>
            </div>
          </>
        ),
      },
    ];
  }
  if (block.includes(DEV_PARTNER)) return [];
  return null;
}

// The careers page: its opening sentence stands alone as the page's claim, under a short banner
// hero that carries only the title; the jobs follow as light tiles, each under its line icon, with
// its tags as small pills and the whole tile leading to the job's page. The old site's "מס' משרה N"
// stays in the converted page but is not shown (no decorative numbering).
const JOBS = "דרושים1";
const JOBS_CLAIM = /^<p><strong>([\s\S]*?)<\/strong><br>([\s\S]*)<\/p>$/;
const JOB_CARD = /<article class="job-card"><p class="job-num">[^<]*<\/p><h2 class="job-title">([^<]*)<\/h2><p>([^<]*)<\/p><p class="job-tags">([\s\S]*?)<\/p><a class="btn btn--primary" href="([^"]+)">([^<]*)<\/a><\/article>/g;
// Each job's icon, chosen by its title (a job without one fails the build rather than going bare)
const JOB_ICONS: Record<string, string[]> = {
  "מנטר מערכות סולאריות": ["M4.5 4h15A1.5 1.5 0 0 1 21 5.5v10a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 15.5v-10A1.5 1.5 0 0 1 4.5 4Z", "M8 20.5h8", "M12 17v3.5", "M6.5 11h2.5l1.5-3 2.5 5 1.5-2h3"],
  "צוות שטיפת מערכות סולאריות": ["M12 3.5S6 10.1 6 14a6 6 0 0 0 12 0c0-3.9-6-10.5-6-10.5Z", "M9.5 14.5A2.5 2.5 0 0 0 12 17"],
  "מנהלת משרד": ["M5 7h14a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 5 7Z", "M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7", "M3.5 12.5h17", "M12 11.5v2"],
};

/** A job page's details: each part of the job ("תנאי העבודה", "יתרונות העבודה"...), a heading and
    the list under it, as a light tile; the job's advantages on a white one with check marks. Nothing
    of the text is dropped: anything else before the form fails the build. */
function jobBands(html: string, slug: string): Band[] {
  const parts: { name: string; lines: string[] }[] = [];
  const PART = /^\s*<h2>([^<]*)<\/h2>\s*<ul>([\s\S]*?)<\/ul>/;
  let rest = html;
  for (let m = rest.match(PART); m; m = rest.match(PART)) {
    parts.push({ name: m[1].trim(), lines: [...m[2].matchAll(/<li>([\s\S]*?)<\/li>/g)].map((l) => l[1].trim()) });
    rest = rest.slice(m[0].length);
  }
  if (!parts.length || rest.trim()) throw new Error(`Job page ${slug}: text the layout would lose: ${text(rest).slice(0, 60)}`);
  return [
    {
      className: "job-details",
      node: (
        <div className="job-parts">
          {parts.map((p) => (
            <div key={p.name} className={p.name.startsWith("יתרונות") ? "job-part job-part--pro reveal" : "job-part reveal"}>
              <h2 className="job-part-name">{p.name}</h2>
              <ul>
                {p.lines.map((l) => (
                  <li key={l} dangerouslySetInnerHTML={{ __html: l }} />
                ))}
              </ul>
            </div>
          ))}
        </div>
      ),
    },
  ];
}

/** The careers page's two sections: the claim, from the paragraph that opens the page, its first
    sentences in navy and its answer in the site's blue; then the job tiles. */
function jobsBands(block: string, lead: string): Band[] {
  const claim = lead.trim().match(JOBS_CLAIM);
  if (!claim) throw new Error("Careers page: the opening sentence not found in the converted page");
  const jobs = [...block.matchAll(JOB_CARD)].map(([, title, about, tags, href, button]) => {
    if (!JOB_ICONS[title]) throw new Error(`Careers page: no icon for the job "${title}"`);
    return { title, about, href, button: button.trim(), icon: JOB_ICONS[title], tags: text(tags).split("|").map((t) => t.trim()).filter(Boolean) };
  });
  if (!jobs.length || block.replace(/<div class="job-grid">[\s\S]*<\/div>/, "").trim()) throw new Error("Careers page: the jobs not found, or text beside them would be lost");
  return [
    {
      className: "jobs-open",
      node: (
        <p className="jobs-claim reveal">
          <span dangerouslySetInnerHTML={{ __html: claim[1] }} />
          <span dangerouslySetInnerHTML={{ __html: claim[2] }} />
        </p>
      ),
    },
    {
      className: "jobs-list",
      node: (
        <div className="job-grid">
          {jobs.map((j) => (
            <article key={j.title} className="job-card">
              {/* The whole tile is the link to the job's page; the button shows where it leads */}
              <a href={j.href} className="job-link">
                <LineIcon paths={j.icon} />
                <h2 className="job-title">{j.title}</h2>
                <p className="job-about">{j.about}</p>
                <ul className="job-tags">
                  {j.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <span className="btn btn--primary">{j.button}</span>
              </a>
            </article>
          ))}
        </div>
      ),
    },
  ];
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
  // On the careers page it stands as the page's claim instead (jobsBands).
  // On a job page it is the old site's "מס' משרה N", not shown, as on the careers page.
  const leadInHero = page.slug !== ABOUT && page.slug !== JOBS && !JOB_PAGES.has(page.slug);
  if (lead && page.slug === ABOUT) {
    const cut = rest.search(/<h2>/);
    const opening = (lead.replace(/<br>\s*/, "</p><p>") + rest.slice(0, cut)).replace(/ ([^\s<>]+[^\s]*)<\/p>/g, "&nbsp;$1</p>");
    rest = opening + rest.slice(cut);
  }

  // A job page's parts stay together as one band of tiles, apart from the form after them
  const blocks = rest.split(JOB_PAGES.has(page.slug) ? /(?=<h3>)/ : /(?=<h2>)/).filter((b) => b.trim());
  const plain = blocks.length > 6; // long documents (privacy policy) read better as one column
  const forms = page.forms as FormField[][];

  if (page.slug === AUTO_WASH) {
    return <AutoWash page={page} forms={forms} related={<><PageQuestions page={page} /><RelatedArticles slug={page.slug} /></>} formId={FORM_ID} />;
  }
  if (page.slug === CONTACT) {
    return <ContactStage page={page} titleHtml={h1?.[1] ?? page.crumb} blocks={blocks} forms={forms} />;
  }

  const sections: Band[] = [];
  const add = (key: string, html: string, className?: string) => {
    if (service) sections.push(...serviceBands(html, page));
    else if (JOB_PAGES.has(page.slug)) sections.push(...jobBands(html, page.slug));
    else sections.push({ className, node: <Blocks key={key} html={html} page={page} /> });
  };
  blocks.forEach((block, i) => {
    const own = page.slug === MAINT ? maintenanceBand(block, page, `${i}`) : page.slug === DEV ? developmentBands(block, blocks) : page.slug === JOBS ? jobsBands(block, lead) : null;
    if (own) {
      sections.push(...(Array.isArray(own) ? own : [own]));
      return;
    }
    // The company page opens as the maintenance and development pages do: its first sentence large on
    // one side, the second beside it (no button: the one under the founders leads to the form).
    if (page.slug === ABOUT && i === 0 && !block.includes("<h2>")) {
      const open = block.trim().match(/^(<p>[\s\S]*?<\/p>)\s*(<p>[\s\S]*?<\/p>)$/);
      if (!open) throw new Error("Company page: the two opening sentences not found in the converted page");
      sections.push({
        className: "about-open",
        node: (
          <div className="claim-grid reveal">
            <div className="claim-large about-open-claim" dangerouslySetInnerHTML={{ __html: open[1] }} />
            {/* "כך הלקוח מקבל שקט..." starts a line of its own (asked for by the client, 03.12.2026); the
                sentence before it keeps its last three words together, so none is left alone on a line */}
            <div className="prose" dangerouslySetInnerHTML={{ __html: open[2].replace(/\s+(\S+)\s+(\S+)\.\s+כך /, "&nbsp;$1&nbsp;$2.<br>כך ") }} />
          </div>
        ),
      });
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
              <a href={`#${FORM_ID}`} className="btn btn--primary">
                מוזמנים להתייעץ איתנו
              </a>
            </p>
          </>
        ),
      });
      block = block.replace(/<div class="media-row"[\s\S]*?<\/div>/, "");
      // The section's first sentence stands on its own as the page's claim, set large (.about-claim).
      block = block.replace(/<p>([^<]*?\.)\s+/, '<p class="about-claim">$1</p><p>');
      // and "סאן פאוור הוקמה כדי לסגור את הפער", its answer, closes it as a line in bold (.pull-line)
      if (!block.includes("<p>סאן פאוור הוקמה")) throw new Error("Company page: the answer in 'למה אנחנו כאן' not found");
      block = block.replace("<p>סאן פאוור הוקמה", '<p class="pull-line">סאן פאוור הוקמה');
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
            <div className="about-pair-tile reveal">
              <LineIcon paths={ABOUT_ICONS.vision} />
              <div className="prose" dangerouslySetInnerHTML={{ __html: block }} />
            </div>
            {unique && (
              <div className="about-pair-tile reveal">
                <LineIcon paths={ABOUT_ICONS.unique} />
                <div className="prose" dangerouslySetInnerHTML={{ __html: uniqueText(unique) }} />
              </div>
            )}
          </div>
        ),
      });
      return;
    }
    if (page.slug === ABOUT && block.includes(UNIQUE)) {
      block = block.slice(uniqueText(block).length).replace(/<div class="media-row"[\s\S]*?<\/div>/, "");
      if (!block.trim()) return;
    }
    // The rental model joins the partnership model's section; what follows it (the form) stays here
    if (page.slug === DEV && block.includes(DEV_RENTAL)) block = block.slice(devModel(block).length);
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
    // The pages in CONTACT_STAGE (the company page among them) close on the form with WhatsApp
    // ("צרו קשר") and the email under its heading, for those who would rather write, laid out like the client's reference
    // (gscapital.co.il/contact): the text on the light page, the form as a glass card on a field
    // photo cut on a slant.
    const withLines = !!stage;
    sections.push({ className: stage ? "service-contact" : undefined, node: (
      <div key={`${i}-form`} className="form-band" data-band="form" id={form[1] === "0" ? FORM_ID : undefined}>
        {withLines ? (
          <div className="form-band-side">
            <div className="prose" dangerouslySetInnerHTML={{ __html: side }} />
            <ul className="contact-lines">
              {whatsapp && (
                <li>
                  <a href={whatsappFor(page.slug)} target="_blank" rel="noopener noreferrer">
                    <span className="contact-line-value">צרו קשר</span>
                  </a>
                </li>
              )}
              {email && (
                <li>
                  <a href={email.href}>
                    <bdi className="contact-line-value" dir="ltr">
                      {email.text}
                    </bdi>
                  </a>
                </li>
              )}
            </ul>
          </div>
        ) : (
          <div className="form-band-side prose" dangerouslySetInnerHTML={{ __html: side }} />
        )}
        {stage ? (
          <div className="form-stage">
            <MediaImg className="form-stage-photo" src={stage.src} srcSet={stage.srcSet} sizes="(min-width: 56rem) 50vw, 100vw" alt="" width={stage.width} height={stage.height} loading="lazy" decoding="async" style={stage.focus ? { objectPosition: stage.focus } : undefined} />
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
    sections.unshift({ className: "stats-band", node: <StatsBand stats={home.stats as Stat[]} /> });
  }

  return (
    <main id="main" className={plain ? "inner inner--plain" : service ? "inner inner--service" : page.slug === ABOUT ? "inner inner--about" : page.slug === MAINT ? "inner inner--maint" : page.slug === DEV ? "inner inner--dev" : page.slug === JOBS ? "inner inner--jobs" : JOB_PAGES.has(page.slug) ? "inner inner--job" : "inner"}>
      <PageHero
        titleHtml={h1?.[1] ?? page.crumb}
        lead={lead && leadInHero ? <div dangerouslySetInnerHTML={{ __html: lead }} /> : undefined}
        // "לא קבלן שטיפות | שותף תפעולי..." on two lines: the bar breaks the line, and stays in the
        // heading for readers and search engines, hidden on screen.
        statementHtml={opening?.[1].replace(/\s*\|\s*/, '<span class="visually-hidden"> | </span><br>')}
        image={HERO[page.slug]}
        film={service}
        banner={BANNER.has(page.slug)}
        arc={ARC.has(page.slug)}
      />
      {sections.map((s, i) => {
        const lift = i === 0 && ARC.has(page.slug) && !JOB_PAGES.has(page.slug);
        const cls = ["page-section", s.className, lift && "hero-lift"].filter(Boolean).join(" ");
        return (
          <section key={i} className={cls}>
            <div className="container-x">{lift ? <div className="hero-card">{s.node}</div> : s.node}</div>
          </section>
        );
      })}
      {/* On the maintenance and development pages, centred like the rest of the page */}
      <PageQuestions page={page} center={page.slug === MAINT || page.slug === DEV} />
      <RelatedArticles slug={page.slug} center={page.slug === MAINT || page.slug === DEV} />
      {service && forms.length > 0 && <FormJump target={FORM_ID} label={FORM_CTA} />}
    </main>
  );
}
