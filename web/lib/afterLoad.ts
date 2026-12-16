/** Runs `run` once the page and everything it asked for has loaded, so heavy media (the home page's
    film, the 3D panel) never competes with what the visitor sees first. Returns a function that
    cancels it. */
export function afterLoad(run: () => void): () => void {
  if (document.readyState === "complete") {
    run();
    return () => {};
  }
  window.addEventListener("load", run, { once: true });
  return () => window.removeEventListener("load", run);
}
