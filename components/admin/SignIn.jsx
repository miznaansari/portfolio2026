"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import CoreObject from "@/components/site/CoreObject";
import { core } from "@/components/motion/core";
import { gsap, prefersStill } from "@/components/motion/gsap";
import { send } from "./send";

const DEMO = { email: "guest@gmail.com", password: "12345678" };

// The same object as on the site. It is restless until both fields are filled.
const settle = ({ email, password }) => {
  const done = (/^\S+@\S+\.\S+$/.test(email) ? 1 : 0) + (password.length > 5 ? 1 : 0);
  const wide = window.innerWidth >= 900;
  core.reset({
    x: wide ? 0.46 : 0.5,
    y: wide ? 0 : 0.74,
    scale: wide ? 1.05 : 0.6,
    opacity: wide ? 1 : 0.55,
    amp: 0.36 - done * 0.13,
    twist: 0.9 - done * 0.4,
  });
};

export default function SignIn() {
  const root = useRef(null);
  const [form, setForm] = useState({ email: "", password: "" });
  const [shown, setShown] = useState(false);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    settle({ email: "", password: "" });
    if (prefersStill()) return undefined;
    const tween = gsap.from(root.current.querySelectorAll(".enter"), {
      y: 32,
      opacity: 0,
      duration: 0.8,
      ease: "power3.out",
      stagger: 0.07,
    });
    return () => tween.revert();
  }, []);

  const change = (event) => {
    const next = { ...form, [event.target.name]: event.target.value };
    setForm(next);
    setError("");
    settle(next);
  };

  const signIn = async (details, which) => {
    setBusy(which);
    setError("");
    try {
      await send("auth/login", { body: details });
      core.kick(0.26);
      window.location.assign("/admin/contact");
    } catch (failure) {
      setError(failure.message);
      setBusy(null);
    }
  };

  return (
    <>
      <CoreObject />
      <main ref={root} className="gutter relative z-10 flex min-h-svh flex-col">
        <Link href="/" className="btn-text mt-3 self-start">
          <ArrowLeft size={17} aria-hidden="true" /> Back to the site
        </Link>

        <div className="my-auto w-full max-w-[29rem] py-10">
          <h1 className="enter text-[clamp(48px,7.4vw,112px)] font-extrabold leading-[0.93]">Sign in</h1>
          <p className="enter mt-5 text-[17px] leading-relaxed text-soft">
            Manage the projects, experience and messages of this portfolio.
          </p>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              signIn(form, "own");
            }}
            className="mt-10 space-y-8"
          >
            <div className="enter">
              <label htmlFor="email" className="text-[15px] font-semibold text-soft">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="username"
                value={form.email}
                onChange={change}
                className="field"
              />
            </div>
            <div className="enter">
              <label htmlFor="password" className="text-[15px] font-semibold text-soft">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={shown ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={change}
                  aria-describedby={error ? "sign-in-error" : undefined}
                  className="field !pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShown((value) => !value)}
                  aria-label={shown ? "Hide password" : "Show password"}
                  className="btn-icon absolute bottom-1.5 right-0"
                >
                  {shown ? <EyeOff size={19} aria-hidden="true" /> : <Eye size={19} aria-hidden="true" />}
                </button>
              </div>
            </div>

            <div className="enter">
              <p role="alert" id="sign-in-error" className="text-[15px] text-alert empty:hidden">
                {error}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-7 gap-y-2">
                <button type="submit" disabled={Boolean(busy)} className="btn-violet">
                  {busy === "own" ? "Signing in" : "Sign in"}
                </button>
                <button type="button" disabled={Boolean(busy)} onClick={() => signIn(DEMO, "demo")} className="btn-text">
                  {busy === "demo" ? "Opening the demo" : "Try the demo account"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </main>
    </>
  );
}
