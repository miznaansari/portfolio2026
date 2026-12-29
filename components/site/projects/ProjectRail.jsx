"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import clsx from "clsx";
import { projects } from "@/lib/portfolio-data";
import { chapters, goToChapter } from "./chapters";

const never = () => () => {};

// Jump list for the six chapters. Thin bars under the navbar on phones,
// a column in the right margin on wide screens. It renders into the body because a
// fixed element inside the smooth-scroll wrapper would move with the page.
export default function ProjectRail() {
  const active = useSyncExternalStore(chapters.subscribe, chapters.getActive, () => null);
  const mounted = useSyncExternalStore(never, () => true, () => false);
  if (!mounted) return null;

  return createPortal(
    <nav
      aria-label="Projects"
      className={clsx(
        "fixed z-20 transition-[opacity,visibility] duration-300 motion-reduce:hidden",
        "inset-x-5 top-[60px] flex gap-1.5",
        "wide:inset-x-auto wide:right-2 wide:top-1/2 wide:-translate-y-1/2 wide:flex-col wide:gap-0",
        active ? "visible opacity-100" : "invisible opacity-0"
      )}
    >
      {projects.map((project) => {
        const current = project.id === active;
        return (
          <button
            key={project.id}
            type="button"
            onClick={() => goToChapter(project.id)}
            aria-current={current ? "true" : undefined}
            aria-label={project.title}
            className="group relative flex h-7 flex-1 items-center justify-end wide:h-9 wide:w-12 wide:flex-none"
          >
            <span className="pointer-events-none absolute right-12 hidden whitespace-nowrap bg-ink px-3 py-1.5 text-[14px] font-semibold opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 wide:block">
              {project.title}
            </span>
            <span
              className={clsx(
                "h-[3px] w-full origin-right transition-[background-color,transform] duration-300 wide:h-[2px] wide:w-8",
                current ? "bg-violet" : "bg-[#4a4653] group-hover:bg-soft wide:scale-x-50"
              )}
            />
          </button>
        );
      })}
    </nav>,
    document.body
  );
}
