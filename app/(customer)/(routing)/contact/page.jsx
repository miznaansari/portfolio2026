"use client";

import { useState } from "react";
import clsx from "clsx";
import {
  Mail,
  MapPin,
  Linkedin,
  Globe,
  ArrowUpRight,
  CheckCircle2,
  AlertCircle,
  MessageSquare,
} from "lucide-react";

export default function ContactPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    countryCode: "+91",
    subject: "",
    message: "",
    phone: "",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [errors, setErrors] = useState({});

  const countryCodes = ["+91", "+1", "+44", "+61", "+971"];

  const validateForm = () => {
    const nextErrors = {};

    if (!form.name.trim() || form.name.trim().length < 2) {
      nextErrors.name = "Name must be at least 2 characters";
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      nextErrors.email = "Please enter a valid email address";
    }

    if (!/^\+\d{1,4}$/.test(form.countryCode)) {
      nextErrors.countryCode = "Invalid country code";
    }

    if (!/^\d{10}$/.test(form.phone)) {
      nextErrors.phone = "Phone number must be exactly 10 digits";
    }

    if (form.subject.trim().length > 120) {
      nextErrors.subject = "Subject should be 120 characters or less";
    }

    if (!form.message.trim() || form.message.trim().length < 10) {
      nextErrors.message = "Message must be at least 10 characters";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextValue =
      name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value;

    setForm({ ...form, [name]: nextValue });
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);
    setStatus({ type: "", message: "" });

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus({
          type: "success",
          message: "Thank you! Your message has been sent successfully. I will get back to you shortly.",
        });
        setForm({
          name: "",
          email: "",
          countryCode: "+91",
          subject: "",
          message: "",
          phone: "",
        });
      } else {
        setStatus({
          type: "error",
          message: data.error || "Unable to send message. Please try again.",
        });
      }
    } catch {
      setStatus({
        type: "error",
        message: "Network or server error. Please try reaching directly via email.",
      });
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-24">
      {/* =========================================================================
          HERO BANNER: FLAT DESIGN
      ========================================================================= */}
      <section className="w-full bg-gray-50 border-b border-gray-200 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
            <MessageSquare className="w-3.5 h-3.5" /> Direct Contact
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
            Let&apos;s Connect
          </h1>
          <p className="mt-3 text-base sm:text-lg text-gray-600 max-w-2xl leading-relaxed">
            Have a project in mind, an engineering opening, or want to discuss full-stack development? Reach out directly or send a message below.
          </p>
        </div>
      </section>

      {/* =========================================================================
          MAIN CONTACT CONTENT: FLAT SPLIT LAYOUT
      ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* LEFT: DIRECT CONTACT DETAILS */}
          <div className="lg:col-span-5 space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Contact Information
            </h2>

            <div className="space-y-4">
              {/* Email Card */}
              <a
                href="mailto:miznaansari@gmail.com"
                className="block bg-gray-50 border border-gray-200 rounded-lg p-5 hover:bg-blue-50/50 hover:border-blue-400 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block">
                      Email Address
                    </span>
                    <span className="text-base sm:text-lg font-bold text-gray-900 break-all">
                      miznaansari@gmail.com
                    </span>
                  </div>
                </div>
              </a>

              {/* Location Card */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-md bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-gray-500 block">
                      Location
                    </span>
                    <span className="text-base sm:text-lg font-bold text-gray-900">
                      Mau, Uttar Pradesh
                    </span>
                  </div>
                </div>
              </div>

              {/* Online Profiles */}
              <div className="grid grid-cols-2 gap-4">
                <a
                  href="https://www.linkedin.com/in/miznaansari"
                  target="_blank"
                  rel="noreferrer"
                  className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center gap-2.5 text-gray-900 font-semibold hover:bg-blue-50 hover:text-blue-600 transition-colors"
                >
                  <Linkedin className="w-4 h-4 text-blue-600" />
                  <span className="text-sm">LinkedIn</span>
                </a>

                <a
                  href="https://mizna2026.vercel.app"
                  target="_blank"
                  rel="noreferrer"
                  className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex items-center gap-2.5 text-gray-900 font-semibold hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                >
                  <Globe className="w-4 h-4 text-emerald-600" />
                  <span className="text-sm">Live Portfolio</span>
                </a>
              </div>
            </div>
          </div>

          {/* RIGHT: FLAT CONTACT FORM */}
          <div className="lg:col-span-7 bg-gray-50 border border-gray-200 rounded-lg p-6 sm:p-10">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Send a Message
            </h2>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Your Name *
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. John Doe"
                  className="w-full bg-white border border-gray-200 focus:border-2 focus:border-blue-600 rounded-md px-4 py-3 text-sm text-gray-900 outline-none transition-all"
                />
                {errors.name && (
                  <p className="text-xs text-rose-600 font-semibold mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.name}
                  </p>
                )}
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Email Address *
                </label>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="e.g. name@company.com"
                  className="w-full bg-white border border-gray-200 focus:border-2 focus:border-blue-600 rounded-md px-4 py-3 text-sm text-gray-900 outline-none transition-all"
                />
                {errors.email && (
                  <p className="text-xs text-rose-600 font-semibold mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.email}
                  </p>
                )}
              </div>

              {/* Phone + Country Code */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Mobile Number (10 Digits) *
                </label>
                <div className="grid grid-cols-[100px_1fr] gap-3">
                  <select
                    name="countryCode"
                    value={form.countryCode}
                    onChange={handleChange}
                    className="bg-white border border-gray-200 focus:border-2 focus:border-blue-600 rounded-md px-3 py-3 text-sm font-semibold text-gray-900 outline-none cursor-pointer"
                  >
                    {countryCodes.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="e.g. 9876543210"
                    inputMode="numeric"
                    className="w-full bg-white border border-gray-200 focus:border-2 focus:border-blue-600 rounded-md px-4 py-3 text-sm text-gray-900 outline-none transition-all"
                  />
                </div>
                {errors.phone && (
                  <p className="text-xs text-rose-600 font-semibold mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.phone}
                  </p>
                )}
              </div>

              {/* Subject */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Subject
                </label>
                <input
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="e.g. Full-Stack Role Opportunity"
                  className="w-full bg-white border border-gray-200 focus:border-2 focus:border-blue-600 rounded-md px-4 py-3 text-sm text-gray-900 outline-none transition-all"
                />
                {errors.subject && (
                  <p className="text-xs text-rose-600 font-semibold mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.subject}
                  </p>
                )}
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Message Details *
                </label>
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Write your message or inquiry..."
                  className="w-full bg-white border border-gray-200 focus:border-2 focus:border-blue-600 rounded-md px-4 py-3 text-sm text-gray-900 outline-none transition-all resize-none"
                />
                {errors.message && (
                  <p className="text-xs text-rose-600 font-semibold mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.message}
                  </p>
                )}
              </div>

              {/* Status Notice */}
              {status.message && (
                <div
                  className={clsx(
                    "p-4 rounded-md text-sm font-semibold flex items-center gap-2",
                    status.type === "success"
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                      : "bg-rose-100 text-rose-800 border border-rose-200"
                  )}
                >
                  {status.type === "success" ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
                  )}
                  <span>{status.message}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={clsx(
                  "w-full h-14 rounded-md bg-blue-600 text-white font-bold text-base flex items-center justify-center gap-2 cursor-pointer",
                  "hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all duration-200",
                  loading && "opacity-60 pointer-events-none"
                )}
              >
                <span>{loading ? "Sending Message..." : "Send Message"}</span>
                <ArrowUpRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}