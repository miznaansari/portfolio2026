"use client";

import { useRef, useState } from "react";
import { profile } from "@/lib/portfolio-data";
import { gsap } from "../motion/gsap";
import { core } from "../motion/core";
import { useScene } from "../motion/useScene";

const EMPTY = { name: "", email: "", countryCode: "+91", subject: "", message: "", phone: "" };
const COUNTRY_CODES = ["+91", "+1", "+44", "+61", "+971"];

const RULES = {
  name: (v) => v.trim().length >= 2 || "Name must be at least 2 characters",
  email: (v) => /^\S+@\S+\.\S+$/.test(v.trim()) || "Please enter a valid email address",
  phone: (v) => /^\d{10}$/.test(v) || "Phone number must be exactly 10 digits",
  subject: (v) => v.trim().length <= 120 || "Subject should be 120 characters or less",
  message: (v) => v.trim().length >= 10 || "Message must be at least 10 characters",
};
const REQUIRED = ["name", "email", "phone", "message"];

// The object starts restless and settles as the form fills in.
const settle = (form) => {
  const done = REQUIRED.filter((key) => RULES[key](form[key]) === true).length;
  const wide = window.innerWidth >= 900;
  core.reset({
    x: wide ? -0.52 : 0.4,
    y: wide ? -0.8 : 0.6,
    scale: wide ? 0.66 : 0.55,
    opacity: wide ? 1 : 0.4,
    amp: 0.42 - done * 0.09,
    spike: 0.24 - done * 0.06,
    twist: 0.6 - done * 0.15,
  });
};

function build(el, { motion }) {
  settle(EMPTY);
  if (!motion) return;
  gsap.from(gsap.utils.toArray(".form-row", el), {
    y: 36,
    opacity: 0,
    duration: 0.8,
    ease: "power3.out",
    stagger: 0.07,
    delay: 0.2,
  });
}

function Field({ name, label, error, children }) {
  return (
    <div className="form-row">
      <label htmlFor={name} className="text-[15px] font-semibold text-soft">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${name}-error`} className="mt-2 text-[14px] text-alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ContactForm() {
  const root = useRef(null);
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", message: "" });
  const [errors, setErrors] = useState({});
  useScene(root, build);

  const change = (e) => {
    const { name, value } = e.target;
    const next = { ...form, [name]: name === "phone" ? value.replace(/\D/g, "").slice(0, 10) : value };
    setForm(next);
    setErrors((prev) => ({ ...prev, [name]: "" }));
    settle(next);
  };

  const submit = async (e) => {
    e.preventDefault();
    const found = {};
    for (const [key, rule] of Object.entries(RULES)) {
      const result = rule(form[key]);
      if (result !== true) found[key] = result;
    }
    setErrors(found);
    const firstBad = Object.keys(found)[0];
    if (firstBad) {
      document.getElementById(firstBad)?.focus();
      return;
    }

    setLoading(true);
    setStatus({ type: "", message: "" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setStatus({ type: "success", message: "Message sent. I will get back to you shortly." });
        setForm(EMPTY);
      } else {
        setStatus({ type: "error", message: data.error || "Unable to send message. Please try again." });
      }
    } catch {
      setStatus({
        type: "error",
        message: `The message did not go through. Please email ${profile.email} instead.`,
      });
    }
    setLoading(false);
  };

  const bind = (name) => ({
    id: name,
    name,
    value: form[name],
    onChange: change,
    className: "field",
    "aria-invalid": errors[name] ? "true" : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <section
      ref={root}
      className="gutter grid min-h-svh gap-14 pb-[14vh] pt-[18vh] wide:grid-cols-[5fr_7fr] wide:gap-20"
    >
      <div>
        <h1 className="text-[clamp(48px,7.4vw,120px)] font-extrabold leading-[0.93]">Let&apos;s connect</h1>
        <p className="mt-6 max-w-[27rem] text-[17px] leading-relaxed text-soft">
          Have a project in mind, an engineering opening, or want to discuss full-stack development? Reach out directly or
          send a message.
        </p>
        <ul className="mt-8 space-y-3 text-[17px]">
          <li>
            <a href={`mailto:${profile.email}`} className="line-link break-all font-semibold">
              {profile.email}
            </a>
          </li>
          <li>
            <a href={profile.linkedin} target="_blank" rel="noreferrer" className="line-link font-semibold">
              LinkedIn
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </li>
          <li className="text-muted">{profile.location}</li>
        </ul>
      </div>

      <form onSubmit={submit} noValidate className="space-y-9">
        <Field name="name" label="Your name" error={errors.name}>
          <input {...bind("name")} autoComplete="name" />
        </Field>
        <Field name="email" label="Email address" error={errors.email}>
          <input {...bind("email")} type="email" autoComplete="email" placeholder="name@company.com" />
        </Field>
        <Field name="phone" label="Mobile number, 10 digits" error={errors.phone}>
          <div className="grid grid-cols-[88px_1fr] gap-5">
            <select {...bind("countryCode")} aria-label="Country code">
              {COUNTRY_CODES.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
            <input {...bind("phone")} inputMode="numeric" autoComplete="tel-national" placeholder="9876543210" />
          </div>
        </Field>
        <Field name="subject" label="Subject (optional)" error={errors.subject}>
          <input {...bind("subject")} placeholder="Full-stack role opportunity" />
        </Field>
        <Field name="message" label="Message" error={errors.message}>
          <textarea {...bind("message")} rows={4} className="field resize-none" />
        </Field>

        <div className="form-row flex flex-wrap items-center gap-6">
          <button type="submit" disabled={loading} className="btn-violet disabled:opacity-60">
            {loading ? "Sending" : "Send message"}
          </button>
          <p role="status" className={status.type === "error" ? "text-[15px] text-alert" : "text-[15px] text-violet-pale"}>
            {status.message}
          </p>
        </div>
      </form>
    </section>
  );
}
