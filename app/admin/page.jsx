"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { AnimatePresence, motion } from "framer-motion";
import {
  CheckIcon,
  ClipboardDocumentIcon,
  EyeIcon,
  EyeSlashIcon,
  MoonIcon,
  SunIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

function resolvePreferredTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "dark" || saved === "light") return saved;

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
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

export default function AdminLoginPage() {
  const router = useRouter();
  const [themeMode, setThemeMode] = useState("light");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showGuestAccess, setShowGuestAccess] = useState(false);
  const [copiedField, setCopiedField] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const initialTheme = localStorage.getItem("theme") || readCurrentTheme() || resolvePreferredTheme();

    setThemeMode(initialTheme);
    applyTheme(initialTheme);

    const observer = new MutationObserver(() => {
      setThemeMode(readCurrentTheme());
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  const toggleTheme = () => {
    const next = themeMode === "dark" ? "light" : "dark";
    setThemeMode(next);
    localStorage.setItem("theme", next);
    applyTheme(next);
  };

  useEffect(() => {
    if (!showGuestAccess) return undefined;

    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowGuestAccess(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showGuestAccess]);

  const copyToClipboard = async (value, field) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(""), 1400);
    } catch {
      setError("Unable to copy right now. Please copy manually.");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/admin/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(data?.message || "Login failed. Please check your credentials.");
        return;
      }

      router.push("/admin/projects");
      router.refresh();
    } catch (submitError) {
      setError("Unable to login right now. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main
      className={clsx(
        "relative min-h-screen overflow-hidden px-4 py-28 md:px-10 transition-colors duration-500",
        "bg-[radial-gradient(circle_at_10%_10%,#f5f8ff_0%,#f4f4f7_45%,#ececf2_100%)]",
        "dark:bg-[radial-gradient(circle_at_12%_14%,#111827_0%,#0a0a0f_45%,#05050a_100%)]"
      )}
    >
      <div className="pointer-events-none absolute -top-20 left-1/4 h-72 w-72 rounded-full bg-cyan-300/25 blur-3xl dark:bg-cyan-500/10" />
      <div className="pointer-events-none absolute bottom-0 -right-24 h-72 w-72 rounded-full bg-rose-300/20 blur-3xl dark:bg-indigo-500/15" />

      <section className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-8 rounded-3xl border border-white/65 bg-white/70 p-5 shadow-[0_18px_45px_rgba(15,23,42,0.10)] backdrop-blur-xl md:grid-cols-2 md:p-8 dark:border-white/10 dark:bg-slate-900/35 dark:shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="inline-flex items-center gap-3">
              <img src="/icons/android-chrome-512x512.png" alt="Logo" className="h-9 w-9 rounded-full object-cover" />
              <span className="text-lg font-semibold text-gray-800 dark:text-white">Mohd Mizna Ansari</span>
            </Link>

            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-xl border border-gray-200/80 bg-white/70 p-2 text-gray-600 transition hover:scale-105 dark:border-white/10 dark:bg-white/10 dark:text-gray-200"
              aria-label={`Switch to ${themeMode === "dark" ? "light" : "dark"} mode`}
            >
              {themeMode === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </button>
          </div>

          <p className="text-xl text-gray-500 dark:text-gray-300">Hello, I&apos;m</p>
          <h1 className="text-4xl font-bold leading-tight text-gray-900 md:text-6xl dark:text-white">Admin Login</h1>

          <p className="max-w-xl text-base leading-relaxed text-gray-600 dark:text-gray-300 md:text-lg">
            Sign in to manage projects, messages, and your portfolio dashboard.
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/"
              className="rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-5 py-2.5 font-semibold text-white shadow-[0_12px_28px_rgba(244,63,94,0.35)] transition hover:-translate-y-0.5"
            >
              Back to Site
            </Link>
            <button
              type="button"
              onClick={() => setShowGuestAccess((prev) => !prev)}
              className="rounded-xl border border-gray-300 bg-white/65 px-5 py-2.5 text-gray-700 transition hover:bg-white dark:border-white/10 dark:bg-white/5 dark:text-gray-200 dark:hover:bg-white/10"
            >
              Need Access?
            </button>
          </div>

        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="rounded-2xl border border-gray-200/80 bg-white/85 p-6 shadow-[0_14px_34px_rgba(15,23,42,0.12)] dark:border-white/10 dark:bg-slate-900/50"
        >
          <div className="mb-5">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Welcome back</h2>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">Enter your admin credentials to continue.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="admin-email" className="text-sm font-medium text-gray-700 dark:text-gray-200">
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/50 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                placeholder="admin@example.com"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="admin-password" className="text-sm font-medium text-gray-700 dark:text-gray-200">
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2.5 pr-11 text-sm text-gray-900 outline-none transition focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/50 dark:text-white dark:focus:border-sky-400 dark:focus:ring-sky-500/20"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/10 dark:text-rose-300">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-cyan-500 px-4 py-2.5 font-semibold text-white shadow-[0_12px_30px_rgba(14,165,233,0.35)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </motion.div>
      </section>

      <AnimatePresence>
        {showGuestAccess && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/45 px-4"
            onClick={() => setShowGuestAccess(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-sky-200 bg-white p-5 shadow-[0_18px_45px_rgba(15,23,42,0.25)] dark:border-sky-400/30 dark:bg-slate-900"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Guest Access</h3>
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-300">Use the demo credentials below.</p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowGuestAccess(false)}
                  className="rounded-lg p-1.5 text-gray-500 transition hover:bg-gray-100 hover:text-gray-700 dark:text-gray-300 dark:hover:bg-white/10 dark:hover:text-white"
                  aria-label="Close guest access dialog"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-3">
                <div className="rounded-xl border border-gray-200 bg-gray-50/80 p-3 dark:border-white/10 dark:bg-slate-950/40">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-300">Email</p>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">guest@gmail.com</p>
                    <button
                      type="button"
                      onClick={() => copyToClipboard("guest@gmail.com", "email")}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-white/10 dark:bg-white/5 dark:text-gray-200 dark:hover:bg-white/10"
                    >
                      {copiedField === "email" ? <CheckIcon className="h-4 w-4" /> : <ClipboardDocumentIcon className="h-4 w-4" />}
                      {copiedField === "email" ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-gray-50/80 p-3 dark:border-white/10 dark:bg-slate-950/40">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-300">Password</p>
                  <div className="mt-1 flex items-center justify-between gap-3">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">12345678</p>
                    <button
                      type="button"
                      onClick={() => copyToClipboard("12345678", "password")}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-white/10 dark:bg-white/5 dark:text-gray-200 dark:hover:bg-white/10"
                    >
                      {copiedField === "password" ? <CheckIcon className="h-4 w-4" /> : <ClipboardDocumentIcon className="h-4 w-4" />}
                      {copiedField === "password" ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
