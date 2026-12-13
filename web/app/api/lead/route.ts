import { airtableConfigured, saveLead } from "@/lib/airtable";
import { MAX_UPLOAD_MB, UPLOAD_TYPES } from "@/lib/forms";
import { CAMPAIGN_PAGES } from "@/lib/campaign";
import { mailConfigured, sendLead } from "@/lib/mail";
import { pages } from "@/lib/site";
import { fileMatchesType } from "@/lib/upload";

// A light brake on floods from one address. Per server instance only, so it slows abuse rather than
// blocking it outright; the hidden field already stops most bots.
const recent = new Map<string, number[]>();
function tooMany(ip: string) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear();
  return hits.length > 5;
}

// Only the site's own page names, and those of its campaign pages, reach the email subject.
const PAGE_NAMES = new Set([...pages.map((p) => p.slug || "דף הבית"), ...CAMPAIGN_PAGES]);
const clean = (s: string) => s.replace(/[\u0000-\u001f\u007f]+/g, " ").trim();

// Browsers send Origin with every form post. A post from another site, or a script that leaves it
// out, is refused. Compared with the host the request came to, so preview addresses work as well.
function sameSite(request: Request) {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

// Every site form asks for a phone or an email; at least one of them must be usable.
const PHONE = /^\+?[\d\s\-().]{9,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function hasContact(fields: [string, string][]) {
  return fields.some(([k, v]) =>
    k.includes("טלפון") ? PHONE.test(v) && v.replace(/\D/g, "").length >= 9 : k.includes("מייל") ? EMAIL.test(v) : false,
  );
}

// An outside service that does not answer must not hold the visitor's form.
const WEBHOOK_TIMEOUT_MS = 10_000;

/* Receives every site form and hands it to each configured channel:
   - Airtable, the business's CRM (AIRTABLE_TOKEN, see lib/airtable.ts)
   - email through the business mailbox (SMTP_USER / SMTP_PASSWORD), which also keeps every field
     and the CV when Airtable has no column for them
   - a webhook (LEAD_WEBHOOK_URL)
   With none configured the request is refused, never dropped silently. */
export async function POST(request: Request) {
  if (!sameSite(request)) return Response.json({ error: "forbidden" }, { status: 403 });
  let data: FormData;
  try {
    data = await request.formData();
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }

  // Bots fill the hidden field; answer OK so they do not retry.
  if (data.get("website")) return Response.json({ ok: true });
  if (data.get("accepted") !== "yes") return Response.json({ error: "consent_required" }, { status: 400 });

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  if (tooMany(ip)) return Response.json({ error: "rate_limited" }, { status: 429 });

  const claimed = String(data.get("page") ?? "");
  const page = PAGE_NAMES.has(claimed) ? claimed : "לא ידוע";
  const fields: [string, string][] = [];
  for (const [key, value] of data.entries()) {
    if (!key.startsWith("field:") || typeof value !== "string") continue;
    const text = value.trim().slice(0, 2000);
    if (text) fields.push([clean(key.slice(6)).slice(0, 100), text]);
    if (fields.length >= 20) break;
  }
  if (!fields.length) return Response.json({ error: "empty" }, { status: 400 });
  if (!hasContact(fields)) return Response.json({ error: "contact_required" }, { status: 400 });

  const upload = data.get("file");
  let file: { name: string; data: Buffer } | undefined;
  if (upload instanceof File && upload.size > 0) {
    const ext = upload.name.slice(upload.name.lastIndexOf(".")).toLowerCase();
    if (upload.size > MAX_UPLOAD_MB * 1024 * 1024 || !UPLOAD_TYPES.includes(ext))
      return Response.json({ error: "bad_file" }, { status: 400 });
    const bytes = Buffer.from(await upload.arrayBuffer());
    if (!fileMatchesType(upload.name, bytes)) return Response.json({ error: "bad_file" }, { status: 400 });
    file = { name: clean(upload.name).slice(-120), data: bytes };
  }

  const hook = process.env.LEAD_WEBHOOK_URL;
  const lead = { page, fields, file };
  const channels: [string, () => Promise<unknown>][] = [];
  if (airtableConfigured()) channels.push(["airtable", () => saveLead(lead)]);
  if (mailConfigured()) channels.push(["email", () => sendLead(lead)]);
  if (hook)
    channels.push([
      "webhook",
      async () => {
        const out = new FormData();
        out.set("page", page);
        out.set("submittedAt", new Date().toISOString());
        for (const [k, v] of fields) out.set(k, v);
        const res = await fetch(hook, { method: "POST", body: out, signal: AbortSignal.timeout(WEBHOOK_TIMEOUT_MS) });
        if (!res.ok) throw new Error(`webhook ${res.status}`);
      },
    ]);
  if (!channels.length) return Response.json({ error: "not_configured" }, { status: 503 });

  // Every channel gets the lead; one that fails is logged for the site owner. The visitor sees a
  // retry message, with the phone number, only when none of them took it.
  const results = await Promise.allSettled(channels.map(([, send]) => send()));
  results.forEach((r, i) => {
    if (r.status === "rejected")
      console.error(`lead delivery failed: ${channels[i][0]}`, r.reason instanceof Error ? r.reason.message : r.reason);
  });
  if (!results.some((r) => r.status === "fulfilled")) return Response.json({ error: "delivery_failed" }, { status: 502 });
  return Response.json({ ok: true });
}
