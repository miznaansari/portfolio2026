"use client";

import { useLayoutEffect } from "react";
import { MEDIA, gsap } from "./gsap";
import { setUp } from "./setup";

// Runs `build(element, conditions)` with GSAP scoped to the element, rebuilds it
// when the screen class or motion preference changes, and undoes it on unmount.
// Pass a function defined outside the component so it stays the same between renders.
export function useScene(ref, build) {
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    return setUp(el, () => {
      const mm = gsap.matchMedia(el);
      mm.add(MEDIA, (context) => build(el, context.conditions));
      return () => mm.revert();
    });
  }, [ref, build]);
}
