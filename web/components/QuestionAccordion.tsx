"use client";

import { useId, useState, type ReactNode } from "react";

export type QuestionItem = { id: string; question: string; answer: ReactNode };

/** Questions that open in place: a press on a question opens its answer under it and closes the
    one that was open. The answers stay in the page when closed, for search engines, but out of the
    tab order and the accessibility tree (inert). Styled in globals.css (.question-list). */
export default function QuestionAccordion({ items }: { items: QuestionItem[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const id = useId();

  return (
    <ul className="question-list">
      {items.map((q) => {
        const isOpen = open === q.id;
        const panel = `${id}-${q.id}`;
        return (
          <li key={q.id} data-open={isOpen || undefined}>
            <h3>
              <button type="button" aria-expanded={isOpen} aria-controls={panel} onClick={() => setOpen(isOpen ? null : q.id)}>
                <span>{q.question}</span>
                <span className="acc-chevron" aria-hidden="true" />
              </button>
            </h3>
            <div id={panel} className="qa-panel" inert={!isOpen}>
              <div>{q.answer}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
