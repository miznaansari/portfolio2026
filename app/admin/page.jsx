"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import clsx from "clsx";
import {
  ShieldCheck,
  Eye,
  EyeOff,
  Copy,
  Check,
  X,
  ArrowRight,
  Lock,
  Mail,
  ExternalLink,
} from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showGuestAccess, setShowGuestAccess] = useState(false);
  const [copiedField, setCopiedField] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const copyToClipboard = async (value, field) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(""), 1500);
    } catch {
      setError("Unable to copy to clipboard.");
    }
  };

  const handleFillGuest = () => {
    setEmail("guest@gmail.com");
    setPassword("12345678");
    setShowGuestAccess(false);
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
        setError(data?.message || "Invalid credentials. Please verify and try again.");
        return;
      }

      router.push("/admin/projects");
      router.refresh();
    } catch {
      setError("Unable to connect to the authentication service.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
      {/* Container */}
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 bg-white border-2 border-gray-200 rounded-lg overflow-hidden">
        {/* Left Poster Column */}
        <div className="md:col-span-5 bg-blue-600 text-white p-8 sm:p-10 flex flex-col justify-between">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-white text-blue-600 font-extrabold flex items-center justify-center text-lg">
                MA
              </div>
              <div>
                <span className="font-bold text-base block leading-tight">
                  Mohd Mizna Ansari
                </span>
                <span className="text-xs text-blue-200">
                  Admin System Portal
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-4">
              <span className="px-2.5 py-1 rounded bg-blue-700 text-xs font-bold uppercase tracking-wider inline-block">
                Secure Access
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight leading-tight">
                Portfolio Content Engine
              </h1>
              <p className="text-sm text-blue-100 leading-relaxed pt-1">
                Manage live projects, work experiences, technical skills, and incoming client inquiries.
              </p>
            </div>
          </div>

          <div className="pt-8 border-t border-blue-500/60 flex items-center justify-between text-xs font-semibold text-blue-100">
            <Link
              href="/"
              className="inline-flex items-center gap-1 hover:text-white transition-colors"
            >
              <span>Back to Public Site</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>

            <button
              type="button"
              onClick={() => setShowGuestAccess(true)}
              className="underline hover:text-white transition-colors cursor-pointer"
            >
              Demo Credentials
            </button>
          </div>
        </div>

        {/* Right Form Column */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Sign In to Admin
            </h2>
            <p className="text-sm text-gray-500 mt-1">
              Enter your administrative email and password to proceed.
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email Field */}
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
              >
                Admin Email Address
              </label>
              <div className="relative">
                <input
                  id="admin-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@example.com"
                  required
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-3 text-sm text-gray-900 outline-none transition-all pl-10"
                />
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-3 text-sm text-gray-900 outline-none transition-all pl-10 pr-10"
                />
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 p-1 cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              className={clsx(
                "w-full h-14 rounded-md bg-blue-600 text-white font-bold text-base flex items-center justify-center gap-2 hover:bg-blue-700 hover:scale-[1.02] active:scale-95 transition-all cursor-pointer",
                isLoading && "opacity-70 pointer-events-none"
              )}
            >
              <span>{isLoading ? "Validating Session..." : "Sign In to Console"}</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          </form>

          {/* Quick Demo Helper */}
          <div className="mt-6 pt-6 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
            <span>Testing access?</span>
            <button
              type="button"
              onClick={handleFillGuest}
              className="text-blue-600 font-bold hover:underline cursor-pointer"
            >
              Auto-fill Demo Credentials
            </button>
          </div>
        </div>
      </div>

      {/* Guest Credentials Modal (Flat Design) */}
      {showGuestAccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md bg-white border-2 border-gray-900 rounded-lg p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Demo Admin Credentials
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Pre-configured viewer account for test assessment.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuestAccess(false)}
                className="p-1 rounded text-gray-400 hover:text-gray-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="bg-gray-100 p-3 rounded-md flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-500 block">
                    Email
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    guest@gmail.com
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard("guest@gmail.com", "email")}
                  className="px-2.5 py-1 rounded bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-1 cursor-pointer"
                >
                  {copiedField === "email" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedField === "email" ? "Copied" : "Copy"}</span>
                </button>
              </div>

              <div className="bg-gray-100 p-3 rounded-md flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-500 block">
                    Password
                  </span>
                  <span className="text-sm font-semibold text-gray-900">
                    12345678
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => copyToClipboard("12345678", "password")}
                  className="px-2.5 py-1 rounded bg-white border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-1 cursor-pointer"
                >
                  {copiedField === "password" ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedField === "password" ? "Copied" : "Copy"}</span>
                </button>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={handleFillGuest}
                className="flex-1 h-11 rounded-md bg-blue-600 text-white font-bold text-xs uppercase hover:bg-blue-700 cursor-pointer"
              >
                Apply to Form &amp; Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
