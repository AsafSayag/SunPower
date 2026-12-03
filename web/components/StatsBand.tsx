/** One of the company's figures, as site.json gives them (home.stats). */
export type Stat = { value: string; label: string; suffix?: string; unit?: string };

/** The company's four figures in a row (two by two on phones), on the home page and the company page.
    Each counts up once as it comes into view (Motion.tsx, data-countup); styles in globals.css (.stats). */
export default function StatsBand({ stats }: { stats: Stat[] }) {
  return (
    <ul className="stats">
      {stats.map((s) => (
        <li key={s.label} className="reveal">
          <span className="stat-value">
            <span data-countup={s.value}>{s.value}</span>
            <span className="stat-mark">{s.suffix}</span>
            {s.unit && <small>{s.unit}</small>}
          </span>
          <span className="stat-label">{s.label}</span>
        </li>
      ))}
    </ul>
  );
}
