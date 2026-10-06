"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { usePathname } from "next/navigation";
import { Menu, X, ArrowUpRight, Mail } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef(null);

  const navItems = [
    { name: "Home", href: "/" },
    { name: "Projects", href: "/projects" },
    { name: "Experience", href: "/experience" },
    { name: "Contact", href: "/contact" },
  ];

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [menuOpen]);

  useEffect(() => {
    const updateNavbarHeight = () => {
      const navHeight = navRef.current?.offsetHeight ?? 68;
      document.documentElement.style.setProperty("--site-nav-h", `${navHeight}px`);
    };

    updateNavbarHeight();
    window.addEventListener("resize", updateNavbarHeight);

    return () => {
      window.removeEventListener("resize", updateNavbarHeight);
    };
  }, []);

  return (
    <header
      ref={navRef}
      data-site-navbar="true"
      aria-label="Primary Navigation"
      className="sticky top-0 left-0 w-full z-50 bg-white border-b border-gray-200"
    >
      <div className="max-w-7xl mx-auto h-16 sm:h-20 flex items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link
          href="/"
          className="flex items-center gap-3 group select-none"
          onClick={() => setMenuOpen(false)}
        >
          <div className="w-10 h-10 rounded-lg bg-blue-600 text-white font-extrabold flex items-center justify-center text-lg tracking-tight group-hover:scale-105 transition-transform duration-200">
            MA
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-base sm:text-lg text-gray-900 leading-tight group-hover:text-blue-600 transition-colors">
              Mohd Mizna Ansari
            </span>
            <span className="text-xs text-gray-500 font-medium">
              Full Stack Developer
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-1 lg:gap-2">
          {navItems.map((item) => {
            const active = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={clsx(
                  "px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-200",
                  active
                    ? "bg-blue-50 text-blue-600 font-bold"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                )}
              >
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Right Action / Contact Button */}
        <div className="flex items-center gap-3">
          <Link
            href="/contact"
            className="hidden sm:inline-flex items-center gap-1.5 h-11 px-5 rounded-md bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all duration-200"
          >
            <span>Let&apos;s Connect</span>
            <ArrowUpRight className="w-4 h-4" />
          </Link>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-gray-900 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Flat Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <div className="flex flex-col space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={clsx(
                    "px-4 py-3 rounded-md text-base font-semibold transition-colors",
                    active
                      ? "bg-blue-50 text-blue-600"
                      : "text-gray-700 hover:bg-gray-100"
                  )}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>

          <div className="pt-3 border-t border-gray-100 flex flex-col gap-2">
            <div className="flex items-center gap-2 text-xs text-gray-500 font-medium px-2">
              <Mail className="w-3.5 h-3.5 text-blue-600" />
              <span>miznaansari@gmail.com</span>
            </div>
            <Link
              href="/contact"
              onClick={() => setMenuOpen(false)}
              className="w-full h-12 rounded-md bg-blue-600 text-white font-semibold flex items-center justify-center gap-2 text-sm mt-1"
            >
              <span>Get in Touch</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
