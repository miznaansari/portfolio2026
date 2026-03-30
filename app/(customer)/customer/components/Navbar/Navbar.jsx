"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { motion } from "framer-motion";
import { SunIcon, MoonIcon, Bars3Icon, XMarkIcon } from "@heroicons/react/24/outline";
import { usePathname } from "next/navigation";

function resolvePreferredTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "dark" || saved === "light") return saved;

  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function applyTheme(mode) {
  const root = document.documentElement;
  root.classList.remove("light", "dark");
  root.classList.add(mode);
  root.setAttribute("data-theme", mode);
}

function readCurrentTheme() {
  const root = document.documentElement;
  if (root.getAttribute("data-theme") === "dark" || root.classList.contains("dark")) {
    return "dark";
  }
  return "light";
}

export default function Navbar() {
  const pathname = usePathname();
  const [theme, setTheme] = useState("light");
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef(null);

  useEffect(() => {
    const initialTheme = localStorage.getItem("theme") || readCurrentTheme() || resolvePreferredTheme();

    setTheme(initialTheme);
    applyTheme(initialTheme);

    const observer = new MutationObserver(() => {
      setTheme(readCurrentTheme());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [menuOpen]);

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    applyTheme(newTheme);
  };

  const navItems = [
    { name: "Home", href: "/" },
    { name: "Projects", href: "/projects" },
    { name: "Experience", href: "/experience" },
    { name: "Contact", href: "/contact" },
  ];

  useEffect(() => {
    const updateNavbarHeight = () => {
      const navHeight = navRef.current?.offsetHeight ?? 0;
      document.documentElement.style.setProperty("--site-nav-h", `${navHeight}px`);
    };

    updateNavbarHeight();
    window.addEventListener("resize", updateNavbarHeight);

    return () => {
      window.removeEventListener("resize", updateNavbarHeight);
    };
  }, [menuOpen]);

  return (
    <header
      ref={navRef}
      data-site-navbar="true"
      aria-label="Primary Navigation"
      className="fixed top-0 left-0 w-full z-50 px-4 py-3"
    >
      <div
        className={clsx(
          "max-w-7xl mx-auto flex items-center justify-between px-4 sm:px-6 py-3 rounded-2xl transition-all",
          "backdrop-blur-xl border",
          "bg-white/60 dark:bg-[#0f0f0f]/60",
          "border-white/30 dark:border-white/10",
          "shadow-lg dark:shadow-black/30"
        )}
      >
        <Link href="/" className="flex items-center gap-2">
          <img src="/icons/android-chrome-512x512.png" alt="Logo" className="w-10 h-10 rounded-full object-cover" />
          <span className="font-semibold text-gray-800 dark:text-white text-sm sm:text-base">
            Mohd Mizna Ansari
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6">
          {navItems.map((item) => {
            const active = pathname === item.href;

            return (
              <Link key={item.href} href={item.href} className="relative">
                <span
                  className={clsx(
                    "text-sm font-medium transition",
                    active
                      ? "text-[#0ea5e9]"
                      : "text-gray-600 dark:text-gray-300 hover:text-[#0ea5e9]"
                  )}
                >
                  {item.name}
                </span>

                {active && (
                  <motion.div
                    layoutId="portfolio-nav-underline"
                    className="absolute left-0 -bottom-1 w-full h-[2px] bg-[#0ea5e9] rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
            className={clsx(
              "p-2 rounded-xl transition-all",
              "bg-white/40 dark:bg-white/10",
              "hover:scale-105 active:scale-95",
              "backdrop-blur-md"
            )}
          >
            {theme === "dark" ? (
              <SunIcon className="w-5 h-5 text-yellow-400" />
            ) : (
              <MoonIcon className="w-5 h-5 text-gray-700" />
            )}
          </button>

          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-xl bg-white/40 dark:bg-white/10 backdrop-blur-md"
            aria-label="Toggle mobile menu"
          >
            {menuOpen ? (
              <XMarkIcon className="w-5 h-5 text-gray-700 dark:text-white" />
            ) : (
              <Bars3Icon className="w-5 h-5 text-gray-700 dark:text-white" />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden mt-3 mx-auto max-w-7xl px-6 py-4 rounded-2xl backdrop-blur-xl bg-white/70 dark:bg-[#0f0f0f]/70 border border-white/20 dark:border-white/10"
        >
          <div className="flex flex-col gap-4">
            {navItems.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={clsx(
                    "text-sm font-medium",
                    active
                      ? "text-[#0ea5e9]"
                      : "text-gray-700 dark:text-gray-300"
                  )}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>
        </motion.div>
      )}
    </header>
  );
}

