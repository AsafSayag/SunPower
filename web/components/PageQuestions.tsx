import JsonLd from "@/components/JsonLd";
import QuestionAccordion from "@/components/QuestionAccordion";
import RichText from "@/components/RichText";
import { pageQuestions } from "@/content/knowledge";
import { graph, ORG, stripLinks } from "@/lib/knowledge";
import type { Page } from "@/lib/site";

/** What a service page tells search and answer engines beyond the converted page's own data: the
    service itself (its name and description are the page's), and the page's questions. */
function serviceLd(page: Page) {
  const questions = pageQuestions[page.slug] ?? [];
  const name = page.title.replace(/\s*-\s*SunPower$/, "");
  return graph(
    {
      "@type": "Service",
      "@id": `${page.canonical}#service`,
      name,
      serviceType: name,
      description: page.description,
      url: page.canonical,
      provider: { "@id": ORG["@id"] },
      areaServed: { "@type": "Country", name: "ישראל" },
    },
    ...(questions.length
      ? [
          {
            "@type": "FAQPage",
            "@id": `${page.canonical}#faq`,
            mainEntity: questions.map((q) => ({
              "@type": "Question",
              name: q.question,
              acceptedAnswer: { "@type": "Answer", text: q.answer.map(stripLinks).join(" ") },
            })),
          },
        ]
      : []),
  );
}

/** The questions at the foot of a service page (content/knowledge.ts, pageQuestions), in the
    knowledge centre's accordion, with the page's service and question data for search engines.
    Renders nothing on a page that has no questions. */
export default function PageQuestions({ page, center }: { page: Page; center?: boolean }) {
  const questions = pageQuestions[page.slug];
  if (!questions) return null;
  return (
    <section className={center ? "page-section page-questions page-questions--center" : "page-section page-questions"} aria-labelledby="page-questions">
      <JsonLd data={serviceLd(page)} />
      <div className="container-x">
        <h2 id="page-questions" className={center ? "h2 heading-accent heading-accent--center" : "h2 heading-accent"}>
          שאלות נפוצות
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
      </div>
    </section>
  );
}
