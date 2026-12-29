"use client";

import { useEffect, useRef } from "react";
import { gsap } from "../motion/gsap";

export default function CursorGlow() {
  const ref = useRef(null);

  useEffect(() => {
    if (!window.matchMedia("(pointer: fine)").matches) return undefined;
    const x = gsap.quickTo(ref.current, "x", { duration: 0.6, ease: "power3" });
    const y = gsap.quickTo(ref.current, "y", { duration: 0.6, ease: "power3" });
    let shown = false;
    const move = (e) => {
      x(e.clientX);
      y(e.clientY);
      if (!shown) gsap.to(ref.current, { opacity: 1, duration: 0.6 });
      shown = true;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  return <div ref={ref} aria-hidden="true" className="cursor-glow" />;
}
