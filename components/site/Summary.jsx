"use client";

import { useRef } from "react";
import { profile } from "@/lib/portfolio-data";
import { gsap } from "../motion/gsap";
import { core } from "../motion/core";
import { useScene } from "../motion/useScene";

const TECH = /^(Next\.js|React|Node\.js|Prisma|MySQL|Redis|BullMQ)/;

function build(el, { motion }) {
  if (!motion) return;
  const q = gsap.utils.selector(el);

  gsap.fromTo(
    q(".word"),
    { opacity: 0.14 },
    {
      opacity: 1,
      ease: "none",
      stagger: 0.12,
      scrollTrigger: {
        trigger: q(".summary-text")[0],
        start: "top 78%",
        end: "bottom 52%",
        scrub: true,
        onToggle: ({ isActive }) => isActive && core.reset({ scale: 3.3, opacity: 0.3, amp: 0.42 }),
      },
    }
  );
  gsap.from(q(".intro-line > span"), {
    yPercent: 110,
    duration: 1,
    ease: "power4.out",
    stagger: 0.1,
    scrollTrigger: { trigger: q(".intro")[0], start: "top 75%" },
  });
}

export default function Summary() {
  const root = useRef(null);
  useScene(root, build);

  return (
    <section ref={root} className="gutter pb-[22vh] pt-[16vh]">
      <p className="summary-text max-w-[1150px] text-[clamp(26px,3.9vw,60px)] font-semibold leading-[1.18] tracking-[-0.03em]">
        {profile.summary.split(" ").map((word, i) => (
          <span key={i}>
            <span className={TECH.test(word) ? "word text-violet-pale" : "word"}>{word}</span>{" "}
          </span>
        ))}
      </p>

      <div className="intro mt-[26vh] flex flex-col gap-6 wide:flex-row wide:items-end wide:justify-between">
        <h2 className="text-[clamp(44px,8vw,128px)] font-extrabold leading-[0.94]">
          <span className="intro-line block overflow-hidden pb-[0.12em]">
            <span className="block">Six projects,</span>
          </span>
          <span className="intro-line block overflow-hidden pb-[0.12em]">
            <span className="block">all live.</span>
          </span>
        </h2>
        <p className="max-w-[22rem] text-[17px] leading-relaxed text-soft wide:pb-4">
          Each one is a working scene. Scroll to run it, then drag, click and break it yourself.
        </p>
      </div>
    </section>
  );
}
