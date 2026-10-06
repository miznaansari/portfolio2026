"use client";

import React from "react";
import Link from "next/link";
import clsx from "clsx";

/**
 * Kinetic Button Component
 * Brutalist, uppercase typography, sharp edges, and high-impact hover physics.
 */
export default function KineticButton({
  children,
  variant = "primary",
  size = "md",
  href,
  className = "",
  onClick,
  disabled = false,
  ...props
}) {
  const sizeClasses = {
    sm: "h-10 px-4 text-xs tracking-wider",
    md: "h-14 px-8 text-sm md:text-base tracking-tighter",
    lg: "h-20 px-12 text-lg md:text-xl tracking-tighter",
  }[size] || "h-14 px-8 text-sm md:text-base tracking-tighter";

  const variantClasses = {
    primary:
      "bg-[#DFE104] text-black font-bold border-2 border-[#DFE104] hover:scale-105 active:scale-95 shadow-none transition-transform duration-200",
    outline:
      "bg-transparent text-[#FAFAFA] font-bold border-2 border-[#3F3F46] hover:bg-[#FAFAFA] hover:text-black hover:border-[#FAFAFA] transition-colors duration-150 active:scale-95",
    ghost:
      "bg-transparent text-[#FAFAFA] font-bold border-2 border-transparent hover:text-[#DFE104] active:scale-95 transition-colors duration-150",
    accentOutline:
      "bg-transparent text-[#DFE104] font-bold border-2 border-[#DFE104] hover:bg-[#DFE104] hover:text-black active:scale-95 transition-all duration-150",
  }[variant] || "";

  const baseClasses = clsx(
    "inline-flex items-center justify-center font-bold uppercase rounded-none select-none cursor-pointer text-center",
    disabled && "opacity-50 pointer-events-none cursor-not-allowed",
    sizeClasses,
    variantClasses,
    className
  );

  if (href) {
    return (
      <Link href={href} className={baseClasses} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={baseClasses}
      {...props}
    >
      {children}
    </button>
  );
}
