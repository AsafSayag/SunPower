import Link from "next/link";
import RichText from "@/components/RichText";
import type { Article, Block } from "@/content/knowledge";
import { pagePath } from "@/lib/knowledge";
import { headerContact } from "@/lib/site";

const whatsapp = headerContact.find((l) => l.href.includes("wa.me"));

/* The parts of a laid-out article (Article.body in content/knowledge.ts): charts, tables, tiles and
   checklists between the paragraphs. Plain HTML and CSS, no script: the charts are sized by a
   share (0 to 1) in a custom property. Styled in globals.css (.kb-*). */
export default function ArticleBlocks({ blocks }: { blocks: Block[] }) {
  return (
    <>
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </>
  );
}

function BlockView({ block: b }: { block: Block }) {
  switch (b.type) {
    case "h2":
      return <h2>{b.text}</h2>;
    case "p":
      return (
        <p>
          <RichText text={b.text} />
        </p>
      );
    case "list":
      return (
        <ul>
          {b.items.map((item, i) => (
            <li key={i}>
              <RichText text={item} />
            </li>
          ))}
        </ul>
      );
    case "callout":
      return (
        <div className={`kb-callout kb-callout--${b.tone}`}>
          {b.title && <h2>{b.title}</h2>}
          <p>
            <RichText text={b.text} />
          </p>
        </div>
      );
    case "table":
      return (
        <div className="kb-table">
          <table>
            <thead>
              <tr>
                {b.head.map((h) => (
                  <th key={h} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) =>
                    c === 0 ? (
                      <th key={c} scope="row">
                        {cell}
                      </th>
                    ) : (
                      // the column's name, shown beside the cell where the table is stacked (phones)
                      <td key={c} data-label={b.head[c]}>
                        {cell}
                      </td>
                    ),
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "bars":
      return (
        <figure className={`kb-chart kb-chart--${b.layout}`}>
          <h2>{b.title}</h2>
          <ul>
            {b.bars.map((bar) => (
              <li key={bar.label} data-now={bar.now || undefined} style={{ "--n": Math.round((bar.value / b.max) * 1000) / 1000 } as React.CSSProperties}>
                <span className="kb-bar">
                  <b>{bar.text}</b>
                </span>
                <span className="kb-bar-label">{bar.label}</span>
              </li>
            ))}
          </ul>
          <figcaption>{b.caption}</figcaption>
        </figure>
      );
    case "tiles":
      return (
        <ul className="kb-tiles">
          {b.items.map((t) => (
            <li key={t.label}>
              <strong>{t.value}</strong>
              <span>{t.label}</span>
            </li>
          ))}
        </ul>
      );
    case "checklists":
      return (
        <div className="kb-checklists">
          {b.groups.map((g) => (
            <div key={g.title}>
              <h3>{g.title}</h3>
              <ol>
                {g.items.map((item, i) => (
                  <li key={i}>{item}</li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      );
    case "cta":
      return (
        <div className="kb-cta">
          <h2>{b.title}</h2>
          <p>{b.text}</p>
          <div className="kb-cta-actions">
            {whatsapp && (
              <a className="btn btn--primary" href={whatsapp.href} target="_blank" rel="noopener noreferrer">
                כתבו לנו בוואטסאפ
              </a>
            )}
            <Link className="btn" href={pagePath("צרו-קשר-1")}>
              צרו קשר
            </Link>
          </div>
          <p className="kb-cta-contact">
            <a href="tel:0535554638">053-555-4638</a> · <a href="mailto:office@sun-power.co.il">office@sun-power.co.il</a>
          </p>
        </div>
      );
  }
}

/** The sources as cards: who published, what, and one line about it. */
export function SourceCards({ sources }: { sources: NonNullable<Article["sources"]> }) {
  return (
    <ul className="kb-sources">
      {sources.map((s) => (
        <li key={s.url}>
          <a href={s.url} target="_blank" rel="noopener noreferrer">
            <small>{s.publisher}</small>
            <b>{s.title}</b>
            {s.note && <span>{s.note}</span>}
          </a>
        </li>
      ))}
    </ul>
  );
}
