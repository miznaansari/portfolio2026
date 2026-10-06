"use client";

import React from "react";
import clsx from "clsx";

/**
 * Kinetic Marquee Component
 * Continuous, linear GPU-accelerated marquee without gradient edge cuts.
 *
 * @param {number} speed - Animation duration in seconds (lower is faster, default: 25)
 * @param {boolean} reverse - If true, scrolls from left to right instead of right to left
 * @param {string} className - Additional CSS classes
 * @param {React.ReactNode} children - Items to scroll infinitely
 */
export default function Marquee({
  speed = 25,
  reverse = false,
  className = "",
  children,
}) {
  return (
    <div
      className={clsx(
        "relative w-full overflow-hidden select-none",
        className
      )}
      style={{ "--marquee-duration": `${speed}s` }}
      aria-hidden="true"
    >
      <div
        className={clsx(
          reverse ? "kinetic-marquee-right" : "kinetic-marquee-left",
          "flex shrink-0 items-center gap-6"
        )}
      >
        <div className="flex shrink-0 items-center gap-6">{children}</div>
        <div className="flex shrink-0 items-center gap-6">{children}</div>
        <div className="flex shrink-0 items-center gap-6">{children}</div>
        <div className="flex shrink-0 items-center gap-6">{children}</div>
      </div>
    </div>
  );
}
