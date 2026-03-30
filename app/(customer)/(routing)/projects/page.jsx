"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  ChevronDown,
  ChevronRight,
  MessageCircleMore,
  CircleDollarSign,
  ShoppingCart,
  LayoutDashboard,
  Bot,
  Layers,
} from "lucide-react";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [active, setActive] = useState("All");
  const [sortBy, setSortBy] = useState("Latest");
  const [stackFilter, setStackFilter] = useState("All Projects");

  useEffect(() => {
    fetch("/api/projects")
      .then(res => res.json())
      .then(data => setProjects(data));
  }, []);

  const categories = [
    "All",
    "Chatting App",
    "Payment",
    "E-Commerce",
    "Admin Dashboard",
    "AI App",
  ];

  const stackFilters = ["All Projects", "Laravel", "MERN", "Next.js"];

  const categoryIcons = {
    All: Layers,
    "Chatting App": MessageCircleMore,
    Payment: CircleDollarSign,
    "E-Commerce": ShoppingCart,
    "Admin Dashboard": LayoutDashboard,
    "AI App": Bot,
  };

  const sortedProjects = [...projects].sort((a, b) => {
    if (sortBy === "Oldest") return (a?.id ?? 0) - (b?.id ?? 0);
    return (b?.id ?? 0) - (a?.id ?? 0);
  });

  const filtered =
    active === "All"
      ? sortedProjects
      : sortedProjects.filter(p => p.category === active);

  const finalProjects =
    stackFilter === "All Projects"
      ? filtered
      : filtered.filter((p) =>
          (p.techStack || []).some(
            (tech) => tech.toLowerCase() === stackFilter.toLowerCase()
          )
        );

  const techClassName = (tech) => {
    const normalized = tech?.toLowerCase() || "";
    if (normalized.includes("laravel")) {
      return "bg-rose-100 text-rose-600 dark:bg-rose-500/15 dark:text-rose-300";
    }
    if (normalized.includes("mern")) {
      return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300";
    }
    if (normalized.includes("next")) {
      return "bg-slate-100 text-slate-700 dark:bg-slate-500/20 dark:text-slate-200";
    }
    return "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-200";
  };

  return (
    <div
      className={clsx(
        "relative  min-h-screen pt-25 md:pt-24 px-4  md:px-6 lg:px-8 pb-8 md:pb-10 transition-colors duration-500 overflow-x-hidden",
        "bg-[radial-gradient(circle_at_8%_10%,#e0f2fe_0%,#f8fafc_45%,#eef2ff_100%)] text-gray-900",
        "dark:bg-[radial-gradient(circle_at_12%_15%,#0f172a_0%,#0b0b0f_45%,#09090b_100%)] dark:text-white"
      )}
    >
      <div className="pointer-events-none absolute -top-20 -left-24 h-72 w-72 rounded-full bg-cyan-300/30 dark:bg-cyan-500/15 blur-3xl" />
      <div className="pointer-events-none absolute top-28 -right-24 h-72 w-72 rounded-full bg-indigo-300/20 dark:bg-indigo-500/15 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-5 md:mb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight">My Projects</h1>
          <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">
            Explore the projects I&apos;ve worked on, from web apps to software solutions.
          </p>
        </div>

        <label
          className={clsx(
            "inline-flex items-center justify-between gap-2 px-3 py-2 rounded-xl border text-sm w-full sm:w-fit",
            "bg-white border-gray-300 text-gray-700",
            "dark:bg-slate-900/45 dark:border-white/10 dark:text-gray-300"
          )}
        >
          <span>Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="appearance-none bg-transparent outline-none pr-1"
          >
            <option>Latest</option>
            <option>Oldest</option>
          </select>
          <ChevronDown className="w-4 h-4 opacity-70" />
        </label>
      </div>

      {/* STACK FILTERS */}
      <div
        className={clsx(
          "max-w-full flex sm:flex-wrap gap-2 mb-4 rounded-2xl p-2 border overflow-x-auto",
          "bg-white/70 border-gray-200",
          "dark:bg-slate-900/45 dark:border-white/10"
        )}
      >
        {stackFilters.map((item) => (
          <button
            key={item}
            onClick={() => setStackFilter(item)}
            className={clsx(
              "px-3 py-1.5 rounded-xl text-sm transition-colors whitespace-nowrap",
              stackFilter === item
                ? "bg-white shadow-sm text-gray-900 dark:bg-white/10 dark:text-white"
                : "text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white dark:hover:bg-white/5"
            )}
          >
            {item}
          </button>
        ))}
      </div>

      {/* FILTERS */}
      <div className="max-w-full flex gap-2.5 sm:gap-3 mb-7 md:mb-8 overflow-x-auto sm:overflow-visible">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActive(cat)}
            className={clsx(
              "px-4 py-2 rounded-full text-sm transition inline-flex items-center gap-2 border whitespace-nowrap",
              active === cat
                ? "bg-rose-100 border-rose-200 text-rose-600 dark:bg-rose-500/20 dark:border-rose-500/30 dark:text-rose-300"
                : "bg-white border-gray-200 text-gray-600 hover:bg-gray-100 dark:bg-slate-900/35 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/10"
            )}
          >
            {(() => {
              const Icon = categoryIcons[cat] || Layers;
              return <Icon className="w-4 h-4" />;
            })()}
            {cat}
          </button>
        ))}
      </div>

      {/* GRID */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5 md:gap-6">
        {finalProjects.map(project => (
          <div
            key={project.id}
            className={clsx(
              "rounded-2xl border transition overflow-hidden",
              "bg-white border-gray-200 shadow-sm hover:shadow-md",
              "dark:bg-slate-900/35 dark:border-white/10 dark:shadow-[0_24px_60px_rgba(2,6,23,0.45)]"
            )}
          >
            <img
              src={project.thumbnail}
              className="w-full h-40 sm:h-44 object-cover"
              alt={project.title}
            />

            <div className="p-4">
              <h2 className="font-semibold text-xl leading-tight">
                {project.title}
              </h2>

              <p className="text-gray-500 dark:text-gray-400 text-sm mb-3 line-clamp-2">
                {project.shortDesc}
              </p>

              {/* TAGS */}
              <div className="flex flex-wrap gap-2 mb-4">
                {project.techStack?.map((tech, i) => (
                  <span
                    key={i}
                    className={clsx(
                      "text-xs px-2.5 py-1 rounded-full border border-transparent",
                      techClassName(tech)
                    )}
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* ACTIONS */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-500 text-sm font-medium"
                  >
                    Live
                  </a>
                )}

                {(project.githubUrl || project.liveUrl) && (
                  <a
                    href={project.githubUrl || project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={clsx(
                      "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-sm border w-full sm:w-auto",
                      "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100",
                      "dark:bg-slate-900/45 dark:text-gray-200 dark:border-white/10 dark:hover:bg-white/10"
                    )}
                  >
                    View Project <ChevronRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {finalProjects.length === 0 && (
        <div
          className={clsx(
            "mt-8 rounded-2xl border p-8 text-center",
            "bg-white border-gray-200 text-gray-500",
            "dark:bg-slate-900/35 dark:border-white/10 dark:text-gray-300"
          )}
        >
          No projects found for this filter.
        </div>
      )}
      </div>
    </div>
  );
}