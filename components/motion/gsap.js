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

export function scrollToY(y, animate = true) {
  const smoother = ScrollSmoother.get();
  if (smoother) smoother.scrollTo(y, animate);
  else window.scrollTo({ top: y, behavior: animate && !prefersStill() ? "smooth" : "auto" });
}

export { gsap, ScrollSmoother, ScrollTrigger, SplitText };
