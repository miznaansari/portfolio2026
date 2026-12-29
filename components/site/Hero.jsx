"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { profile } from "@/lib/portfolio-data";
import { ScrollTrigger, gsap, hold, mix, scrollsNatively } from "../motion/gsap";
import { core } from "../motion/core";
import { useScene } from "../motion/useScene";
import { goToChapter } from "./projects/chapters";

function build(el, { motion, wide }) {
  core.reset({ y: wide ? -0.02 : 0.08, scale: wide ? 1 : 1.12 });
  if (!motion) return;

  const q = gsap.utils.selector(el);
  const dive = (p) => {
    core.set({
      scale: mix(wide ? 1 : 1.12, 3.3, p * p),
      opacity: mix(1, 0.34, Math.max(0, p - 0.45) / 0.55),
      amp: mix(0.3, 0.42, p),
    });
  };

  const scroll = {
    ...hold(el.closest(".pin-track"), el),
    onUpdate: (self) => dive(self.progress),
    onEnterBack: () => core.reset(),
  };
  // On touch screens CSS moves the words where it can (see globals.css), so they keep up
  // with the finger even while the page is still loading.
  if (scrollsNatively() && CSS.supports("animation-timeline: scroll()")) {
    ScrollTrigger.create(scroll);
    return;
  }

  gsap
    .timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        ...scroll,
        // A finger moves the page in uneven steps. A short glide keeps the name from copying them.
        scrub: scrollsNatively() ? 0.25 : true,
      },
    })
    .to(q(".hero-first"), { xPercent: -70, ease: "power1.in" }, 0)
    .to(q(".hero-last"), { xPercent: 70, ease: "power1.in" }, 0)
    .to(q(".hero-line"), { autoAlpha: 0, duration: 0.2 }, 0.3)
    .to(q(".hero-foot"), { autoAlpha: 0, y: 40, duration: 0.22 }, 0);
}

export default function Hero({ firstProject }) {
  const root = useRef(null);
  useScene(root, build);

  return (
    <div className="pin-track [--hold:1.1]">
      <section ref={root} className="gutter relative flex h-svh min-h-[480px] flex-col justify-between pb-[104px] pt-24 wide:min-h-[600px] wide:pb-12 wide:pt-28">
        <h1 className="flex flex-1 flex-col justify-center text-[clamp(54px,14.6vw,230px)] font-extrabold leading-[0.9]">
          <span className="hero-line hero-first block will-change-[transform,opacity]">
            <span className="unclip block">Mohd Mizna</span>
          </span>
          <span className="hero-line hero-last block text-right will-change-[transform,opacity]">
            <span className="unclip block" style={{ "--d": "0.1s" }}>
              Ansari
            </span>
          </span>
        </h1>

        <div className="hero-foot flex will-change-[transform,opacity] flex-col gap-6 wide:flex-row wide:items-end wide:justify-between wide:pr-[150px]">
          <div className="max-w-[34rem]">
            <p className="flex items-center gap-3 text-[15px] font-semibold">
              <span className="relative flex h-2 w-2">
                <span className="absolute inset-0 rounded-full bg-violet motion-safe:animate-ping" />
                <span className="h-2 w-2 rounded-full bg-violet" />
              </span>
              {profile.role}, available for opportunities
            </p>
            <p className="mt-3 text-[clamp(18px,1.7vw,24px)] font-light leading-snug text-soft">{profile.tagline}</p>
          </div>
          <div className="flex items-center gap-7">
            <button type="button" onClick={() => goToChapter(firstProject)} className="btn-violet">
              Explore projects <ArrowDown size={17} aria-hidden="true" />
            </button>
            <Link href="/contact" className="line-link text-[15px] font-semibold">
              Let&apos;s connect
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
