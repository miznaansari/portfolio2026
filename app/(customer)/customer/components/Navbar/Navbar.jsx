"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { usePathname } from "next/navigation";
import { ScrollSmoother, gsap, prefersStill } from "@/components/motion/gsap";
import { profile } from "@/lib/portfolio-data";

const LINKS = [
  { name: "Home", href: "/" },
  { name: "Projects", href: "/projects" },
  { name: "Experience", href: "/experience" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const toggle = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const smoother = ScrollSmoother.get();
    smoother?.paused(true);
    document.body.style.overflow = "hidden";

    const tween = prefersStill()
      ? null
      : gsap.from(menu.current.querySelectorAll("a"), {
          yPercent: 60,
          opacity: 0,
          duration: 0.6,
          ease: "power4.out",
          stagger: 0.05,
        });
    const onKey = (e) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      tween?.revert();
      document.body.style.overflow = "";
      smoother?.paused(false);
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-30">
      <div
        className={clsx(
          "gutter relative z-10 flex h-16 items-center justify-between",
          !open &&
            "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:-z-10 before:h-24 before:bg-gradient-to-b before:from-ink before:from-45% before:via-ink/80 before:via-70% before:to-transparent"
        )}
      >
        <Link href="/" onClick={() => setOpen(false)} className="text-[16px] font-bold tracking-[-0.03em]">
          {profile.name}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 wide:flex">
          {LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href ? "page" : undefined}
              className={clsx(
                "text-[15px] transition-colors",
                pathname === item.href ? "font-semibold text-violet-pale" : "text-soft hover:text-fg"
              )}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <button
          ref={toggle}
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="-mr-2 min-h-[44px] px-2 text-[15px] font-semibold wide:hidden"
        >
          {open ? "Close" : "Menu"}
        </button>
      </div>

      {open && (
        <nav
          ref={menu}
          id="mobile-menu"
          aria-label="Main"
          className="gutter fixed inset-0 flex flex-col justify-center gap-3 bg-ink wide:hidden"
        >
          {LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              aria-current={pathname === item.href ? "page" : undefined}
              className={clsx(
                "text-[clamp(42px,13vw,64px)] font-extrabold leading-[1.1] tracking-[-0.05em]",
                pathname === item.href && "text-violet"
              )}
            >
              {item.name}
            </Link>
          ))}
          <a href={`mailto:${profile.email}`} className="mt-8 text-[17px] text-soft">
            {profile.email}
          </a>
        </nav>
      )}
    </header>
  );
}
