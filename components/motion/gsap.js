import gsap from "gsap";
import { ScrollSmoother } from "gsap/ScrollSmoother";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, ScrollSmoother, SplitText);
ScrollTrigger.config({ ignoreMobileResize: true });

export const MEDIA = {
  motion: "(prefers-reduced-motion: no-preference)",
  still: "(prefers-reduced-motion: reduce)",
  wide: "(min-width: 900px)",
};

export const clamp01 = (n) => Math.min(1, Math.max(0, n));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (from, to, n) => {
  const t = clamp01((n - from) / (to - from));
  return t * t * (3 - 2 * t);
};

// Same seed, same layout: scattered pieces must land in the same place on every scrub.
export function seeded(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export const prefersStill = () => window.matchMedia(MEDIA.still).matches;

// Phones and tablets scroll on their own thread, ahead of any script. Moving the page from
// JavaScript there makes it shake under the finger, so the browser does all the scrolling.
// The layout marks the page with the same answer before it first shows.
export const scrollsNatively = () => ScrollTrigger.isTouch === 1;

// ScrollTrigger settings that hold `screen` still while its `.pin-track` scrolls past, for
// `--hold` screen heights. On touch screens CSS does the holding (see globals.css).
export function hold(track, screen) {
  if (scrollsNatively()) {
    return { trigger: track, start: "top top", end: () => `+=${track.offsetHeight - screen.offsetHeight}` };
  }
  const screens = () => parseFloat(getComputedStyle(track).getPropertyValue("--hold"));
  return { trigger: screen, start: "top top", end: () => `+=${window.innerHeight * screens()}`, pin: true };
}

export function scrollToY(y, animate = true) {
  const smoother = ScrollSmoother.get();
  if (smoother) smoother.scrollTo(y, animate);
  else window.scrollTo({ top: y, behavior: animate && !prefersStill() ? "smooth" : "auto" });
}

export { gsap, ScrollSmoother, ScrollTrigger, SplitText };
