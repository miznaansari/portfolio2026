"use client";

import { useRef } from "react";
import { education } from "@/lib/portfolio-data";
import { gsap } from "../motion/gsap";
import { useScene } from "../motion/useScene";

function build(el, { motion }) {
  if (!motion) return;
  gsap.utils.toArray(".degree", el).forEach((row, i) => {
    const node = row.querySelector(".score");
    const { score, decimals } = education[i];
    const count = { value: 0 };
    gsap
      .timeline({ scrollTrigger: { trigger: row, start: "top 88%", end: "top 38%", scrub: true }, defaults: { ease: "none" } })
      .from(row.querySelector(".rule"), { scaleX: 0, duration: 0.5 }, 0)
      .to(
        count,
        {
          value: score,
          duration: 0.8,
          onUpdate: () => {
            node.textContent = count.value.toFixed(decimals);
          },
        },
        0
      )
      .from(row.querySelector(".degree-text"), { x: 70, opacity: 0, duration: 0.6 }, 0.2);
  });
}

export default function Education() {
  const root = useRef(null);
  useScene(root, build);

  return (
    <section ref={root} className="gutter py-[14vh]">
      <h2 className="text-[clamp(36px,5vw,80px)] font-extrabold leading-[0.98]">Education</h2>
      <ol className="mt-[7vh]">
        {education.map((item) => (
          <li key={item.degree} className="degree relative py-8 wide:py-10">
            <span aria-hidden="true" className="rule absolute inset-x-0 top-0 h-px origin-left bg-[#3a3642]" />
            <div className="flex flex-col gap-3 wide:flex-row wide:items-center wide:gap-16">
              <p className="w-full shrink-0 text-[clamp(72px,13vw,210px)] font-extrabold leading-[0.9] tracking-[-0.06em] tabular-nums wide:w-[42%]">
                <span className="score">{item.score.toFixed(item.decimals)}</span>
                {item.suffix}
                <span className="ml-3 align-baseline text-[16px] font-normal tracking-normal text-muted">{item.unit}</span>
              </p>
              <div className="degree-text">
                <h3 className="text-[clamp(21px,2.3vw,34px)] font-semibold leading-tight tracking-[-0.03em]">{item.degree}</h3>
                <p className="mt-2 text-[16px] text-soft">{item.institution}</p>
                <p className="mt-1 text-[15px] text-muted">{item.period}</p>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
