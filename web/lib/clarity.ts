/** Microsoft Clarity (heatmaps and session recordings). The project ID is public: it is part of the tag URL. */
const projectId = "zv2bgqho54";

type Clarity = ((...args: unknown[]) => void) & { q?: unknown[][] };

declare global {
  interface Window {
    clarity?: Clarity;
  }
}

let started = false;

/* Loaded only after the visitor agrees in the cookie notice, like Google Analytics.
   Consent is queued before the remote script runs, so Clarity starts with analytics storage granted
   and ad storage denied. Text typed into form fields is masked by Clarity by default. */
export function startClarity() {
  if (started) return;
  started = true;
  if (!window.clarity) {
    const clarity: Clarity = function (...args: unknown[]) {
      (clarity.q ??= []).push(args);
    };
    window.clarity = clarity;
  }
  window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });

  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.clarity.ms/tag/${projectId}`;
  document.head.appendChild(script);
}

/** Consent withdrawn: Clarity clears its own cookies. The page is reloaded right after, which stops the collector. */
export function stopClarity() {
  window.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
}
