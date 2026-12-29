"use client";

import Image from "next/image";
import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { MEDIA, ScrollTrigger, clamp01, gsap, mix, smooth } from "../../motion/gsap";
import { core } from "../../motion/core";
import { SCENE_FROM, SCENE_TO, chapters, seekScene } from "./chapters";

// Where the 3D object rests once the scene takes over (x and y run from -1 to 1).
const DOCKS = {
  right: { x: -0.62, y: 0.02, scale: 0.36, opacity: 1 },
  left: { x: 0.6, y: -0.02, scale: 0.33, opacity: 1 },
  top: { x: 0, y: 0.2, scale: 2.4, opacity: 0 },
  bottom: { x: 0, y: -0.2, scale: 2.4, opacity: 0 },
  over: { x: 0, y: 0, scale: 2.4, opacity: 0 },
};

function Art({ src, strips }) {
  const { axis, count } = strips;
  const size = 100 / count;
  return (
    <div className="absolute inset-0">
      {Array.from({ length: count }, (_, i) => {
        const outer =
          axis === "col"
            ? { left: `${i * size}%`, width: `${size + 0.05}%`, top: 0, bottom: 0 }
            : { top: `${i * size}%`, height: `${size + 0.05}%`, left: 0, right: 0 };
        const inner =
          axis === "col"
            ? { left: `${-i * 100}%`, width: `${count * 100}%`, top: 0, bottom: 0 }
            : { top: `${-i * 100}%`, height: `${count * 100}%`, left: 0, right: 0 };
        return (
          <div key={i} className="art-strip" style={outer}>
            <div style={inner}>
              <Image src={src} alt="" fill sizes="100vw" className="object-cover" />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ProjectChapter({ project, opening, layout, strips, Stage, hasArt, isFirst, isLast }) {
  const root = useRef(null);
  const stage = useRef(null);

  useLayoutEffect(() => {
    const el = root.current;
    const mm = gsap.matchMedia(el);

    mm.add(MEDIA, ({ conditions }) => {
      const { motion, wide } = conditions;
      if (!motion) {
        stage.current?.update?.(1);
        ScrollTrigger.create({
          trigger: el,
          start: "top 50%",
          end: "bottom 50%",
          onToggle: ({ isActive }) => isActive && core.reset({ ...project.core, opacity: 0.25 }),
        });
        return undefined;
      }

      const q = gsap.utils.selector(el);
      const pin = q(".chapter-pin")[0];
      const lines = q(".open-line");
      const open = { x: 0, y: 0, scale: wide ? 1.12 : 1.2, opacity: 1 };
      const dock = wide ? DOCKS[layout] : { ...open, scale: 2, opacity: 0 };

      const place = (p) => {
        const t = smooth(0.1, SCENE_FROM, p);
        core.set({
          x: mix(open.x, dock.x, t),
          y: mix(open.y, dock.y, t),
          scale: mix(open.scale, dock.scale, t),
          opacity: mix(open.opacity, dock.opacity, t),
        });
      };

      // The chapter slides in: the two title lines close in from opposite sides.
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: el,
            start: "top bottom",
            end: "top top",
            scrub: true,
            onUpdate: ({ progress }) => {
              if (progress > 0.35) core.reset({ ...project.core, ...open });
            },
          },
        })
        .fromTo(lines, { xPercent: (i) => (i % 2 ? 42 : -42) }, { xPercent: 0 }, 0)
        .fromTo(lines, { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.2);

      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: () => `+=${window.innerHeight * (wide ? 3 : 2.5)}`,
          pin: true,
          scrub: true,
          invalidateOnRefresh: true,
          onToggle: ({ isActive }) => {
            if (isActive) chapters.setActive(project.id);
            else core.cover(false);
          },
          onLeave: () => isLast && chapters.setActive(null),
          onLeaveBack: () => isFirst && chapters.setActive(null),
          onEnterBack: () => core.reset(project.core),
          onUpdate: ({ progress }) => {
            place(progress);
            core.cover(hasArt && progress < 0.05);
            stage.current?.update?.(clamp01((progress - SCENE_FROM) / (SCENE_TO - SCENE_FROM)));
          },
        },
      });

      tl.to(lines, { xPercent: (i) => (i % 2 ? 130 : -130), ease: "power2.in", duration: 0.18 }, 0.07);
      if (hasArt) {
        tl.to(q(".art-strip"), { ...strips.exit, ease: "power1.in", duration: 0.12 }, 0.07);
      } else {
        tl.fromTo(q(".chapter-grid"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.09 }, 0.17);
      }
      tl.fromTo(
        q(".chapter-title"),
        { clipPath: "inset(0% 100% -20% 0%)" },
        { clipPath: "inset(0% -5% -20% 0%)", ease: "power2.inOut", duration: 0.1 },
        0.18
      );
      tl.fromTo(q(".rise"), { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.08, stagger: 0.012 }, 0.2);

      const scene = stage.current?.timeline?.(conditions);
      if (scene) tl.add(scene.timeScale(scene.duration() / (SCENE_TO - SCENE_FROM)), SCENE_FROM);
      tl.set({}, {}, 1);
      stage.current?.update?.(0);

      return chapters.add(project.id, tl.scrollTrigger);
    });

    return () => {
      core.cover(false);
      mm.revert();
    };
  }, [project, layout, strips, hasArt, isFirst, isLast]);

  const seek = (p, animate) => seekScene(project.id, p, animate);

  return (
    <article ref={root} id={project.id} aria-labelledby={`${project.id}-title`}>
      <div className="chapter-pin">
        <div className="chapter-grid gutter" data-layout={layout}>
          <header className="chapter-head">
            <h3
              id={`${project.id}-title`}
              className="chapter-title text-[clamp(32px,4.6vw,72px)] font-extrabold leading-[0.98]"
            >
              {project.title}
            </h3>
            <p className="rise mt-2 text-[15px] text-violet-pale wide:mt-4 wide:text-[19px]">{project.subtitle}</p>
          </header>

          <div className="chapter-stage">
            <Stage ref={stage} seek={seek} />
          </div>

          <div className="chapter-body">
            <p className="rise max-w-[34rem] text-[14px] leading-[1.5] text-soft wide:text-[16px] wide:leading-relaxed">
              {project.description}
            </p>
            <p className="rise mt-3 font-mono text-[12px] leading-relaxed text-muted wide:mt-5 wide:text-[13px]">
              {project.stack.join(" / ")}
            </p>
            <p className="rise mt-3 flex flex-wrap items-baseline gap-x-6 gap-y-2 wide:mt-6">
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                className="line-link inline-flex items-center gap-1.5 text-[16px] font-semibold wide:text-[18px]"
              >
                Open {project.title === "EKMC Restaurant Terminal" ? "EKMC" : project.title}
                <ArrowUpRight size={18} aria-hidden="true" />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
              <span className="text-[13px] text-muted">
                {project.date}
                {project.organization ? `, built for ${project.organization}` : ""}
              </span>
            </p>
          </div>
        </div>

        <div aria-hidden="true" className="chapter-open pointer-events-none absolute inset-0 z-10 motion-reduce:hidden">
          {hasArt && <Art src={project.image} strips={strips} />}
          <div className="gutter absolute inset-0 flex flex-col justify-center text-[clamp(64px,17vw,290px)] font-extrabold leading-[0.86] tracking-[-0.055em]">
            {opening.map((line, i) => (
              <span key={line} className={i % 2 ? "open-line block text-right" : "open-line block"}>
                {line}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
