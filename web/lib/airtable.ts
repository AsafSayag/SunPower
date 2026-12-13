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

/* Columns Orian sent by field id (7.12.2026), so a later rename in Airtable does not break them.
   "סוג פנייה" follows the page the form was sent from; any other page counts as "כללי מהאתר". */
const BUSINESS_NAME = "fldd4j61CjXDvJdSc"; // שם העסק, filled only when a form asks for it
const REQUEST_TYPE = "fldpKvw3etnkf5bXx"; // סוג פנייה
const REQUEST_TYPES: Record<string, string> = {
  "תחזוקה-כוללת1": "תחזוקה כוללת",
  "שטיפת-מערכות-סולאריות": "שטיפות",
  "מערכת-שטיפה-אוטומטית": "מערכת שטיפה אוטומטית",
  "יזמות-משותפת1": "יזמות",
  // The 2027 campaign page (app/lp/2027): roof rental, partnership or building on the new tariff
  "קמפיין-2027": "יזמות",
};

// The partnership page is about one thing, so its leads are marked with it (option text as in Airtable).
const INTEREST: Record<string, string> = { "יזמות-משותפת1": "שותפות " };
const TEAMMATE_Q = "העבודה מתבצעת בזוגות, האם יש לך חבר נוסף?";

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
  const business = get((k) => k === "שם העסק" || k === "שם החברה");
  const ageRaw = get((k) => k === "גיל");
  const age = ageRaw && /^\d{1,3}$/.test(ageRaw.replace(/\D/g, "")) ? Number(ageRaw.replace(/\D/g, "")) : undefined;
  const used = new Set(["שם מלא", "שם פרטי", "שם משפחה", "יישוב", "עיר", "אזור מגורים", "גיל", "שם העסק", "שם החברה"]);
  const rest = fields
    .filter(([k, v]) => {
      const l = label(k);
      if (used.has(l) || l.includes("טלפון")) return false;
      if (l.includes("מייל")) return v !== email;
      return true;
    })
    .map(([k, v]) => `${label(k)}: ${v}`);
  return { name, phone, email, city, age, business, rest };
}

/* Each record comes in three layers, tried in turn when Airtable refuses one (422):
   values + extras, then values alone, then the contact details alone. Extras are the columns added
   after Orian's first mapping, so a name that does not match in Airtable costs only those. */
function record(lead: Lead) {
  const f = read(lead.fields);
  const job = lead.page in JOBS;
  if (job) {
    const teammate = lead.fields.find(([k]) => label(k) === TEAMMATE_Q)?.[1];
    const notes = [`משרה: ${pageName(lead.page)}`, ...f.rest.filter((l) => !l.startsWith(`${TEAMMATE_Q}:`))].join("\n");
    const extras: Values = { "יש חבר לצוות?": teammate, הערות: notes };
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
    return { table: CANDIDATES, values, extras, core: { "שם מלא": f.name, טלפון: f.phone } };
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
    [REQUEST_TYPE]: REQUEST_TYPES[lead.page] ?? "כללי מהאתר",
    [BUSINESS_NAME]: f.business,
  };
  const interest = INTEREST[lead.page];
  const extras: Values = { "במה מעוניין ?": interest ? [interest] : undefined };
  return { table: LEADS, values, extras, core: { שם: f.name, "שם איש הקשר": f.name, טלפון: f.phone, אימייל: f.email, הערות: notes } };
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
  const { table, values, extras, core } = record(lead);
  const url = `https://api.airtable.com/v0/${BASE}/${table}`;
  // A column renamed in Airtable or an option it refuses must not lose the lead: each refusal is
  // logged, so the mapping can be fixed, and the next, smaller layer is sent.
  const layers = [{ ...values, ...extras }, values, core].map(drop);
  let res = await call(url, { fields: layers[0], typecast: true });
  for (const layer of layers.slice(1)) {
    if (res.status !== 422) break;
    console.error("airtable rejected a record layer", JSON.stringify(res.json.error));
    res = await call(url, { fields: layer, typecast: true });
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
