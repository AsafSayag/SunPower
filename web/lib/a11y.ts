/* The site's own accessibility menu (AccessibilityWidget). The visitor's choices are kept in the
   browser and applied as attributes and classes on <html>; the rules that act on them are under
   "Accessibility menu" in globals.css. A small script in the layout's <head> applies the stored
   choices before the page draws (A11Y_BOOT), so a larger text size or stopped motion never flashes. */

export const A11Y_KEY = "sunpower-a11y-v1";
/** Fired on window whenever the visitor changes a choice. */
export const A11Y_CHANGED = "a11y-changed";

export type FontStep = 0 | 1 | 2 | 3;
export type A11yPrefs = {
  font: FontStep;
  contrast: boolean;
  links: boolean;
  still: boolean;
  plainFont: boolean;
};

export const A11Y_DEFAULTS: A11yPrefs = { font: 0, contrast: false, links: false, still: false, plainFont: false };

// Class on <html> for each on/off choice.
export const A11Y_CLASSES = {
  contrast: "a11y-contrast",
  links: "a11y-links",
  still: "a11y-still",
  plainFont: "a11y-plain-font",
} as const;

export function readA11y(): A11yPrefs {
  try {
    const raw = window.localStorage.getItem(A11Y_KEY);
    return raw ? { ...A11Y_DEFAULTS, ...JSON.parse(raw) } : A11Y_DEFAULTS;
  } catch {
    // Storage blocked or the stored value broken: start from the defaults.
    return A11Y_DEFAULTS;
  }
}

export function applyA11y(prefs: A11yPrefs) {
  const root = document.documentElement;
  if (prefs.font) root.setAttribute("data-a11y-font", String(prefs.font));
  else root.removeAttribute("data-a11y-font");
  for (const [key, cls] of Object.entries(A11Y_CLASSES)) root.classList.toggle(cls, prefs[key as keyof typeof A11Y_CLASSES]);
  if (prefs.still) document.querySelectorAll("video").forEach((v) => v.pause());
}

/** Whether motion should stay still: the system's reduced-motion setting or the menu's
    "stop animations". Every script that animates or plays a film asks this before it starts. */
export function stillMotion() {
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains(A11Y_CLASSES.still)
  );
}

/** Runs in <head> before the page draws. Kept tiny and self-contained (no imports). */
export const A11Y_BOOT = `try{var p=JSON.parse(localStorage.getItem(${JSON.stringify(A11Y_KEY)})||"{}"),r=document.documentElement;if(p.font)r.setAttribute("data-a11y-font",p.font);${Object.entries(
  A11Y_CLASSES,
)
  .map(([k, c]) => `if(p.${k})r.classList.add("${c}");`)
  .join("")}}catch(e){}
document.addEventListener("play",function(e){if(document.documentElement.classList.contains("${A11Y_CLASSES.still}")&&e.target.pause)e.target.pause()},true);`;
