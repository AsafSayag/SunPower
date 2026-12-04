import Link from "next/link";
import { articles, questions, terms } from "@/content/knowledge";
import PageHero from "@/components/PageHero";
import QuestionAccordion from "@/components/QuestionAccordion";
import RichText from "@/components/RichText";
import Picture from "@/components/Picture";
import CardCarousel from "@/components/CardCarousel";
import ProjectsMap from "@/components/home/ProjectsMap";
import JsonLd from "@/components/JsonLd";
import { absolute, articlePath, breadcrumbLd, GLOSSARY, graph, KNOWLEDGE, ORG, QUESTIONS, termPath } from "@/lib/knowledge";
import { knowledgeMetadata } from "@/lib/knowledgeMeta";

const TITLE = "מרכז הידע: שטיפה, תחזוקה וניהול של מערכות סולאריות";
const DESCRIPTION =
  "מאמרים, שאלות ותשובות ומילון מונחים על שטיפה, תחזוקה, ניטור והשכרת גגות למערכות סולאריות, מהניסיון של צוות סאן פאוור בשטח.";

export const metadata = knowledgeMetadata({ title: TITLE, description: DESCRIPTION, path: KNOWLEDGE });

export default function KnowledgeHub() {
  const ld = graph(
    {
      "@type": "CollectionPage",
      "@id": `${absolute(KNOWLEDGE)}#page`,
      name: TITLE,
      description: DESCRIPTION,
      url: absolute(KNOWLEDGE),
      inLanguage: "he-IL",
      publisher: ORG,
      hasPart: articles.map((a) => ({ "@type": "Article", headline: a.title, url: absolute(articlePath(a.slug)) })),
    },
    {
      "@type": "Service",
      name: "ניהול, תחזוקה ושטיפה של מערכות סולאריות",
      provider: ORG,
      areaServed: { "@type": "Country", name: "ישראל" },
    },
    breadcrumbLd([{ name: "מרכז הידע", path: KNOWLEDGE }]),
  );

  return (
    <main id="main" className="inner knowledge knowledge-hub">
      <JsonLd data={ld} />
      <PageHero
        banner
        arc
        title="מרכז הידע"
        // A technician on a rooftop system reading its output on a tablet (supplied by the client, 03.12.2026)
        image={{ name: "knowledge-monitor", jpg: 1671, alt: "טכנאי סאן פאוור בקסדה ורתמת בטיחות בודק בטאבלט את נתוני הייצור של מערכת סולארית על גג", focus: "30% 30%" }}
        lead={
          <p>
            כל מה שבעלי נכסים ומנהלי מערכות צריכים לדעת על שטיפה, תחזוקה וניהול של&nbsp;מערכות סולאריות, בשפה פשוטה
            ומהניסיון שלנו בשטח.
          </p>
        }
      />

      {/* A white card that rises over the hero's arc: the way into the three parts of the page */}
      <nav className="hub-jump hero-lift" aria-label="בעמוד הזה">
        <div className="container-x">
          <ul>
            <li>
              <a href="#hub-articles">
                <strong>{articles.length}</strong> מאמרים
              </a>
            </li>
            <li>
              <a href="#hub-questions">
                <strong>{questions.length}</strong> שאלות ותשובות
              </a>
            </li>
            <li>
              <a href="#hub-glossary">
                <strong>{terms.length}</strong> מונחים במילון
              </a>
            </li>
          </ul>
        </div>
      </nav>

      <section className="page-section" aria-labelledby="hub-articles">
        <div className="container-x">
          <h2 id="hub-articles" className="h2 heading-accent heading-accent--center">
            מאמרים
          </h2>
          <CardCarousel label="מאמרים">
            {articles.map((a) => (
              <li key={a.slug} className="card">
                <div className="card-media">
                  <Picture
                    image={{ src: a.image, alt: "", width: 1500, height: 1000, srcset: [640, 828, 1200].map((w) => `/_next/image/?url=${encodeURIComponent(a.image)}&w=${w}&q=75 ${w}w`).join(", ") }}
                    sizes="(max-width: 48rem) 100vw, 33vw"
                  />
                </div>
                <h3 className="h3">
                  <Link href={articlePath(a.slug)}>{a.title}</Link>
                </h3>
                <p>{a.description}</p>
              </li>
            ))}
          </CardCarousel>
        </div>
      </section>

      <section className="page-section" aria-labelledby="hub-questions">
        <div className="container-x">
        <h2 id="hub-questions" className="h2 heading-accent heading-accent--center">
          שאלות ותשובות
        </h2>
        <QuestionAccordion
          items={questions.map((q) => ({
            id: q.id,
            question: q.question,
            answer: q.answer.map((p, i) => (
              <p key={i}>
                <RichText text={p} />
              </p>
            )),
          }))}
        />
        <p className="section-foot">
          <Link href={QUESTIONS} className="link-arrow">
            לכל השאלות והתשובות
          </Link>
        </p>
        </div>
      </section>

      <section className="page-section" aria-labelledby="hub-glossary">
        <div className="container-x">
        <h2 id="hub-glossary" className="h2 heading-accent heading-accent--center">
          מילון מונחים
        </h2>
        <p className="section-intro">הסברים קצרים למונחים המקצועיים שחוזרים בכל שיחה על מערכות סולאריות.</p>
        <ul className="term-chips">
          {terms.map((t) => (
            <li key={t.id}>
              <Link href={termPath(t.id)}>{t.term}</Link>
            </li>
          ))}
        </ul>
        <p className="section-foot">
          <Link href={GLOSSARY} className="link-arrow">
            למילון המלא
          </Link>
        </p>
        </div>
      </section>

      {/* The coverage, the same section as on the home page: text and photos on a light tile, the map on the light side */}
      <section className="section pmap-band">
        <div className="container-x">
          <ProjectsMap />
        </div>
      </section>
    </main>
  );
}
