import { pages } from "@/lib/site";

/* Site leads go into the business's Airtable base "Sun-power 2.5", by the mapping Orian sent
   (7.12.2026): customer forms into the leads table, job applications into the candidates table.
   AIRTABLE_TOKEN  a personal access token with data.records:write on that base only. Set it in the
                   Vercel dashboard, never in a committed file. Without it nothing is sent. */
export const airtableConfigured = () => Boolean(process.env.AIRTABLE_TOKEN);

const BASE = "appCLoZhKKrTJ2qAY";
const LEADS = "tblE2WwKUotKwTefS"; // 🎯 לידים - לקוחות
const CANDIDATES = "tbl7HCAnlrDsIxrKb"; // 👷 מועמדים
const CV_FIELD = "קו״ח";
const TIMEOUT_MS = 10_000;

/* The job pages. "משרה" links to a record of the jobs table (💼 משרות, tblwygKOZVgrQhZDJ), so it
   takes that record's id (rec…), copied from the record's link in Airtable. A job without an id
   is saved without "משרה"; its page name is still in the email. */
const JOBS: Record<string, string | undefined> = {
  "מנהלת-משרד1": undefined,
  "צוות-שטיפת-מערכות-סולאריות1": undefined,
  "מנטר-מערכות-סולאריות": undefined,
};

type Lead = { page: string; fields: [string, string][]; file?: { name: string; data: Buffer } };
type Values = Record<string, unknown>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const label = (k: string) => k.replace(/\*/g, "").trim();
const pageName = (slug: string) => (slug === "דף הבית" ? slug : (pages.find((p) => p.slug === slug)?.crumb ?? slug));

/** Splits the form into the columns Orian named; what has no column of its own is returned as lines. */
function read(fields: [string, string][]) {
  const get = (test: (k: string) => boolean) => fields.find(([k]) => test(label(k)))?.[1];
  const first = get((k) => k === "שם פרטי");
  const last = get((k) => k === "שם משפחה");
  const name = get((k) => k === "שם מלא") ?? ([first, last].filter(Boolean).join(" ") || undefined);
  const phone = get((k) => k.includes("טלפון"));
  const emailRaw = get((k) => k.includes("מייל"));
  const email = emailRaw && EMAIL.test(emailRaw) ? emailRaw : undefined;
  const city = get((k) => k === "יישוב" || k === "עיר" || k === "אזור מגורים");
  const ageRaw = get((k) => k === "גיל");
  const age = ageRaw && /^\d{1,3}$/.test(ageRaw.replace(/\D/g, "")) ? Number(ageRaw.replace(/\D/g, "")) : undefined;
  const used = new Set(["שם מלא", "שם פרטי", "שם משפחה", "יישוב", "עיר", "אזור מגורים", "גיל"]);
  const rest = fields
    .filter(([k, v]) => {
      const l = label(k);
      if (used.has(l) || l.includes("טלפון")) return false;
      if (l.includes("מייל")) return v !== email;
      return true;
    })
    .map(([k, v]) => `${label(k)}: ${v}`);
  return { name, phone, email, city, age, rest };
}

function record(lead: Lead) {
  const f = read(lead.fields);
  const job = lead.page in JOBS;
  if (job) {
    const values: Values = {
      "שם מלא": f.name,
      טלפון: f.phone,
      אימייל: f.email,
      "עיר מגורים": f.city,
      גיל: f.age,
      "מקור הליד": "אתר",
      שלב: "1. ליד חדש",
    };
    const id = JOBS[lead.page];
    if (id) values["משרה"] = [id];
    return { table: CANDIDATES, values, core: { "שם מלא": f.name, טלפון: f.phone } };
  }
  const notes = [`עמוד באתר: ${pageName(lead.page)}`, ...f.rest].join("\n");
  const values: Values = {
    שם: f.name,
    "שם איש הקשר": f.name,
    טלפון: f.phone,
    אימייל: f.email,
    עיר: f.city,
    הערות: notes,
    "מקור הליד": "אתר",
    שלב: "1. ליד חדש",
    סטטוס: "לפני שיחה",
  };
  return { table: LEADS, values, core: { שם: f.name, "שם איש הקשר": f.name, טלפון: f.phone, אימייל: f.email, הערות: notes } };
}

const drop = (v: Values) => Object.fromEntries(Object.entries(v).filter(([, x]) => x !== undefined && x !== ""));

async function call(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.AIRTABLE_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const json = (await res.json().catch(() => ({}))) as { id?: string; error?: unknown };
  return { ok: res.ok, status: res.status, json };
}

/** Creates the record, then attaches the CV. Throws only when no record was created. */
export async function saveLead(lead: Lead) {
  const { table, values, core } = record(lead);
  const url = `https://api.airtable.com/v0/${BASE}/${table}`;
  let res = await call(url, { fields: drop(values), typecast: true });
  // A column renamed in Airtable or an option it refuses must not lose the lead: retry with the
  // contact details alone, and log why, so the mapping can be fixed.
  if (res.status === 422) {
    console.error("airtable rejected the full record", JSON.stringify(res.json.error));
    res = await call(url, { fields: drop(core), typecast: true });
  }
  if (!res.ok || !res.json.id) throw new Error(`airtable ${res.status} ${JSON.stringify(res.json.error ?? "")}`);

  if (lead.file && table === CANDIDATES) {
    const up = await call(
      `https://content.airtable.com/v0/${BASE}/${res.json.id}/${encodeURIComponent(CV_FIELD)}/uploadAttachment`,
      { contentType: contentType(lead.file.name), file: lead.file.data.toString("base64"), filename: lead.file.name },
    ).catch((err: unknown) => ({ ok: false, status: 0, json: { error: err instanceof Error ? err.message : err } }));
    // The record exists and the email carries the file, so a failed upload is logged, not raised.
    if (!up.ok) console.error("airtable cv upload failed", up.status, JSON.stringify(up.json.error));
  }
}

function contentType(name: string) {
  const ext = name.slice(name.lastIndexOf(".") + 1).toLowerCase();
  return (
    {
      pdf: "application/pdf",
      doc: "application/msword",
      docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      png: "image/png",
    }[ext] ?? "application/octet-stream"
  );
}
