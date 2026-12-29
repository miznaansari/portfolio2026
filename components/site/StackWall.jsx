"use client";

import { useRef, useState } from "react";
import clsx from "clsx";
import { languages, skills } from "@/lib/portfolio-data";
import { ScrollTrigger, gsap } from "../motion/gsap";
import { core } from "../motion/core";
import { useScene } from "../motion/useScene";

function build(el, { motion }) {
  ScrollTrigger.create({
    trigger: el,
    start: "top 60%",
    end: "bottom 40%",
    onToggle: ({ isActive }) => isActive && core.reset({ y: -0.2, scale: 1.7, opacity: 0.16, freq: 2 }),
  });
  if (!motion) return undefined;

  // Each row drifts on its own and is pushed along by how fast the page is scrolling.
  const rows = gsap.utils.toArray(".stack-row", el).map((row, i) => ({
    track: row.querySelector(".stack-track"),
    set: row.querySelector(".stack-set"),
    direction: i % 2 ? 1 : -1,
    x: 0,
    held: false,
    row,
  }));
  let push = 0;
  let onScreen = false;

  ScrollTrigger.create({
    trigger: el,
    start: "top bottom",
    end: "bottom top",
    onToggle: ({ isActive }) => {
      onScreen = isActive;
    },
    onUpdate: (self) => {
      push = gsap.utils.clamp(-1400, 1400, self.getVelocity());
    },
  });

  const tick = (_, delta) => {
    if (!onScreen) return;
    push *= Math.exp(-delta / 260);
    for (const r of rows) {
      if (r.held) continue;
      const width = r.set.offsetWidth;
      r.x += ((r.direction * (38 + Math.abs(push) * 0.42)) * delta) / 1000;
      r.x = gsap.utils.wrap(-width, 0, r.x);
      r.track.style.transform = `translate3d(${r.x}px,0,0)`;
    }
  };
  gsap.ticker.add(tick);

  const listeners = rows.map((r) => {
    const hold = () => {
      r.held = true;
    };
    const release = () => {
      r.held = false;
    };
    // A focused skill can be off screen, so bring it into view.
    const focus = (e) => {
      hold();
      r.row.scrollLeft = 0;
      const width = r.set.offsetWidth;
      r.x = gsap.utils.wrap(-width, 0, window.innerWidth * 0.3 - e.target.offsetLeft);
      r.track.style.transform = `translate3d(${r.x}px,0,0)`;
    };
    const pointerEnter = (e) => e.pointerType === "mouse" && hold();
    r.row.addEventListener("pointerenter", pointerEnter);
    r.row.addEventListener("pointerleave", release);
    r.row.addEventListener("focusin", focus);
    r.row.addEventListener("focusout", release);
    return () => {
      r.row.removeEventListener("pointerenter", pointerEnter);
      r.row.removeEventListener("pointerleave", release);
      r.row.removeEventListener("focusin", focus);
      r.row.removeEventListener("focusout", release);
    };
  });

  return () => {
    gsap.ticker.remove(tick);
    listeners.forEach((off) => off());
  };
}

const NUMBERS = ["", "one", "two", "three", "four", "five", "six"];

export default function StackWall({ projects }) {
  const root = useRef(null);
  const [skill, setSkill] = useState(null);
  const users = projects.filter((p) => skill?.uses.includes(p.id));
  useScene(root, build);

  const word = (item, copy) => {
    const picked = skill?.name === item.name;
    return (
      <button
        key={item.name}
        type="button"
        tabIndex={copy ? -1 : undefined}
        aria-pressed={copy ? undefined : picked}
        // Rows also move under a resting mouse, so only a real movement counts as a pick.
        onPointerMove={(e) => e.pointerType === "mouse" && (e.movementX || e.movementY) && setSkill(item)}
        onFocus={() => setSkill(item)}
        onClick={() => setSkill(item)}
        className={clsx(
          "whitespace-nowrap px-[0.24em] py-[0.06em] transition-colors duration-200",
          picked ? "text-violet" : skill ? "text-[#5f5a69]" : "text-fg"
        )}
      >
        {item.name}
      </button>
    );
  };

  return (
    <section ref={root} className="overflow-hidden py-[14vh]">
      <div className="gutter flex flex-col gap-5 wide:flex-row wide:items-end wide:justify-between">
        <h2 className="text-[clamp(36px,5vw,80px)] font-extrabold leading-[0.98]">Skills &amp; technologies</h2>
        <p className="max-w-[24rem] text-[17px] leading-relaxed text-soft">
          Pick any skill to see which of the {NUMBERS[projects.length]} projects runs on it.
        </p>
      </div>

      <div className="mt-[8vh] text-[clamp(44px,8.6vw,138px)] font-extrabold leading-[1.12] tracking-[-0.05em]">
        {skills.map((group) => (
          <div key={group.group} role="group" aria-label={group.group} className="stack-row overflow-hidden">
            <div className="stack-track flex w-max motion-reduce:w-auto">
              <div className="stack-set flex shrink-0 motion-reduce:shrink motion-reduce:flex-wrap motion-reduce:pl-[2.6vw]">
                {group.items.map((item) => word(item, false))}
              </div>
              {[1, 2].map((copy) => (
                <div key={copy} aria-hidden="true" className="flex shrink-0 motion-reduce:hidden">
                  {group.items.map((item) => word(item, true))}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="gutter mt-[7vh]">
        <p role="status" className="min-h-[1.6em] text-[17px] text-soft">
          {!skill && "Nothing picked yet."}
          {users.length > 0 && (
            <>
              <span className="font-semibold text-violet-pale">{skill.name}</span> is used in{" "}
              {users.length === 1 ? "one project" : `${users.length} projects`}.
            </>
          )}
          {skill && users.length === 0 && (
            <>
              <span className="font-semibold text-violet-pale">{skill.name}</span> is part of the toolkit, not one of the
              listed project stacks.
            </>
          )}
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-8 gap-y-2 text-[clamp(18px,1.9vw,28px)] font-semibold">
          {projects.map((p) => (
            <li
              key={p.id}
              className={clsx(
                "transition-colors duration-300",
                !skill ? "text-soft" : users.includes(p) ? "text-violet-pale" : "text-[#4f4a58]"
              )}
            >
              {p.title}
            </li>
          ))}
        </ul>
        <p className="mt-12 text-[15px] text-muted">Speaks {languages.join(" and ")}.</p>
      </div>
    </section>
  );
}
