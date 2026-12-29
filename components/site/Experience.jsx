"use client";

import { useRef } from "react";
import { experience } from "@/lib/portfolio-data";
import { ScrollTrigger, gsap } from "../motion/gsap";
import { core } from "../motion/core";
import { useScene } from "../motion/useScene";

function build(el, { motion, wide }) {
  const q = gsap.utils.selector(el);
  ScrollTrigger.create({
    trigger: el,
    start: "top 60%",
    end: "bottom 40%",
    onToggle: ({ isActive }) =>
      isActive && core.reset({ x: wide ? 0.72 : 0.5, y: 0.1, scale: 0.9, opacity: wide ? 0.55 : 0.22, twist: 1.2 }),
  });
  if (!motion) return;

  // One line, drawn in the order it happened: down the internship, across, down the job.
  const draw = (target, trigger, vars, start, end) =>
    gsap.from(target, { ...vars, ease: "none", scrollTrigger: { trigger, start, end, scrub: true } });

  q(".role").forEach((role) => {
    const line = role.querySelector(".role-line");
    const step = role.querySelector(".role-step");
    if (step) draw(step, role, { scaleX: 0 }, "top 72%", "top 58%");
    draw(line, role, { scaleY: 0 }, step ? "top 58%" : "top 66%", "bottom 58%");
    gsap.from(role.querySelector(".role-title"), {
      clipPath: "inset(0% 100% -20% 0%)",
      duration: 0.9,
      ease: "power4.inOut",
      scrollTrigger: { trigger: role, start: "top 66%" },
    });
    role.querySelectorAll(".role-point").forEach((point) => {
      gsap.fromTo(
        point,
        { opacity: 0.2 },
        { opacity: 1, ease: "none", scrollTrigger: { trigger: point, start: "top 74%", end: "top 56%", scrub: true } }
      );
    });
  });
}

// Records added from the admin panel follow the two verified roles.
export default function Experience({ extra = [], heading = "h2" }) {
  const root = useRef(null);
  useScene(root, build);
  const Heading = heading;

  return (
    <section ref={root} className="gutter py-[18vh]">
      <Heading className="max-w-[12ch] text-[clamp(44px,8vw,128px)] font-extrabold leading-[0.94]">
        Professional journey
      </Heading>

      <ol className="mt-[12vh]">
        {[...experience, ...extra].map((job, i) => (
          <li key={job.id} className={i ? "role relative wide:ml-[14vw]" : "role relative"}>
            {i > 0 && (
              <span
                aria-hidden="true"
                className="role-step absolute right-full top-0 hidden h-[3px] w-[14vw] origin-left bg-violet wide:block"
              />
            )}
            <span aria-hidden="true" className="role-line absolute bottom-0 left-0 top-0 w-[3px] origin-top bg-violet" />
            <div className="pb-[14vh] pl-7 pt-2 wide:pl-14">
              <p className="text-[15px] text-violet-pale wide:text-[17px]">{job.period}</p>
              <h3 className="role-title mt-3 text-[clamp(30px,4.6vw,72px)] font-bold leading-[1.02]">{job.role}</h3>
              <p className="mt-3 text-[17px] text-soft">
                {job.company}, {job.type?.toLowerCase()}
              </p>
              <ul className="mt-10 max-w-[44rem] space-y-6">
                {job.points.map((point) => (
                  <li key={point} className="role-point text-[clamp(18px,1.75vw,26px)] font-light leading-snug">
                    {point}
                  </li>
                ))}
              </ul>
              {job.stack.length > 0 && (
                <p className="mt-10 font-mono text-[13px] leading-relaxed text-muted">{job.stack.join(" / ")}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
