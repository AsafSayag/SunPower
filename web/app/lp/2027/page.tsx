import type { Metadata } from "next";
import DaysUntil from "@/components/DaysUntil";
import LeadForm from "@/components/LeadForm";
import PageHero from "@/components/PageHero";
import QuestionAccordion from "@/components/QuestionAccordion";
import { AUTHOR } from "@/content/knowledge";
import { CAMPAIGN_2027 } from "@/lib/campaign";
import type { FormField } from "@/lib/forms";

/* The landing page of the paid campaign on the 2027 change to the rooftop solar tariff (supplied
   by Asaf as a finished page, 13.12.2026; the text is theirs, the layout is the site's).
   Visitors reach it only from the ad: it is not in the menu, the footer or the sitemaps, and it is
   never open to search engines, whatever the environment. Styled in globals.css (.lp-*). */

const TITLE = "התעריף לגגות סולאריים יורד. הגג שלכם עדיין יכול להרוויח.";
const DESCRIPTION =
  "מ-1.1.2027 רשות החשמל מורידה את התשלום לגגות סולאריים חדשים. מה משתנה, מה עושים עכשיו, ובדיקת כדאיות לגג שלכם בחינם.";

export const metadata: Metadata = {
  title: { absolute: `${TITLE} - SunPower` },
  description: DESCRIPTION,
  robots: "noindex, nofollow",
  openGraph: { type: "website", locale: "he_IL", siteName: "SunPower", title: TITLE, description: DESCRIPTION, images: [{ url: "https://sun-power.co.il/share/home.jpg" }] },
};

const WHATSAPP = "https://wa.me/972535554638";
const FORM_ID = "lead";

const CARDS = [
  {
    title: "גגות ביתיים",
    who: "עד 15 קילוואט",
    figure: "48 ← כ-43 אג'",
    points: ["ירידה של כ-5% בשנה עד 2030, כ-20% במצטבר", "הסכם קצר יותר, עד 2047 בערך", "חלק מהתעריף צמוד לדולר"],
  },
  {
    title: "גגות מסחריים",
    who: "מפעלים, מחסנים, לולים ורפתות",
    figure: '630 ← 300 קו"ט',
    points: ["התקרה לתעריף מובטח יורדת עד 2030", "מעל התקרה: מכירה לספק פרטי בתנאי שוק", "הפרמיה האורבנית (6 אג') רק עד 2037"],
  },
  {
    title: "אגירה",
    who: "סוללות למערכת סולארית",
    figure: "עד 31.12.2026",
    points: ["תעריף משלים רק למי שקיבל תשובת חברת החשמל לפני 2027", "אחר כך: חיסכון בערב ומכירה בשעות היקרות", "כדאיות שנבדקת לכל נכס בנפרד"],
  },
];

const STEPS = [
  "בדקו אם עוד אפשר להגיש בקשת חיבור עד 31.12.2026.",
  "אם לא, בנו את התחשיב לפי תעריף 2027 ולא לפי התעריף של היום.",
  "גג מעל 300 קילוואט? בקשו גם תחשיב למכירה בשוק.",
  "בדקו אגירה לפי הצריכה בערב, בלי להתבסס על התעריף המשלים.",
  "הכניסו לתוכנית תחזוקה ושטיפה קבועות. בתעריף נמוך יותר, כל אחוז תפוקה חשוב.",
];

const MODELS = [
  { title: "שכירות גג", text: "הכנסה קבועה, בלי השקעה ובלי אחריות תפעולית" },
  { title: "שותפות יזמית", text: "השקעה ורווחים משותפים לפי מבנה מוסכם" },
];

const FIELDS: FormField[] = [
  { type: "text", label: "שם מלא", required: true },
  { type: "tel", label: "טלפון", required: true },
  { type: "select", label: "סוג הנכס", placeholder: "בחרו סוג נכס", options: ["מפעל / מבנה תעשייה", "מחסן / לוגיסטיקה", "לול / רפת / מבנה חקלאי", "מבנה מסחרי", "בית פרטי"] },
  { type: "text", label: 'שטח גג משוער (מ"ר)', placeholder: "לדוגמה 2,000" },
  { type: "select", label: "מה מעניין אתכם?", placeholder: "בחרו נושא", options: ["שכירות גג", "שותפות יזמית", "הקמה עצמית", "אגירה למערכת קיימת", "עוד לא יודע, רוצה ייעוץ"] },
  { type: "acceptance", label: "", consent: "אני מאשר/ת ש-SunPower תיצור איתי קשר לגבי הפנייה" },
  { type: "submit", label: "קבלו בדיקת כדאיות" },
];

const QUESTIONS = [
  {
    id: "worth-it",
    question: "עדיין משתלם להקים מערכת סולארית ב-2027?",
    answer: "כן, אבל המרווח קטן יותר. התעריף לגגות חדשים יורד בכ-5% בשנה עד 2030, ולכן חשוב לבנות את המודל לפי התנאים החדשים ולשמור על תפוקה מלאה לאורך כל חיי המערכת.",
  },
  {
    id: "existing",
    question: "מה קורה למי שכבר יש לו מערכת?",
    answer: "מערכת שכבר מחוברת ממשיכה לפי ההסכם שנחתם. ההפחתות חלות רק על בקשות חיבור חדשות מ-1.1.2027.",
  },
  {
    id: "no-budget",
    question: "יש לי גג גדול ואין לי זמן או תקציב להשקיע. מה האפשרויות?",
    answer: "אפשר להשכיר את הגג לטווח ארוך: היזם מקים ומתחזק את המערכת, ובעל הנכס מקבל תשלום קבוע בלי השקעה ובלי אחריות תפעולית. אפשרות אחרת היא שותפות, שבה ההשקעה והרווחים מתחלקים לפי מבנה מוסכם.",
  },
  {
    id: "storage",
    question: "האם כדאי להוסיף אגירה?",
    answer: "התעריף המשלים לאגירה נשאר רק למי שקיבל תשובה מחברת החשמל לפני 1.1.2027. אחרי זה הכדאיות תלויה בעיקר בצריכה בערב ובמכירה בשעות שבהן החשמל יקר יותר. זה נבדק לכל נכס בנפרד.",
  },
  {
    id: "final",
    question: "ההחלטה כבר סופית?",
    answer: "נכון לדצמבר 2026 מדובר בטיוטה של רשות החשמל. ההערות לשימוע נסגרו ב-17.11.2026, והפרטים הסופיים עוד עשויים להשתנות.",
  },
];

const SOURCES = [
  { title: "השימוע של רשות החשמל (PDF)", url: "https://www.gov.il/BlobFolder/rfp/shim_asdara_namuch_19102026/he/Files_Shimuah_shim_asdara_namuch_malle.pdf" },
  { title: "הודעת דחיית השימוע", url: "https://www.gov.il/BlobFolder/rfp/shim_asdara_namuch_19102026/he/Files_Shimuah_dehia_shim_mangenon_17112026.pdf" },
  { title: "גלובס", url: "https://www.globes.co.il/news/article.aspx?did=1001560082" },
  { title: 'ביזפורטל: התקרה ל-300 קו"ט', url: "https://www.bizportal.co.il/energy/news/article/20047896" },
  { title: "ביזפורטל: הפרמיה האורבנית", url: "https://www.bizportal.co.il/general/news/article/20049538" },
];

export default function Campaign2027() {
  return (
    <main id="main" className="inner lp">
      <PageHero
        title={TITLE}
        image={{ name: "dev-rooftop-park", jpg: 1672, alt: "מערכת סולארית על גג של מבנה תעשייה, צילום אווירי", focus: "50% 45%" }}
        meta={
          <>
            <span className="lp-tag">עדכון רגולציה · 2027</span> {AUTHOR} · <time dateTime="2026-12-10">10 בדצמבר 2026</time>
          </>
        }
        lead={
          <p>
            מ-1.1.2027 רשות החשמל מורידה את התשלום לגגות סולאריים חדשים, מקצרת את תקופת ההסכם ומעבירה גגות גדולים בהדרגה
            לשוק. מי שכבר מייצר לא נפגע. מי שעוד לא הקים, צריך לתכנן אחרת.
          </p>
        }
        actions={
          <>
            <a href={`#${FORM_ID}`} className="btn btn--primary">
              קבלו בדיקת כדאיות
            </a>
            <DaysUntil date="2027-01-01" label="ימים עד 1 בינואר 2027" />
          </>
        }
      />

      <section className="page-section" aria-label="מה משתנה ב-2027">
        <div className="container-x">
          <ul className="lp-three">
            {CARDS.map((c) => (
              <li key={c.title} className="card">
                <h2 className="h3">{c.title}</h2>
                <p className="lp-who">{c.who}</p>
                <p className="lp-figure">{c.figure}</p>
                <ul className="lp-checks">
                  {c.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page-section" aria-labelledby="lp-now">
        <div className="container-x">
          <h2 id="lp-now" className="h2 heading-accent">
            מה עושים עכשיו?
          </h2>
          <div className="lp-do">
            <div className="card">
              <h3 className="h3">בעלי נכסים שעוד לא הקימו</h3>
              <ol>
                {STEPS.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
            </div>
            <div className="card lp-alt">
              <h3 className="h3">אין זמן, תקציב או ראש לזה?</h3>
              <p>SunPower מקימה ומנהלת מערכות על גגות של בעלי נכסים, מהבדיקה ועד תפעול ל-25 שנה.</p>
              <ul className="lp-models">
                {MODELS.map((m) => (
                  <li key={m.title}>
                    <b>{m.title}</b>
                    <span>{m.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="page-section" id={FORM_ID} aria-labelledby="lp-lead">
        <div className="container-x">
          <div className="lp-lead">
            <div className="prose">
              <h2 id="lp-lead">בדיקת כדאיות לגג שלכם, בחינם</h2>
              <p>השאירו פרטים ונבדק מה הגג שלכם יכול להכניס לפי התנאים של 2027: הקמה עצמית, שכירות, שותפות או הוספת אגירה.</p>
              <p>
                מעדיפים לדבר?{" "}
                <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="lp-whatsapp">
                  וואטסאפ <span dir="ltr">053-555-4638</span>
                </a>
              </p>
            </div>
            <div className="form-card">
              <LeadForm fields={FIELDS} page={CAMPAIGN_2027.page} />
            </div>
          </div>
        </div>
      </section>

      <section className="page-section" aria-labelledby="lp-questions">
        <div className="container-x">
          <h2 id="lp-questions" className="h2 heading-accent">
            שאלות נפוצות
          </h2>
          <QuestionAccordion items={QUESTIONS.map((q) => ({ id: q.id, question: q.question, answer: <p>{q.answer}</p> }))} />
          <ul className="lp-sources">
            {SOURCES.map((s) => (
              <li key={s.url}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
          <p className="lp-disclaimer">מבוסס על טיוטת החלטה של רשות החשמל, נכון לדצמבר 2026. הפרטים הסופיים עשויים להשתנות. אין לראות באמור ייעוץ פיננסי.</p>
        </div>
      </section>
    </main>
  );
}
