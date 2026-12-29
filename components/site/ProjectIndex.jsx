"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { ArrowUpRight, Plus } from "lucide-react";
import { extraProjects, projects } from "@/lib/portfolio-data";
import { ScrollTrigger, gsap } from "../motion/gsap";
import { core } from "../motion/core";
import { useScene } from "../motion/useScene";

const FILTERS = ["All", "Next.js", "React", "Prisma", "Redis", "BullMQ", "IndexedDB", "MERN Stack", "E-Commerce"];

const showOnCore = (project) => {
  const wide = window.innerWidth >= 900;
  core.reset({ ...(project?.core ?? {}), x: wide ? 0.58 : 0.3, y: wide ? 0 : 0.35, scale: 0.95, opacity: wide ? 0.95 : 0.35 });
};

function build(el, { motion }) {
  showOnCore(null);
  if (!motion) return;
  gsap.from(gsap.utils.toArray(".row-title", el), {
    yPercent: 105,
    duration: 0.9,
    ease: "power4.out",
    stagger: 0.07,
    delay: 0.15,
  });
}

export default function ProjectIndex({ art }) {
  const root = useRef(null);
  const [extra, setExtra] = useState([]);
  const [filter, setFilter] = useState("All");
  const [open, setOpen] = useState(null);
  useScene(root, build);

  useEffect(() => {
    let live = true;
    fetch("/api/projects")
      .then((res) => res.json())
      .then((records) => live && setExtra(extraProjects(records)))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, []);

  // Rows change height when they open or are filtered out.
  useEffect(() => {
    const timer = setTimeout(() => ScrollTrigger.refresh(), 550);
    return () => clearTimeout(timer);
  }, [open, filter, extra]);

  const all = [...projects, ...extra];
  const matches = (p) =>
    filter === "All" || p.stack.some((t) => String(t).toLowerCase().includes(filter.toLowerCase()));
  const shown = all.filter(matches).length;

  return (
    <section ref={root} className="gutter min-h-svh pb-[16vh] pt-[18vh]">
      <h1 className="text-[clamp(40px,6vw,96px)] font-extrabold leading-[0.95]">Projects &amp; applications</h1>
      <p className="mt-5 max-w-[36rem] text-[17px] leading-relaxed text-soft">
        Real-world systems, full-stack platforms, and digital tools developed with Next.js, React, Node.js, and Prisma.
      </p>

      <div role="group" aria-label="Filter by stack" className="mt-10 flex flex-wrap gap-x-6 gap-y-1">
        {FILTERS.map((name) => (
          <button
            key={name}
            type="button"
            aria-pressed={filter === name}
            onClick={() => {
              setFilter(name);
              setOpen(null);
            }}
            className={clsx(
              "min-h-[40px] text-[15px] transition-colors",
              filter === name ? "font-semibold text-violet-pale underline decoration-2 underline-offset-8" : "text-muted hover:text-fg"
            )}
          >
            {name}
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {shown} of {all.length} projects shown
      </p>

      <ul className="mt-8" onPointerLeave={() => showOnCore(all.find((p) => p.id === open))}>
        {all.map((project) => {
          const visible = matches(project);
          const expanded = open === project.id;
          return (
            <li
              key={project.id}
              inert={!visible}
              className={clsx(
                "grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]",
                visible ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
              )}
              onPointerEnter={(e) => e.pointerType === "mouse" && showOnCore(project)}
            >
              <div className="overflow-hidden">
                <div className="border-t border-[#3a3642]">
                  <h2>
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onFocus={() => showOnCore(project)}
                      onClick={() => {
                        setOpen(expanded ? null : project.id);
                        showOnCore(project);
                      }}
                      className="group flex w-full items-center gap-5 py-4 text-left wide:py-5"
                    >
                      <span className="min-w-0 flex-1 overflow-hidden pb-[0.1em] text-[clamp(30px,6.4vw,104px)] font-extrabold leading-[1] tracking-[-0.05em]">
                        <span
                          className={clsx(
                            "row-title block transition-colors duration-200",
                            expanded ? "text-violet-pale" : "group-hover:text-violet-pale"
                          )}
                        >
                          {project.title}
                        </span>
                      </span>
                      <span className="hidden shrink-0 text-[15px] text-muted wide:block">{project.date}</span>
                      <Plus
                        size={22}
                        aria-hidden="true"
                        className={clsx("shrink-0 self-center transition-transform duration-300", expanded && "rotate-45")}
                      />
                    </button>
                  </h2>
                  <div
                    inert={!expanded}
                    className={clsx(
                      "grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.76,0,0.24,1)]",
                      expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    )}
                  >
                    <div className="overflow-hidden">
                      <div className="flex flex-col gap-8 pb-10 pt-2 wide:flex-row wide:gap-14">
                        <div className="max-w-[36rem]">
                          <p className="text-[18px] font-semibold text-violet-pale">{project.subtitle}</p>
                          <p className="mt-3 text-[16px] leading-relaxed text-soft">{project.description}</p>
                          <p className="mt-5 font-mono text-[13px] leading-relaxed text-muted">{project.stack.join(" / ")}</p>
                          <p className="mt-6 flex flex-wrap gap-7">
                            {project.liveUrl && (
                              <a
                                href={project.liveUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="line-link inline-flex items-center gap-1.5 text-[17px] font-semibold"
                              >
                                Open live site <ArrowUpRight size={18} aria-hidden="true" />
                                <span className="sr-only">(opens in a new tab)</span>
                              </a>
                            )}
                            {project.githubUrl && (
                              <a
                                href={project.githubUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="line-link text-[17px] font-semibold"
                              >
                                Code
                              </a>
                            )}
                          </p>
                        </div>
                        {art.includes(project.id) && (
                          <div className="relative aspect-video w-full max-w-[520px] overflow-hidden">
                            <Image src={project.image} alt="" fill sizes="(min-width: 900px) 520px, 100vw" className="object-cover" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
