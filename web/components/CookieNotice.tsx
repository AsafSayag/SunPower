"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";
import { PRIVACY_PATH } from "@/lib/forms";
import { startClarity, stopClarity } from "@/lib/clarity";

const KEY = "cookie-choice";
const CHANGED = "cookie-choice-changed";
const REOPEN = "cookie-settings-open";

type Choice = "accepted" | "declined" | "unset" | "unknown";

function read(): Choice {
  try {
    const v = window.localStorage.getItem(KEY);
    return v === "accepted" || v === "declined" ? v : "unset";
  } catch {
    // Storage is blocked (private mode): ask again on every visit, measure nothing until answered.
    return "unset";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

let sessionChoice: Choice | null = null;

/* Measurement cookies left from an earlier consent: Google Analytics (_ga, _ga_<id>, _gid, _gat...) and
   Microsoft Clarity (_clck, _clsk). They are written on the widest domain possible (.sun-power.co.il),
   so each one is expired on this host and every parent. */
function clearAnalyticsCookies() {
  const names = document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((n) => /^(_ga|_gid|_gat|_clck|_clsk)/.test(n));
  const parts = window.location.hostname.split(".");
  const domains = [""];
  for (let i = 0; i < parts.length - 1; i++) domains.push(`; domain=.${parts.slice(i).join(".")}`);
  for (const name of names)
    for (const domain of domains) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/${domain}`;
}

function choose(choice: "accepted" | "declined") {
  // Analytics already running on this page cannot be unloaded: a refusal after consent reloads the page.
  const withdrawn = choice === "declined" && (sessionChoice ?? read()) === "accepted";
  sessionChoice = choice;
  try {
    window.localStorage.setItem(KEY, choice);
  } catch {
    // Kept for this visit only.
  }
  window.dispatchEvent(new Event(CHANGED));
  if (withdrawn) stopClarity();
  if (choice === "declined") clearAnalyticsCookies();
  if (withdrawn) window.location.reload();
}

/** The footer's "cookie settings" link: shows the notice again so the choice can be changed. */
export function CookieSettingsButton() {
  return (
    <button type="button" className="footer-link-button" onClick={() => window.dispatchEvent(new Event(REOPEN))}>
      הגדרות עוגיות
    </button>
  );
}

/* Cookie notice. Google Analytics and Microsoft Clarity are loaded only after the visitor agrees,
   so nothing is measured before a choice is made or after a refusal. */
export default function CookieNotice({ gaId }: { gaId?: string }) {
  const choice = useSyncExternalStore<Choice>(
    subscribe,
    () => sessionChoice ?? read(),
    () => "unknown",
  );

  useEffect(() => {
    if (choice === "accepted") startClarity();
  }, [choice]);

  // Shown again from the footer's "cookie settings" link, until a choice is made.
  const [reopened, setReopened] = useState(false);
  const notice = useRef<HTMLElement>(null);
  // Opened from the footer by keyboard: take the focus there, so the choice is the next stop.
  useEffect(() => {
    if (reopened) notice.current?.focus();
  }, [reopened]);
  useEffect(() => {
    const open = () => setReopened(true);
    const close = () => setReopened(false);
    window.addEventListener(REOPEN, open);
    window.addEventListener(CHANGED, close);
    return () => {
      window.removeEventListener(REOPEN, open);
      window.removeEventListener(CHANGED, close);
    };
  }, []);

  return (
    <>
      {gaId && choice === "accepted" && <GoogleAnalytics gaId={gaId} />}
      {(choice === "unset" || (reopened && choice !== "unknown")) && (
        <section ref={notice} tabIndex={-1} className="cookie-notice" aria-label="הודעה על עוגיות">
          <p>
            האתר משתמש בעוגיות של Google Analytics ו-Microsoft Clarity כדי להבין איך גולשים משתמשים בו ולשפר אותו. פרטים נוספים ב
            <a href={PRIVACY_PATH}>מדיניות הפרטיות</a>.
          </p>
          <div className="cookie-actions">
            <button type="button" className="btn btn--primary" onClick={() => choose("accepted")}>
              אישור
            </button>
            <button type="button" className="btn" onClick={() => choose("declined")}>
              בלי עוגיות מדידה
            </button>
          </div>
        </section>
      )}
    </>
  );
}
