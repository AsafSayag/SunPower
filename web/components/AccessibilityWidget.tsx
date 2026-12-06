"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { A11Y_CHANGED, A11Y_DEFAULTS, A11Y_KEY, applyA11y, readA11y, type A11yPrefs, type FontStep } from "@/lib/a11y";

const STATEMENT_PATH = "/%d7%94%d7%a6%d7%94%d7%a8%d7%aa-%d7%a0%d7%92%d7%99%d7%a9%d7%95%d7%aa1/";
const FONT_LABELS = ["רגיל", "A+", "A++", "A+++"];
const TOGGLES: { key: Exclude<keyof A11yPrefs, "font">; label: string }[] = [
  { key: "contrast", label: "ניגודיות גבוהה" },
  { key: "links", label: "הדגשת קישורים" },
  { key: "still", label: "עצירת אנימציות וסרטונים" },
  { key: "plainFont", label: "גופן פשוט וקריא" },
];

function subscribe(onChange: () => void) {
  window.addEventListener(A11Y_CHANGED, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(A11Y_CHANGED, onChange);
    window.removeEventListener("storage", onChange);
  };
}

// Choices made while storage is blocked, kept for this visit.
let session: A11yPrefs | null = null;

// readA11y returns a new object on each call; keep one per stored value so React sees a stable snapshot.
let cache: { raw: string | null; prefs: A11yPrefs } | null = null;
function snapshot(): A11yPrefs {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(A11Y_KEY);
  } catch {
    // Storage blocked: the choices hold for this visit only (kept in `session`).
  }
  if (session) return session;
  if (!cache || cache.raw !== raw) cache = { raw, prefs: readA11y() };
  return cache.prefs;
}

/** Applies and stores a choice. Storing may fail (storage blocked); the choice then holds for this visit. */
function saveA11y(next: A11yPrefs, before: A11yPrefs) {
  session = next;
  applyA11y(next);
  let stored = false;
  try {
    window.localStorage.setItem(A11Y_KEY, JSON.stringify(next));
    session = null;
    stored = true;
  } catch {
    // Kept for this visit only.
  }
  window.dispatchEvent(new Event(A11Y_CHANGED));
  // The page's scroll-driven scenes and films decide how to move when they load, so stopping or
  // restarting motion reloads the page (only when the choice is stored and so survives the reload).
  if (stored && next.still !== before.still) window.location.reload();
}

/* The accessibility menu: a round button at the bottom left of every page (where the accessibility
   statement says it is) opening a small panel. Built for keyboard and screen readers: the panel
   takes focus when it opens, Escape or the close button closes it and returns focus to the button. */
export default function AccessibilityWidget() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const prefs = useSyncExternalStore(subscribe, snapshot, () => A11Y_DEFAULTS);

  useEffect(() => {
    if (!open) return;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      trigger.current?.focus();
    };
    // A click anywhere outside the menu closes it.
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !trigger.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  const save = (next: A11yPrefs) => saveA11y(next, prefs);

  const close = () => {
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <div className="a11y">
      <button
        ref={trigger}
        type="button"
        className="a11y-fab"
        aria-expanded={open}
        aria-controls="a11y-panel"
        onClick={() => setOpen((v) => !v)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="4.2" r="2" />
          <path d="M4.5 7.6c2.4.7 4.9 1 7.5 1s5.1-.3 7.5-1l.5 1.9c-1.9.6-3.9.9-5.9 1.1v3.6l2.1 6.9-1.9.6L12.2 15h-.4l-2.1 6.7-1.9-.6 2.1-6.9v-3.6c-2-.2-4-.5-5.9-1.1Z" />
        </svg>
        <span className="sr-only">תפריט נגישות</span>
      </button>
      {open && (
        <div ref={panel} id="a11y-panel" className="a11y-panel" role="dialog" aria-labelledby="a11y-title">
          <div className="a11y-head">
            <h2 id="a11y-title">תפריט נגישות</h2>
            <button ref={closeBtn} type="button" className="a11y-close" onClick={close} aria-label="סגירת תפריט הנגישות">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
          </div>

          <fieldset className="a11y-sizes">
            <legend>גודל טקסט</legend>
            <div>
              {([0, 1, 2, 3] as FontStep[]).map((step) => (
                <button
                  key={step}
                  type="button"
                  aria-pressed={prefs.font === step}
                  dir={step ? "ltr" : undefined}
                  aria-label={step ? `הגדלת טקסט, דרגה ${step}` : "גודל טקסט רגיל"}
                  onClick={() => save({ ...prefs, font: step })}
                >
                  {FONT_LABELS[step]}
                </button>
              ))}
            </div>
          </fieldset>

          <ul className="a11y-toggles">
            {TOGGLES.map((t) => (
              <li key={t.key}>
                <button type="button" role="switch" aria-checked={prefs[t.key]} onClick={() => save({ ...prefs, [t.key]: !prefs[t.key] })}>
                  <span>{t.label}</span>
                  <i aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>

          <div className="a11y-foot">
            <button type="button" className="a11y-reset" onClick={() => save(A11Y_DEFAULTS)}>
              איפוס ההגדרות
            </button>
            <a href={STATEMENT_PATH}>הצהרת הנגישות</a>
          </div>
        </div>
      )}
    </div>
  );
}
