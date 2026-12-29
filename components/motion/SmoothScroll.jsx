"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import { ScrollSmoother, ScrollTrigger, prefersStill, scrollsNatively } from "./gsap";

// Sits before the page in the tree, so its effects run first: the smoother has to
// exist before any page creates a ScrollTrigger.
function Boot() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    if (scrollsNatively()) {
      // The smoother normally notices when the page gets longer or shorter. This waits for
      // the finger to stop before measuring again.
      const content = document.getElementById("smooth-content");
      let height = content.offsetHeight;
      const watch = new ResizeObserver(() => {
        if (content.offsetHeight === height) return;
        height = content.offsetHeight;
        ScrollTrigger.refresh(true);
      });
      watch.observe(content);
      return () => watch.disconnect();
    }
    if (prefersStill()) return undefined;
    const smoother = ScrollSmoother.create({
      wrapper: "#smooth-wrapper",
      content: "#smooth-content",
      smooth: 1.1,
      ignoreMobileResize: true,
    });
    return () => smoother.kill();
  }, []);

  useLayoutEffect(() => {
    ScrollSmoother.get()?.scrollTop(0);
  }, [pathname]);

  useEffect(() => {
    let live = true;
    const refresh = () => live && ScrollTrigger.refresh();
    const frame = requestAnimationFrame(refresh);
    document.fonts?.ready.then(refresh);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
    };
  }, [pathname]);

  return null;
}

export default function SmoothScroll({ children }) {
  return (
    <div id="smooth-wrapper" className="relative z-[1]">
      <div id="smooth-content">
        <Boot />
        {children}
      </div>
    </div>
  );
}
