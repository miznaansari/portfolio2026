"use client";

import { useState } from "react";
import clsx from "clsx";
import { Mail, Phone, MapPin } from "lucide-react";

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
      nextErrors.email = "Enter a valid email address";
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
        setStatus({ type: "success", message: "Message sent successfully" });
        setForm({
          name: "",
          email: "",
          countryCode: "+91",
          subject: "",
          message: "",
          phone: "",
        });
      } else {
        setStatus({ type: "error", message: data.error || "Something went wrong" });
      }
    } catch (err) {
      setStatus({ type: "error", message: "Server error" });
    }

    setLoading(false);
  };

  return (
    <div
      className={clsx(
        "relative min-h-screen pt-[calc(var(--site-nav-h,72px)+12px)] md:pt-[calc(var(--site-nav-h,72px)+16px)] px-4 md:px-6 lg:px-8 pb-8 md:pb-10 transition-colors duration-500 overflow-x-hidden",
        "bg-[radial-gradient(circle_at_8%_10%,#e0f2fe_0%,#f8fafc_45%,#eef2ff_100%)] text-gray-900",
        "dark:bg-[radial-gradient(circle_at_12%_15%,#0f172a_0%,#0b0b0f_45%,#09090b_100%)] dark:text-white"
      )}
    >
      <div className="pointer-events-none absolute -top-20 -left-24 h-72 w-72 rounded-full bg-cyan-300/30 dark:bg-cyan-500/15 blur-3xl" />
      <div className="pointer-events-none absolute top-28 -right-24 h-72 w-72 rounded-full bg-indigo-300/20 dark:bg-indigo-500/15 blur-3xl" />

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="mb-6 md:mb-7">
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight">Contact Me</h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400 text-base md:text-lg">
            Let&apos;s connect! Feel free to reach out for any inquiries or opportunities.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-0 rounded-3xl border border-white/60 dark:border-white/10 bg-white/70 dark:bg-slate-900/35 backdrop-blur-xl shadow-[0_22px_60px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_70px_rgba(2,6,23,0.55)] overflow-hidden">
          {/* LEFT */}
          <div className="p-5 md:p-6 border-b lg:border-b-0 lg:border-r border-gray-200/80 dark:border-white/10">
            {/* <img
              src="/images/dev.png"
              alt="Contact illustration"
              className="w-full h-auto rounded-2xl border border-gray-200/80 dark:border-white/10"
            /> */}

            <div className="mt-4 rounded-2xl border border-gray-200/80 dark:border-white/10 bg-white/65 dark:bg-slate-900/45 p-4 space-y-3">
              <h3 className="text-2xl font-semibold">Contact Information</h3>

              <div className="flex items-center gap-3 rounded-xl border border-gray-200/80 dark:border-white/10 bg-white/80 dark:bg-slate-900/55 px-3 py-2.5">
                <Mail className="w-4 h-4 text-rose-400" />
                <p className="text-gray-700 dark:text-gray-200">miznaansari@gmail.com</p>
              </div>

              {/* <div className="flex items-center gap-3 rounded-xl border border-gray-200/80 dark:border-white/10 bg-white/80 dark:bg-slate-900/55 px-3 py-2.5">
                <Phone className="w-4 h-4 text-cyan-500" />
                <p className="text-gray-700 dark:text-gray-200">+91 9523216114</p>
              </div> */}

              <div className="flex items-center gap-3 rounded-xl border border-gray-200/80 dark:border-white/10 bg-white/80 dark:bg-slate-900/55 px-3 py-2.5">
                <MapPin className="w-4 h-4 text-amber-500" />
                <p className="text-gray-700 dark:text-gray-200">Basti, Uttar Pradesh</p>
              </div>
            </div>
          </div>

          {/* RIGHT */}
          <form onSubmit={handleSubmit} className="p-5 md:p-6 space-y-3 md:space-y-4">
            <h2 className="text-2xl md:text-4xl font-semibold">Send a Message</h2>

            <div>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Your Name"
                className="w-full px-4 py-3 border rounded-xl bg-white/70 dark:bg-slate-900/45 border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-sky-400"
                required
              />
              {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
            </div>

            <div>
              <input
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="Your Email"
                type="email"
                className="w-full px-4 py-3 border rounded-xl bg-white/70 dark:bg-slate-900/45 border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-sky-400"
                required
              />
              {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-[110px_1fr] gap-2">
              <div>
                <input
                  name="countryCode"
                  value={form.countryCode}
                  onChange={handleChange}
                  list="country-code-options"
                  placeholder="+91"
                  maxLength={5}
                  inputMode="text"
                  className="w-full px-3 py-3 border rounded-xl bg-white/70 dark:bg-slate-900/45 border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-sky-400"
                />
                <datalist id="country-code-options">
                  {countryCodes.map((code) => (
                    <option key={code} value={code} />
                  ))}
                </datalist>
                {errors.countryCode && <p className="text-xs text-rose-500 mt-1">{errors.countryCode}</p>}
              </div>

              <div>
                <input
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  inputMode="numeric"
                  className="w-full px-4 py-3 border rounded-xl bg-white/70 dark:bg-slate-900/45 border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-sky-400"
                  required
                />
                {errors.phone && <p className="text-xs text-rose-500 mt-1">{errors.phone}</p>}
              </div>
            </div>

            <div>
              <input
                name="subject"
                value={form.subject}
                onChange={handleChange}
                placeholder="Subject"
                className="w-full px-4 py-3 border rounded-xl bg-white/70 dark:bg-slate-900/45 border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-sky-400"
              />
              {errors.subject && <p className="text-xs text-rose-500 mt-1">{errors.subject}</p>}
            </div>

            <div>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Your Message"
                className="w-full px-4 py-3 border rounded-xl bg-white/70 dark:bg-slate-900/45 border-gray-200 dark:border-white/10 outline-none focus:ring-2 focus:ring-sky-400 h-28 md:h-32"
                required
              />
              {errors.message && <p className="text-xs text-rose-500 mt-1">{errors.message}</p>}
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-[#0ea5e9] to-[#22d3ee] text-white py-3 rounded-xl font-semibold shadow-[0_12px_30px_rgba(14,165,233,0.35)] hover:-translate-y-0.5 transition disabled:opacity-70"
            >
              {loading ? "Sending..." : "Send Message"}
            </button>

            {status.message && (
              <p className={clsx(
                "text-sm",
                status.type === "success" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500"
              )}>
                {status.message}
              </p>
            )}

            <div className="pt-1 text-center text-gray-400 text-sm tracking-[0.2em]">
              {"<//Coding | Learning | Building>"}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}