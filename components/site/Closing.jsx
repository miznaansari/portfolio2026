"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { profile } from "@/lib/portfolio-data";
import { ScrollTrigger, gsap } from "../motion/gsap";
import { core } from "../motion/core";
import { useScene } from "../motion/useScene";

function build(el, { motion, wide }) {
  ScrollTrigger.create({
    trigger: el,
    start: "top 65%",
    end: "bottom top",
    onToggle: ({ isActive }) => isActive && core.reset({ y: 0.06, scale: wide ? 1.15 : 1.2, opacity: 0.85 }),
  });
  if (!motion) return;
  gsap.from(gsap.utils.toArray(".closing-line > span", el), {
    yPercent: 112,
    ease: "none",
    stagger: 0.12,
    scrollTrigger: { trigger: el, start: "top 70%", end: "top 22%", scrub: true },
  });
}

export default function Closing() {
  const root = useRef(null);
  useScene(root, build);

  return (
    <section ref={root} className="gutter flex min-h-[calc(100svh-112px)] flex-col justify-center gap-12 pb-[8vh] pt-[14vh]">
      <h2 className="text-[clamp(30px,9vw,150px)] font-extrabold leading-[0.92]">
        {["Let’s build", "impactful web", "products together."].map((line) => (
          <span key={line} className="closing-line block overflow-hidden pb-[0.14em]">
            <span className="block">{line}</span>
          </span>
        ))}
      </h2>
      <div className="flex flex-col items-start gap-8 wide:flex-row wide:items-center wide:justify-between">
        <a href={`mailto:${profile.email}`} className="line-link break-all text-[clamp(20px,2.6vw,38px)] font-semibold">
          {profile.email}
        </a>
        <div className="flex items-center gap-7">
          <Link href="/contact" className="btn-violet">
            Send a message
          </Link>
          <a
            href={profile.linkedin}
            target="_blank"
            rel="noreferrer"
            className="line-link inline-flex items-center gap-1.5 text-[15px] font-semibold"
          >
            LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  );
}
