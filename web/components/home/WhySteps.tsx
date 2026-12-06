import StepTrack from "@/components/StepTrack";

type Item = { title: string; text: string };

/** "Why choose us": the four reasons, each under its own dot, the dots joined by one line that
    fills as they light one after the other (StepTrack). The title and the reasons are the converted text of the
    old site, unchanged. */
export default function WhySteps({ title, items }: { title: string; items: Item[] }) {
  return (
    <section className="section why-section">
      <div className="container-x">
        <div className="section-head reveal">
          <h2 className="h2 heading-accent">{title}</h2>
        </div>
        <StepTrack line>
          <ol className="why-steps">
            {items.map((item, i) => (
              <li key={item.title} className="why-step" style={{ "--i": i } as React.CSSProperties}>
                <span className="why-dot" aria-hidden="true" />
                <h3 className="h3">{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ol>
        </StepTrack>
      </div>
    </section>
  );
}
