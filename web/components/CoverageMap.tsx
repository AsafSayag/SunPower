import { projectSites, regions } from "@/content/knowledge";
import { DEAD_SEA, KINNERET, OUTLINE, smooth as smoothPath } from "@/lib/israelMap";

const OFFICE = { lon: 34.79, lat: 31.96 }; // Rishon LeZion: the routes on the map start here

export const COVERAGE_TITLE = "פריסה ארצית: מהגליל ועד אילת";
export const COVERAGE_TEXT =
  "צוותי סאן פאוור פועלים בכל הארץ. אנחנו מנהלים, מתחזקים ושוטפים מערכות סולאריות על גגות, על הקרקע, על מאגרי מים ועל דפנות מאגרים, בכל אזור שבו הלקוחות שלנו מחזיקים מערכות.";

const SCALE = 150;
const LABELS = 176; // room on the sea side for region names
const x = (lon: number) => LABELS + (lon - 34.2) * 0.853 * SCALE;
const y = (lat: number) => 18 + (33.35 - lat) * SCALE;
const W = Math.ceil(x(35.95)) + 14;
const H = Math.ceil(y(29.45)) + 22;

const smooth = (points: [number, number][]) => smoothPath(points, x, y);

/** A bowed line from the office to a region, like a route drawn on a map. */
function route(lon: number, lat: number) {
  const [x1, y1, x2, y2] = [x(OFFICE.lon), y(OFFICE.lat), x(lon), y(lat)];
  const bow = Math.hypot(x2 - x1, y2 - y1) * 0.22;
  const nx = -(y2 - y1);
  const ny = x2 - x1;
  const len = Math.hypot(nx, ny) || 1;
  const side = y2 < y1 ? -1 : 1; // bow toward the sea on the way north, inland on the way south
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}Q${((x1 + x2) / 2 + (nx / len) * bow * side).toFixed(1)} ${((y1 + y2) / 2 + (ny / len) * bow * side).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/** The country map with the service regions, beside its text (the knowledge centre). With
    `regionList={false}` the row of region names under the text is left out (the map names the
    regions itself). The section's heading and text are shared with the home page's map (ProjectsMap). */
export default function CoverageMap({ headingLevel = 2, regionList = true }: { headingLevel?: 2 | 3; regionList?: boolean }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const land = smooth(OUTLINE);

  return (
    <div className="coverage">
      <div className="coverage-text">
        <Heading id="coverage-title" className="h2 heading-accent">{COVERAGE_TITLE}</Heading>
        <p>{COVERAGE_TEXT}</p>
        {regionList && (
          <ul className="coverage-regions">
            {regions.map((r) => (
              <li key={r.name}>{r.name}</li>
            ))}
          </ul>
        )}
        <p className="coverage-sites">
          בין האתרים שבהם עבדנו: {projectSites.map((s) => s.name).join(", ")}.
        </p>
      </div>
      <svg
        className="coverage-map"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="מפת ישראל עם אזורי השירות של סאן פאוור, מהגליל והגולן בצפון ועד הערבה ואילת בדרום"
      >
        <defs>
          <linearGradient id="coverage-fill" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#4a6f9c" />
            <stop offset="0.55" stopColor="#30486c" />
            <stop offset="1" stopColor="#22385a" />
          </linearGradient>
          <radialGradient id="coverage-light" cx="0.35" cy="0.3" r="0.75">
            <stop offset="0" stopColor="#8fc1ef" stopOpacity="0.22" />
            <stop offset="1" stopColor="#8fc1ef" stopOpacity="0" />
          </radialGradient>
          <filter id="coverage-glow" x="-30%" y="-10%" width="160%" height="120%">
            <feGaussianBlur stdDeviation="5" />
          </filter>
          <clipPath id="coverage-clip">
            <path d={land} />
          </clipPath>
        </defs>

        {/* The land as a raised slab: a glow, a shadow under it, the surface, then its lit edge. */}
        <path d={land} className="coverage-aura" filter="url(#coverage-glow)" />
        <path d={land} className="coverage-slab" transform="translate(6 11)" />
        <path d={land} className="coverage-land" />
        <path d={land} className="coverage-shine" />
        <g clipPath="url(#coverage-clip)" className="coverage-water">
          <path d={smooth(DEAD_SEA)} />
          <ellipse cx={x(KINNERET.lon)} cy={y(KINNERET.lat)} rx="8.5" ry="15.5" />
        </g>
        <path d={land} className="coverage-outline" pathLength={1} />

        {/* Routes from the office to every region, with a current running along them. */}
        <g className="coverage-routes">
          {regions.map((r) => (
            <path key={r.name} d={route(r.lon, r.lat)} pathLength={1} />
          ))}
        </g>

        {projectSites.map((s) => (
          <circle key={s.name} cx={x(s.lon)} cy={y(s.lat)} r="2.6" className="coverage-site">
            <title>{s.name}</title>
          </circle>
        ))}

        <g className="coverage-pins">
          {regions.map((r, i) => (
            <g key={r.name} className="coverage-pin" style={{ "--i": i } as React.CSSProperties}>
              <line x1={LABELS - 12} y1={y(r.lat)} x2={x(r.lon) - 9} y2={y(r.lat)} className="coverage-leader" />
              <circle cx={LABELS - 12} cy={y(r.lat)} r="2" className="coverage-leader-end" />
              <circle cx={x(r.lon)} cy={y(r.lat)} r="7" className="coverage-ring" />
              <circle cx={x(r.lon)} cy={y(r.lat)} r="7" className="coverage-ring coverage-ring--late" />
              <circle cx={x(r.lon)} cy={y(r.lat)} r="6.5" className="coverage-dot" />
              <circle cx={x(r.lon)} cy={y(r.lat)} r="2.4" className="coverage-core" />
              <text x={LABELS - 20} y={y(r.lat) + 5} direction="rtl" textAnchor="start" className="coverage-label">
                {r.name}
              </text>
            </g>
          ))}
        </g>

        {/* The office: where the routes start */}
        <g className="coverage-office" aria-hidden="true">
          <circle cx={x(OFFICE.lon)} cy={y(OFFICE.lat)} r="9" className="coverage-office-ring" />
          <rect x={x(OFFICE.lon) - 4} y={y(OFFICE.lat) - 4} width="8" height="8" rx="1.5" transform={`rotate(45 ${x(OFFICE.lon).toFixed(1)} ${y(OFFICE.lat).toFixed(1)})`} />
        </g>
      </svg>
    </div>
  );
}
