"use client";

import React from "react";
import clsx from "clsx";

/**
 * Kinetic Card Component
 * Sharp brutalist card with 2px zinc border and high-contrast color inversion on hover.
 */
export default function KineticCard({
  children,
  className = "",
  invertOnHover = true,
  onClick,
  ...props
}) {
  return (
    <div
      onClick={onClick}
      className={clsx(
        "group relative border-2 border-[#3F3F46] bg-[#09090B] rounded-none p-6 md:p-8 transition-colors duration-200",
        invertOnHover &&
          "hover:bg-[#DFE104] hover:border-[#DFE104] hover:text-black",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
