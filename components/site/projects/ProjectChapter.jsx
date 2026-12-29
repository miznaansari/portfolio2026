"use client";

import { getImageProps } from "next/image";
import { useLayoutEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import { MEDIA, ScrollTrigger, clamp01, gsap, hold, mix, scrollsNatively, smooth } from "../../motion/gsap";
import { core, fitCore } from "../../motion/core";
import { setUp } from "../../motion/setup";
import { SCENE_FROM, SCENE_TO, chapters, seekScene } from "./chapters";

// Where the 3D object rests once the scene takes over (x and y run from -1 to 1).
const DOCKS = {
  right: { x: -0.62, y: 0.02, scale: 0.36, opacity: 1 },
  left: { x: 0.6, y: -0.02, scale: 0.33, opacity: 1 },
  top: { x: 0, y: 0.2, scale: 2.4, opacity: 0 },
  bottom: { x: 0, y: -0.2, scale: 2.4, opacity: 0 },
  over: { x: 0, y: 0, scale: 2.4, opacity: 0 },
};

// On touch screens a scene is measured once, so turning the phone sets it up again.
const TOUCH_MEDIA = { ...MEDIA, upright: "(orientation: portrait)" };

// The art always fills the screen, so on a tall screen it is drawn far wider than the
// screen itself. `sizes` has to say so, or the browser picks a file that is too small.
function Art({ src, portrait, strips }) {
  const { axis, count } = strips;
  const size = 100 / count;
  const { props } = getImageProps({ src, alt: "", fill: true, sizes: "max(100vw, 178vh)" });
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
              <picture>
                {portrait && <source media="(max-aspect-ratio: 1/1)" srcSet={portrait} />}
                <img {...props} alt="" className="object-cover" />
              </picture>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ProjectChapter({ project, opening, openingSize, layout, strips, Stage, hasArt, hasPortrait, isFirst, isLast }) {
  const root = useRef(null);
  const stage = useRef(null);

  useLayoutEffect(() => {
    const el = root.current;
    return setUp(el, () => {
      const mm = gsap.matchMedia(el);

      mm.add(scrollsNatively() ? TOUCH_MEDIA : MEDIA, ({ conditions }) => {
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
        const from = wide ? SCENE_FROM.wide : SCENE_FROM.phone;
        let dock = DOCKS[layout];

        const placeWide = (p) => {
          const t = smooth(0.1, from, p);
          core.set({
            x: mix(open.x, dock.x, t),
            y: mix(open.y, dock.y, t),
            scale: mix(open.scale, dock.scale, t),
            opacity: mix(open.opacity, dock.opacity, t),
          });
        };
        // On phones it sits in the gap between the description and the link, then makes way
        // for the scene. If the gap is too small for it, it stays hidden.
        let gap = { ...open };
        const measure = () => {
          if (wide) {
            // Beside the scene it rests between the title and the text. On short laptop
            // screens that space shrinks, and the object with it.
            if (!DOCKS[layout].opacity) return;
            const title = q(".chapter-head > p")[0];
            const top = title.offsetTop + title.offsetHeight;
            const room = q(".chapter-body")[0].offsetTop - top;
            const { height } = core.stage;
            const radius = Math.min((DOCKS[layout].scale * height) / 4, room * 0.4);
            dock = { ...DOCKS[layout], y: 1 - ((top + room / 2) / height) * 2, scale: (radius * 4) / height, opacity: room < 80 ? 0 : 1 };
            return;
          }
          const about = q(".chapter-about")[0];
          const top = about.offsetTop + about.offsetHeight;
          const room = q(".chapter-links")[0].offsetTop - top;
          const radius = Math.min(room * 0.42, window.innerWidth * 0.27);
          gap = { ...fitCore(window.innerWidth / 2, top + room / 2, radius, project.core), opacity: room < 90 ? 0 : 1 };
        };
        const placePhone = (p) => {
          const settle = smooth(0.06, 0.2, p);
          const leave = smooth(from - 0.09, from - 0.01, p);
          core.set({
            x: 0,
            y: mix(0, gap.y, settle),
            scale: mix(open.scale, gap.scale, settle) * (1 + leave * 0.5),
            opacity: mix(1, gap.opacity, settle) * (1 - leave),
          });
        };
        const place = wide ? placeWide : placePhone;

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
            ...hold(el, pin),
            scrub: true,
            invalidateOnRefresh: !scrollsNatively(),
            onRefresh: measure,
            onToggle: ({ isActive }) => {
              if (isActive) chapters.setActive(project.id);
              else core.cover(false);
            },
            onLeave: () => isLast && chapters.setActive(null),
            onLeaveBack: () => isFirst && chapters.setActive(null),
            onEnterBack: ({ progress }) => {
              core.reset(project.core);
              place(progress);
            },
            onUpdate: ({ progress }) => {
              place(progress);
              core.cover(hasArt && progress < 0.05);
              stage.current?.update?.(clamp01((progress - from) / (SCENE_TO - from)));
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

        if (!wide) {
          tl.to(q(".chapter-about"), { autoAlpha: 0, y: -20, duration: 0.04 }, from - 0.07);
          tl.fromTo(q(".chapter-stage"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, from - 0.03);
        }

        const scene = stage.current?.timeline?.(conditions);
        if (scene) tl.add(scene.timeScale(scene.duration() / (SCENE_TO - from)), from);
        tl.set({}, {}, 1);
        stage.current?.update?.(0);
        // Its position has to be known at once: someone may be jumping to it.
        if (scrollsNatively()) tl.scrollTrigger.refresh();

        return chapters.add(project.id, tl.scrollTrigger, from);
      });

      return () => {
        core.cover(false);
        mm.revert();
      };
    });
  }, [project, layout, strips, hasArt, isFirst, isLast]);

  const seek = (p, animate) => seekScene(project.id, p, animate);

  return (
    <article ref={root} id={project.id} className="chapter pin-track" aria-labelledby={`${project.id}-title`}>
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
            <div className="chapter-about">
              <p className="rise max-w-[34rem] text-[15px] leading-[1.55] text-soft wide:text-[16px] wide:leading-relaxed">
                {project.description}
              </p>
              <p className="rise mt-3 font-mono text-[12px] leading-relaxed text-muted wide:mt-5 wide:text-[13px]">
                {project.stack.join(" / ")}
              </p>
            </div>
            <p className="chapter-links rise flex flex-wrap items-baseline gap-x-6 gap-y-1 motion-reduce:mt-4 wide:mt-6 wide:gap-y-2">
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
          {hasArt && <Art src={project.image} portrait={hasPortrait && project.portrait} strips={strips} />}
          <div
            className="chapter-screen gutter absolute inset-x-0 top-0 flex flex-col justify-center text-[clamp(64px,17vw,290px)] font-extrabold leading-[0.86] tracking-[-0.055em]"
            style={openingSize && { fontSize: openingSize }}
          >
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
