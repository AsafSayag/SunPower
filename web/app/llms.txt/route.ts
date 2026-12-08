import { articles, questions, terms } from "@/content/knowledge";
import { articlePath, absolute, GLOSSARY, KNOWLEDGE, QUESTIONS } from "@/lib/knowledge";
import { pages, SITE_URL } from "@/lib/site";

/* /llms.txt: a short plain-text guide to the site for AI assistants and answer engines (the
   llmstxt.org convention), asked for by Asaf on 08.12.2026. It says who the company is and lists
   the pages with the descriptions they already carry, so nothing here is written twice: a page
   added to the site or an article added to the knowledge centre appears on its own. */

export const dynamic = "force-static";

const SERVICES = ["שטיפת-מערכות-סולאריות", "תחזוקה-כוללת1", "מערכת-שטיפה-אוטומטית", "יזמות-משותפת1"];
const COMPANY = ["אודות-החברה-1", "פרויקטים-נבחרים1", "צרו-קשר-1", "דרושים1"];

const name = (title: string) => title.replace(/\s*-\s*SunPower$/, "");

function pageLine(slug: string): string {
  const p = pages.find((x) => x.slug === slug);
  return p ? `- [${name(p.title)}](${p.canonical})${p.description ? `: ${p.description}` : ""}` : "";
}

export async function GET() {
  const home = pages.find((p) => !p.slug);
  const body = [
    "# SunPower (סאן פאוור)",
    "",
    "> סאן פאוור היא חברה ישראלית לניהול, תחזוקה ושטיפה של מערכות סולאריות, ללקוחות מסחריים ולגופים גדולים, בפריסה ארצית. לחברה גם מחלקה יזמית להקמת מערכות סולאריות בשותפות עם בעלי נכסים, ומערכת שטיפה אוטומטית למערכות ביתיות.",
    "",
    "SunPower (sun-power.co.il) is an Israeli company that washes, maintains and manages solar power systems across Israel. It is not related to the American company SunPower Corporation.",
    "",
    `- אתר: ${SITE_URL}/`,
    "- משרדים: ניר דוד 49, ראשון לציון",
    "- אימייל: office@sun-power.co.il",
    "- שפת האתר: עברית",
    home?.description ? `- ${home.description}` : "",
    "",
    "## שירותים",
    "",
    ...SERVICES.map(pageLine),
    "",
    "## מרכז הידע",
    "",
    `- [מרכז הידע](${absolute(KNOWLEDGE)}): מאמרים, שאלות ותשובות ומילון מונחים על שטיפה, תחזוקה, ניטור והשכרת גגות למערכות סולאריות.`,
    ...articles.map((a) => `- [${a.title}](${absolute(articlePath(a.slug))}): ${a.description}`),
    `- [שאלות ותשובות](${absolute(QUESTIONS)}): ${questions.map((q) => q.question).join(" ")}`,
    `- [מילון מונחים](${absolute(GLOSSARY)}): ${terms.map((t) => t.term).join(", ")}.`,
    "",
    "## החברה",
    "",
    ...COMPANY.map(pageLine),
    "",
  ]
    .filter((line, i, all) => line !== "" || all[i - 1] !== "")
    .join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=UTF-8" } });
}
