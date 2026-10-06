"use client";

import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  ExternalLink,
  Github,
  Code2,
  Layers,
  Sparkles,
  ArrowUpRight,
  Filter,
} from "lucide-react";

export default function ProjectsPage() {
  const [apiProjects, setApiProjects] = useState([]);
  const [activeTag, setActiveTag] = useState("All");

  const staticProjects = [
    {
      id: "epassbook-static",
      title: "E-Passbook",
      subtitle: "Digital Passbook Management System",
      date: "June 2026",
      desc: "Developed a digital passbook management system using Next.js and Prisma. Implemented database integration and transaction management with a responsive user interface for managing passbook-related information.",
      liveUrl: "https://epassbook-nextjs.vercel.app/",
      techStack: ["Next.js", "Prisma", "MySQL", "Tailwind CSS", "Full Stack"],
      isFeatured: true,
      badgeColor: "bg-blue-600 text-white",
    },
    {
      id: "shieldking-static",
      title: "ShieldKing",
      subtitle: "Full-Stack E-Commerce Website",
      date: "March 2026",
      desc: "Developed a full-stack e-commerce platform with Next.js. Implemented product browsing, cart, orders, authentication, product management, and real-time order tracking.",
      liveUrl: "https://shieldking.com.au/",
      techStack: ["Next.js", "React", "E-Commerce", "Authentication", "Tailwind CSS"],
      isFeatured: true,
      badgeColor: "bg-emerald-600 text-white",
    },
    {
      id: "alienmail-static",
      title: "AlienMail",
      subtitle: "High-Volume Email Delivery & Queue Engine",
      date: "December 2025",
      desc: "High-volume email delivery and automated queue processing system. Engineered with Next.js, Prisma, Redis, and BullMQ for asynchronous job scheduling, template rendering, and resilient background mail pipelines.",
      liveUrl: "https://alienmail.io/",
      techStack: ["Next.js", "Prisma", "Redis", "BullMQ", "Node.js", "Tailwind CSS"],
      isFeatured: true,
      badgeColor: "bg-purple-600 text-white",
    },
    {
      id: "ekmc-static",
      title: "EKMC Restaurant Terminal",
      subtitle: "Offline-First POS & Kitchen Terminal",
      date: "April 2025",
      desc: "Enterprise kitchen and order management terminal developed for A2D Eats Pvt. Ltd. Implemented using React and IndexedDB for zero-latency local caching, offline-first reliability, and real-time order sync with backend APIs.",
      liveUrl: "https://ekmc.a2deats.com/",
      techStack: ["React", "IndexedDB", "REST APIs", "MUI", "Client Storage"],
      isFeatured: true,
      badgeColor: "bg-amber-600 text-white",
    },
    {
      id: "clonespotify-static",
      title: "Spotify Clone",
      subtitle: "Audio Streaming Web Player",
      date: "May 2025",
      desc: "Pixel-perfect audio streaming player built with React. Features audio playback controls, playlist selection, interactive seekbar, volume modulation, responsive album grids, and pure client-side state handling.",
      liveUrl: "https://clonespotify-navy.vercel.app/",
      techStack: ["React", "JavaScript", "HTML5", "CSS3", "Audio Player"],
      isFeatured: false,
      badgeColor: "bg-green-600 text-white",
    },
    {
      id: "chatwithfriend-static",
      title: "ChatWithFriend",
      subtitle: "Real-Time Messaging Application",
      date: "January 2025",
      desc: "Full-stack real-time messaging application built on the MERN stack. Integrates MongoDB, Express, React, and Node.js with instant room connections, live message feeds, user authentication, and responsive communication channels.",
      liveUrl: "https://chatwithfriend.vercel.app/",
      techStack: ["MERN Stack", "MongoDB", "Express.js", "React", "Node.js"],
      isFeatured: false,
      badgeColor: "bg-rose-600 text-white",
    },
  ];

  useEffect(() => {
    fetch("/api/projects")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setApiProjects(data);
        }
      })
      .catch(() => setApiProjects([]));
  }, []);

  // Combine static resume projects with database records
  const allProjects = [
    ...staticProjects,
    ...apiProjects.filter(
      (p) =>
        !staticProjects.some(
          (sp) => sp.title.toLowerCase() === (p.title || "").toLowerCase()
        )
    ),
  ];

  const tags = [
    "All",
    "Next.js",
    "React",
    "Prisma",
    "Redis",
    "BullMQ",
    "IndexedDB",
    "MERN Stack",
    "E-Commerce",
  ];

  const filteredProjects =
    activeTag === "All"
      ? allProjects
      : allProjects.filter((p) =>
          (p.techStack || p.tags || []).some((t) =>
            String(t).toLowerCase().includes(activeTag.toLowerCase())
          )
        );

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-24">
      {/* =========================================================================
          HERO BANNER: FLAT DESIGN WITH BLUE ACCENTS
      ========================================================================= */}
      <section className="w-full bg-gray-50 border-b border-gray-200 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
            <Code2 className="w-3.5 h-3.5" /> Portfolio Archive
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
            Projects &amp; Applications
          </h1>
          <p className="mt-3 text-base sm:text-lg text-gray-600 max-w-2xl leading-relaxed">
            Real-world systems, full-stack platforms, and digital tools developed with Next.js, React, Node.js, and Prisma.
          </p>

          {/* Tag Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 mt-8 pt-6 border-t border-gray-200">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider mr-2 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" /> Filter by Stack:
            </span>
            {tags.map((tag) => (
              <button
                key={tag}
                onClick={() => setActiveTag(tag)}
                className={clsx(
                  "px-4 py-2 rounded-md text-xs font-bold transition-all duration-200 cursor-pointer",
                  activeTag === tag
                    ? "bg-blue-600 text-white"
                    : "bg-white text-gray-700 border border-gray-200 hover:bg-gray-100"
                )}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          PROJECTS GRID: 1 COL (MOBILE) -> 2 COLS (MD) -> 3 COLS (LG/XL)
      ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id || project.slug || project.title}
              className="bg-gray-50 border border-gray-200 rounded-lg p-6 flex flex-col justify-between transition-all duration-200 hover:scale-[1.01] hover:bg-blue-50/30"
            >
              <div>
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span
                    className={clsx(
                      "px-3 py-1 rounded-md text-xs font-bold",
                      project.badgeColor || "bg-blue-100 text-blue-700"
                    )}
                  >
                    {project.date || "Production Project"}
                  </span>

                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                    >
                      <span>Live Site</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                <h2 className="text-xl sm:text-2xl font-bold text-gray-900 tracking-tight">
                  {project.title}
                </h2>
                {project.subtitle && (
                  <p className="text-xs sm:text-sm font-semibold text-blue-600 mt-1">
                    {project.subtitle}
                  </p>
                )}

                <p className="text-sm text-gray-600 mt-3 leading-relaxed">
                  {project.desc || project.description || project.shortDesc}
                </p>
              </div>

              <div className="mt-6 pt-5 border-t border-gray-200/70">
                {/* Tech Stack Badges */}
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {(project.techStack || project.tags || []).map((t, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded text-xs font-semibold bg-white border border-gray-200 text-gray-700"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2.5">
                  {project.liveUrl && (
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex-1 h-11 rounded-md bg-blue-600 text-white font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-blue-700 transition-colors"
                    >
                      <span>Live Application</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>
                  )}

                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="h-11 px-3 rounded-md bg-white border border-gray-200 text-gray-700 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:bg-gray-100 transition-colors"
                    >
                      <Github className="w-4 h-4" />
                      <span>Code</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}