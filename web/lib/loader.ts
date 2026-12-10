/* The home page's opening animation: one of four short loops of the SunPower worker (asked for on
   7.12.2026), shown full-screen for 1.4 seconds while the rest of the page loads behind it. The page
   cannot be scrolled while it shows, and can again the moment it starts to fade: on a phone, a swipe
   that begins while scrolling is stopped stays stopped until the finger lifts, so the lock must not
   outlast what the visitor sees.
   The files in public/media/loader are the supplied ones trimmed to the worker, without the three
   loading dots under him, sped up to play once in 1.4 seconds and hold the last frame.

   It is drawn by CSS on <html> (html.sp-loading::after in globals.css), so it is on screen from the
   first paint and React never sees it. OPENING_BOOT, in the layout's <head>, decides whether to show
   it, picks the animation (never the same one twice in a row), and asks for it before anything the
   page still needs. Heavier media (the opening film, the 3D panel, the map) wait for it through
   afterOpening(), so they do not compete with it for the connection.

   It shows once a visit, and only when the visit starts on the home page: the first page a tab
   loads marks the visit (VISIT_KEY, kept for as long as the tab is open), so coming back to the
   home page later, or reaching it from another page of the site, opens it at once. Besides that it
   is skipped when the address has a #section to jump to, when the
   visitor asked for less motion (system setting or the site's accessibility menu) or less data, and
   in a tab that opens in the background.

   On a slow connection the visitor gets the page, not the animation (08.12.2026): it is not asked
   for at all where the browser reports a connection slower than 4G, and if it has not arrived
   within a second the page is shown without it and its download is dropped, so it does not hold
   back the page's own pictures.

   On a phone it is not shown at all (10.12.2026): Google's speed test of the live site showed the
   opening picture of the film arriving in half a second and appearing only 5.7 seconds in, behind
   the animation, and the phone score rose from 44 to 74 without it. PHONE is the site's phone
   breakpoint (globals.css). */

const ANIMATIONS = ["brush", "drone", "meter", "panel"];
const SHOW_MS = 1400;
const WAIT_MS = 1000;
const FADE_MS = 350;
const PHONE = "(max-width: 47.99rem)";
const LAST_KEY = "sunpower-opening";
const VISIT_KEY = "sunpower-visit";
/** Fired on window when the animation is on screen, or when it was given up. */
export const OPENING_EVENT = "sp-opening";

export const OPENING_BOOT = `(function(){try{
var r=document.documentElement,l=location,c=navigator.connection,seen=0;
try{seen=sessionStorage.getItem("${VISIT_KEY}");sessionStorage.setItem("${VISIT_KEY}","1")}catch(e){}
if(seen||l.pathname!=="/"||l.hash||document.visibilityState==="hidden"||r.classList.contains("a11y-still")||matchMedia("${PHONE}").matches||matchMedia("(prefers-reduced-motion: reduce)").matches||(c&&(c.saveData||(c.effectiveType&&c.effectiveType!=="4g"))))return;
var a=${JSON.stringify(ANIMATIONS)},n=a.length,last=-1,i;
try{var s=localStorage.getItem("${LAST_KEY}");if(s!==null)last=+s}catch(e){}
if(last>=0&&last<n){i=Math.floor(Math.random()*(n-1));if(i>=last)i++}else i=Math.floor(Math.random()*n);
try{localStorage.setItem("${LAST_KEY}",i)}catch(e){}
var src="/media/loader/"+a[i]+".webp",img=new Image(),done=0,shown=0,t;
r.classList.add("sp-loading");r.setAttribute("data-opening","wait");
var o={passive:false,capture:true};
function block(e){e.preventDefault()}
function keys(e){if(/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| |Spacebar)$/.test(e.key))e.preventDefault()}
addEventListener("wheel",block,o);addEventListener("touchmove",block,o);addEventListener("keydown",keys,true);
function free(){removeEventListener("wheel",block,o);removeEventListener("touchmove",block,o);removeEventListener("keydown",keys,true)}
function ready(){r.setAttribute("data-opening","on");window.dispatchEvent(new Event("${OPENING_EVENT}"))}
function leave(){if(done)return;done=1;clearTimeout(t);if(!shown){img.onload=img.onerror=null;img.src=""}free();ready();r.classList.remove("sp-loading");r.classList.add("sp-leaving");
setTimeout(function(){r.classList.remove("sp-leaving");r.style.removeProperty("--sp-loader")},${FADE_MS + 100})}
function show(){if(done)return;shown=1;clearTimeout(t);r.style.setProperty("--sp-loader",'url("'+src+'")');ready();t=setTimeout(leave,${SHOW_MS})}
img.onload=function(){img.decode?img.decode().then(show,show):show()};
img.onerror=leave;t=setTimeout(leave,${WAIT_MS});
img.fetchPriority="high";img.src=src;
}catch(e){}})();`;

/** Runs `run` once the page has loaded and the opening animation, if there is one, is on screen.
    Returns a function that cancels it. */
export function afterOpening(run: () => void): () => void {
  let off = false;
  const stop = () => {
    window.removeEventListener("load", go);
    window.removeEventListener(OPENING_EVENT, go);
  };
  function go() {
    if (off || document.readyState !== "complete" || document.documentElement.dataset.opening === "wait") return;
    off = true;
    stop();
    run();
  }
  window.addEventListener("load", go);
  window.addEventListener(OPENING_EVENT, go);
  go();
  return () => {
    off = true;
    stop();
  };
}
