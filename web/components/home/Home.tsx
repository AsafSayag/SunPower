import Link from "next/link";
import LeadForm from "@/components/LeadForm";
import StatsBand, { type Stat } from "@/components/StatsBand";
import Picture from "@/components/Picture";
import CardCarousel from "@/components/CardCarousel";
import AboutStory from "@/components/home/AboutStory";
import BeforeAfter from "@/components/home/BeforeAfter";
import HeroVideo from "@/components/home/HeroVideo";
import LogoCarousel from "@/components/home/LogoCarousel";
import ProjectsMap from "@/components/home/ProjectsMap";
import SafetyFilm from "@/components/home/SafetyFilm";
import ServicePanels from "@/components/home/ServicePanels";
import SafetyPoints,{ type SafetyPoint } from "@/components/home/SafetyPoints";
import SolarPanel3d from "@/components/home/SolarPanel3d";
import WhySteps from "@/components/home/WhySteps";
import { clientLogos } from "@/content/clients";
import { moreTestimonials, type Testimonial } from "@/content/testimonials";
import type { FormField } from "@/lib/forms";
import { footerGroups, headerContact, home as data, type Img } from "@/lib/site";

// The three commitments named in the safety sentence of the old site, each with its sign and the
// text that opens under it (supplied by the client, 30.11.2026).
const SAFETY_POINTS: SafetyPoint[] = [
  {
    label: "צוות בטיחות פנימי",
    icon: "M12 3l7 3v5c0 4.5-2.9 8.3-7 10-4.1-1.7-7-5.5-7-10V6l7-3z M9 11.5l2.2 2.2L15.2 9.7",
    text: [
      "צוות ייעודי מטעם החברה מלווה את העבודה בשטח, מבצע הדרכות שוטפות ומוודא עמידה בכל תקני הבטיחות.",
      "כך כל עבודה מתבצעת בפיקוח צמוד, ללא פשרות על בטיחות העובדים והמתקן.",
    ],
  },
  {
    label: "תיעוד מתמיד",
    icon: "M9 4h6l1 2h3v14H5V6h3l1-2z M9 12l2 2 4-4 M9 17h6",
    text: [
      "כל שטיפה מתועדת בתמונות לפני ואחרי, כולל תאריך, שעה ופרטי האתר.",
      "הדוחות זמינים לכם בכל רגע, כך שתמיד תדעו מה נעשה ומתי.",
    ],
  },
  {
    label: "נהלי עבודה בגובה",
    icon: "M5 15.5a7 7 0 0 1 14 0 M3 15.5h18v2.5H3z M10 8.8V6.5h4v2.3",
    text: [
      "כל העובדים מוסמכים לעבודה בגובה ועובדים עם ציוד מיגון ועיגון תקני.",
      "אנחנו פועלים לפי נהלים מסודרים שמגנים על העובדים ועל המבנה.",
    ],
  },
];

// The reviews are the clients' own words, not quotations: shown without the quote marks they were written with.
const unquote = (text: string) => text.trim().replace(/^["״“”]+|["״“”]+$/g, "").trim();

export default function Home({ fields }: { fields: FormField[] }) {
  const home = data!;
  const wa = headerContact.find((l) => l.href.includes("wa.me"));
  // Beside the form: the office phone (the site's main number, as in the header contacts) and the email.
  const office = headerContact.find((l) => l.href.startsWith("tel:"));
  const email = footerGroups[0]?.links.find((l) => l.href.startsWith("mailto:"));
  // The old site's testimonials, then the ones the client added (content/testimonials.ts)
  const testimonials: Testimonial[] = [...(home.clients.testimonials as Testimonial[]), ...moreTestimonials];
  const lines = [office, email].filter((l) => l !== undefined).map((l) => ({ href: l.href, value: l.text, name: null as string | null }));

  return (
    <main id="main">
      <HeroVideo />
      <section className="hero" id="intro">
        <div className="container-x hero-grid">
          <div>
            <h1 className="h1 reveal-immediate">{home.h1}</h1>
            <p className="hero-tagline reveal-immediate">{home.tagline}</p>
            <div className="hero-cta reveal-immediate">
              <a href="#contact" className="btn btn--primary">
                צור קשר
              </a>
              {wa && (
                <a href={wa.href} className="btn" target="_blank" rel="noopener noreferrer">
                  כתבו לנו בוואטסאפ
                </a>
              )}
            </div>
          </div>
          <div className="hero-panel">
            <SolarPanel3d stats={home.stats} />
          </div>
        </div>
      </section>

      {/* Client logos right after the opening, before the company introduces itself */}
      <section className="section">
        <div className="container-x">
          <div className="section-head section-head--center reveal">
            <h2 className="h2 heading-accent heading-accent--center">{home.clients.title}</h2>
          </div>
          <LogoCarousel logos={clientLogos} label={home.clients.title} />
        </div>
      </section>

      <section className="section surface-alt">
        <AboutStory title={home.about.title} paragraphs={home.about.paragraphs} cta={home.about.cta} />
      </section>

      <ServicePanels />

      <WhySteps title={home.why.title} items={home.why.items} />

      <section className="safety-film" aria-labelledby="safety-title">
        <SafetyFilm />
        <div className="container-x">
          <div className="safety-body">
            <h2 id="safety-title" className="h2 heading-accent reveal">
              {home.safety.title}
            </h2>
            <p className="reveal">{home.safety.text}</p>
            <SafetyPoints points={SAFETY_POINTS} />
          </div>
        </div>
      </section>

      <section className="section ba-section surface-alt">
        <BeforeAfter before={home.gallery[0].before as Img} after={home.gallery[0].after as Img} heading="שטיפת מאגר ענות" />
        <div className="container-x">
          <p className="section-foot">
            <Link href={home.why.cta.href} className="btn">
              {home.why.cta.text}
            </Link>
          </p>
        </div>
      </section>

      {/* The company's figures, all four at once, after one project shown in full: they tell that
          it was no one-off. The same figures as on the turning panel above; each counts up once
          as it comes into view (Motion.tsx, data-countup). */}
      <div className="section stats-band">
        <div className="container-x">
          <StatsBand stats={home.stats as Stat[]} />
        </div>
      </div>

      <section className="section">
        <div className="container-x">
          <div className="section-head section-head--center reveal">
            <h2 className="h2 heading-accent heading-accent--center">מה הלקוחות שלנו מספרים</h2>
          </div>
          <CardCarousel label="מה הלקוחות שלנו מספרים" className="quote-carousel">
            {testimonials.map((t) => (
              <li key={t.name}>
                <figure className="card quote">
                  <blockquote>{unquote(t.quote)}</blockquote>
                  <figcaption>
                    {t.image ? (
                      <Picture image={{ ...t.image, alt: "" }} sizes="52px" className={t.image.width > t.image.height ? "quote-logo--wide" : undefined} />
                    ) : (
                      <span className="quote-logo--initials" aria-hidden="true" lang="en">
                        {t.initials}
                      </span>
                    )}
                    <div>
                      <div className="quote-name">{t.name}</div>
                      <div className="quote-role">{t.role}</div>
                    </div>
                  </figcaption>
                </figure>
              </li>
            ))}
          </CardCarousel>
        </div>
      </section>

      {/* The coverage: text and photos on navy (half the band on a wide screen), the map on the light side */}
      <section className="section pmap-band">
        <div className="container-x">
          <ProjectsMap />
        </div>
      </section>

      <section className="section surface-alt footer-overlap" id="contact">
        <div className="container-x contact-grid">
          <div className="contact-side reveal">
            <h2 className="h2 heading-accent heading-accent--center">צור קשר</h2>
            <ul className="contact-lines">
              {lines.map((l) => (
                <li key={l.href}>
                  <a href={l.href}>
                    {l.name && <span className="contact-line-name">{l.name}</span>}
                    <bdi className="contact-line-value" dir="ltr">
                      {l.value}
                    </bdi>
                  </a>
                </li>
              ))}
            </ul>
            {/* Straight to the calculator on the washing page (WashCalculator.tsx, #wash-calc), not to that page's top */}
            <Link href={`${home.contact.calc.href}#wash-calc`} className="btn btn--arrow">
              {home.contact.calc.text}
            </Link>
          </div>
          <div className="form-card reveal">
            <LeadForm fields={fields} page="דף הבית" />
          </div>
        </div>
      </section>
    </main>
  );
}
