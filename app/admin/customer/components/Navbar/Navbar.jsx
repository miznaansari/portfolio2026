"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { usePathname, useRouter } from "next/navigation";
import {
  FolderKanban,
  Briefcase,
  Mail,
  ExternalLink,
  LogOut,
  Menu,
  X,
  Shield,
} from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const navRef = useRef(null);

  // If on admin login page, don't show full navigation
  const isLoginPage = pathname === "/admin";

  const navItems = [
    { name: "Projects", href: "/admin/projects", icon: FolderKanban },
    { name: "Experience", href: "/admin/experience", icon: Briefcase },
    { name: "Messages", href: "/admin/contact", icon: Mail },
  ];

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/admin/api/auth/logout", { method: "POST" });
      router.push("/admin");
      router.refresh();
    } catch {
      router.push("/admin");
    } finally {
      setLoggingOut(false);
    }
  };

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
      aria-label="Admin Navigation"
      className="sticky top-0 left-0 w-full z-50 bg-white border-b border-gray-200"
    >
      <div className="max-w-7xl mx-auto h-16 sm:h-20 flex items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand / Logo */}
        <Link
          href="/admin/projects"
          className="flex items-center gap-3 group select-none"
          onClick={() => setMenuOpen(false)}
        >
          <div className="w-10 h-10 rounded-lg bg-blue-600 text-white font-black flex items-center justify-center text-lg tracking-tight group-hover:scale-105 transition-transform duration-200">
            MA
          </div>
          <div className="flex flex-col">
            <div className="flex items-center gap-2">
              <span className="font-bold text-base sm:text-lg text-gray-900 leading-tight">
                Mohd Mizna Ansari
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-extrabold uppercase bg-blue-100 text-blue-700">
                <Shield className="w-3 h-3" /> Admin
              </span>
            </div>
            <span className="text-xs text-gray-500 font-medium">
              Portfolio Content Manager
            </span>
          </div>
        </Link>

        {/* Desktop Nav Links (Visible when logged in) */}
        {!isLoginPage && (
          <nav className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const active = pathname.startsWith(item.href);
              const Icon = item.icon;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={clsx(
                    "flex items-center gap-2 px-3.5 py-2 rounded-md text-sm font-semibold transition-all duration-200",
                    active
                      ? "bg-blue-50 text-blue-600 font-bold"
                      : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        )}

        {/* Right Action / Switch Site & Logout */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md border border-gray-200 text-gray-700 hover:bg-gray-100 text-xs sm:text-sm font-semibold transition-colors"
          >
            <span>View Site</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          {!isLoginPage && (
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{loggingOut ? "Exiting..." : "Logout"}</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          {!isLoginPage && (
            <button
              onClick={() => setMenuOpen((prev) => !prev)}
              className="md:hidden p-2 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && !isLoginPage && (
        <div className="md:hidden border-t border-gray-200 bg-white px-4 pt-3 pb-6 space-y-2">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            const Icon = item.icon;

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className={clsx(
                  "flex items-center gap-3 px-4 py-3 rounded-md text-base font-semibold transition-colors",
                  active
                    ? "bg-blue-50 text-blue-600"
                    : "text-gray-700 hover:bg-gray-100"
                )}
              >
                <Icon className="w-5 h-5 text-gray-500" />
                <span>{item.name}</span>
              </Link>
            );
          })}

          <div className="pt-3 border-t border-gray-100">
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full h-11 rounded-md bg-rose-50 text-rose-700 font-semibold flex items-center justify-center gap-2 text-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>{loggingOut ? "Exiting..." : "Logout of Admin"}</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
