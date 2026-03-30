"use client";

import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import clsx from "clsx";
import Link from "next/link";

export default function HomePage() {
  const [tab, setTab] = useState("btech");
  const [themeMode, setThemeMode] = useState("light");
  const journey = ["HTML", "PHP", "Laravel", "React", "MERN", "Next.js"];

  const applyTheme = (mode) => {
    const root = document.documentElement;
    root.classList.remove("light", "dark");
    root.classList.add(mode);
    root.setAttribute("data-theme", mode);
  };

  const education = {
    btech: {
      title: "8.01 CGPA (2022 - 2025)",
      color: "text-blue-500",
      data: [
        `"degree": "B.Tech"`,
        `"cgpa": 8.01`,
        `"achievement": "Distinction in B.Tech"`,
      ],
    },
    poly: {
      title: "82% (2019 - 2022)",
      color: "text-red-400",
      data: [
        `"degree": "Polytechnic"`,
        `"percentage": 82`,
        `"achievement": "Honors in Diploma"`,
      ],
    },
    "10th": {
      title: "10 CGPA (2017)",
      color: "text-green-500",
      data: [
        `"standard": "10th"`,
        `"cgpa": 10.0`,
        `"achievement": "10 CGPA in 10th"`,
      ],
    },
  };

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const setDefaultTab = (isDesktop) => {
      setTab(isDesktop ? "all" : "btech");
    };

    setDefaultTab(mediaQuery.matches);

    const handleChange = (event) => {
      setDefaultTab(event.matches);
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme =
      savedTheme === "dark" || savedTheme === "light"
        ? savedTheme
        : prefersDark
          ? "dark"
          : "light";

    setThemeMode(initialTheme);
    applyTheme(initialTheme);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const syncThemeMode = () => {
      const mode =
        root.getAttribute("data-theme") === "dark" || root.classList.contains("dark")
          ? "dark"
          : "light";
      setThemeMode(mode);
    };

    syncThemeMode();

    const observer = new MutationObserver(syncThemeMode);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  const setTheme = (mode) => {
    setThemeMode(mode);
    localStorage.setItem("theme", mode);
    applyTheme(mode);
  };

  return (
    <main
      className={clsx(
        "relative pt-24 md:pt-28 px-4 md:px-10 pb-12 min-h-screen overflow-x-hidden transition-colors duration-500",
        "bg-[radial-gradient(circle_at_8%_10%,#e0f2fe_0%,#f8fafc_45%,#eef2ff_100%)]",
        "dark:bg-[radial-gradient(circle_at_12%_15%,#0f172a_0%,#0b0b0f_45%,#09090b_100%)]"
      )}
    >
      <div className="pointer-events-none absolute -top-20 -left-24 h-72 w-72 rounded-full bg-cyan-300/30 dark:bg-cyan-500/15 blur-3xl" />
      <div className="pointer-events-none absolute top-28 -right-24 h-72 w-72 rounded-full bg-indigo-300/20 dark:bg-indigo-500/15 blur-3xl" />

      {/* ================= HERO ================= */}
      <section className="relative z-10 max-w-7xl mx-auto grid lg:grid-cols-2 gap-10 lg:gap-14 items-center rounded-3xl border border-white/60 dark:border-white/10 bg-white/70 dark:bg-slate-900/35 backdrop-blur-xl px-5 py-8 md:px-8 md:py-10 shadow-[0_22px_60px_rgba(15,23,42,0.12)] dark:shadow-[0_24px_70px_rgba(2,6,23,0.55)]">
        
        {/* LEFT */}
        <div className="max-w-xl">
          <div className="flex items-center justify-between gap-3">
            <p className="text-gray-500 dark:text-gray-400 text-base md:text-lg tracking-wide">
            Hello, I’m
            </p>

            <div className="inline-flex items-center rounded-xl border border-gray-200/80 dark:border-white/10 bg-white/75 dark:bg-slate-900/65 p-1">
              {/* <button
                onClick={() => setTheme("light")}
                className={clsx(
                  "px-3 py-1.5 text-xs rounded-lg transition font-medium",
                  themeMode === "light"
                    ? "bg-white text-gray-900 shadow"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                )}
              >
                Light
              </button> */}
              {/* <button
                onClick={() => setTheme("dark")}
                className={clsx(
                  "px-3 py-1.5 text-xs rounded-lg transition font-medium",
                  themeMode === "dark"
                    ? "bg-slate-900 text-white shadow"
                    : "text-gray-500 hover:text-gray-900 dark:hover:text-white"
                )}
              >
                Dark
              </button> */}
            </div>
          </div>

          

          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 dark:text-white mt-2 leading-[1.03]">
            Mohd Mizna Ansari
          </h1>

          <p className="mt-4 text-gray-600 dark:text-gray-400 max-w-xl text-base md:text-lg leading-relaxed">
            I started with HTML, then grew through PHP, Laravel, React, MERN, and now Next.js.
          </p>

          <p className="mt-2 text-sm md:text-base text-gray-500 dark:text-gray-400 max-w-xl">
            I keep learning new technologies every day and building better products with each step.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {journey.map((step) => (
              <span
                key={step}
                className="px-3 py-1 text-xs md:text-sm rounded-full bg-white/80 dark:bg-slate-800/70 border border-sky-100 dark:border-slate-600 text-gray-700 dark:text-gray-200"
              >
                {step}
              </span>
            ))}
          </div>

          {/* BUTTONS */}
          <div className="mt-7 flex flex-wrap gap-3">
            {/* <button
              className={clsx(
                "px-6 py-3 rounded-xl font-semibold transition-all",
                "bg-gradient-to-r from-[#0ea5e9] to-[#22d3ee]",
                "text-white shadow-[0_12px_30px_rgba(14,165,233,0.35)] hover:-translate-y-0.5"
              )}
            >
              View Resume
            </button> */}

            <Link
            href={'/contact'}
              className={clsx(
                "px-6 py-3 rounded-xl transition-all border",
                "border-gray-300 dark:border-white/10",
                "text-gray-700 dark:text-gray-300",
                "bg-white/60 dark:bg-white/5 backdrop-blur-md",
                "hover:bg-white dark:hover:bg-white/10"
              )}
            >
              Let’s Connect
            </Link>
          </div>
        </div>

        {/* RIGHT IMAGE */}
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
          className="flex justify-center relative"
        >
          {/* Glow background */}
          <div className="absolute w-72 h-72 md:w-80 md:h-80 bg-[#38bdf8]/30 blur-3xl rounded-full" />

          {/* Floating Animation */}
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="rounded-[28px] border border-white/70 dark:border-white/10 bg-white/55 dark:bg-white/5 p-2 md:p-3 shadow-[0_20px_60px_rgba(15,23,42,0.14)]"
          >
            <LearningJourneyBoard journey={journey} />
          </motion.div>
        </motion.div>
      </section>

      {/* ================= EDUCATION ================= */}
      <section className="relative z-10 max-w-7xl mx-auto mt-12 md:mt-14">
        <div
          className={clsx(
            "rounded-3xl p-5 md:p-6 backdrop-blur-xl border shadow-xl transition",
            "bg-white/70 dark:bg-slate-900/35",
            "border-gray-200 dark:border-white/10"
          )}
        >
          {/* Header */}
          <div className="mb-4 flex items-center justify-between rounded-xl border border-gray-200/80 dark:border-white/10 bg-white/65 dark:bg-slate-900/45 px-3 py-2">
            <h2 className="font-semibold text-gray-800 dark:text-white">
              &lt; My Education /&gt;
            </h2>
            <span className="text-xs text-gray-400">Academic Milestones</span>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap gap-2 mb-6 rounded-xl border border-gray-200/80 dark:border-white/10 bg-white/60 dark:bg-slate-900/45 p-1.5">
            {[
              { id: "all", label: "All" },
              { id: "btech", label: "B.Tech" },
              { id: "poly", label: "Polytechnic" },
              { id: "10th", label: "Matriculation" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={clsx(
                  item.id === "all" && "hidden md:inline-block",
                  "px-4 py-2 rounded-lg text-sm font-medium transition",
                  tab === item.id
                    ? "bg-white dark:bg-white/10 shadow text-black dark:text-white"
                    : "text-gray-500 hover:text-black hover:bg-white/70 dark:hover:text-white"
                )}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Cards */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(tab === "all" || tab === "btech") && (
              <Card
                title={education.btech.title}
                color={education.btech.color}
                data={education.btech.data}
              />
            )}

            {(tab === "all" || tab === "poly") && (
              <Card
                title={education.poly.title}
                color={education.poly.color}
                data={education.poly.data}
              />
            )}

            {(tab === "all" || tab === "10th") && (
              <Card
                title={education["10th"].title}
                color={education["10th"].color}
                data={education["10th"].data}
              />
            )}
          </div>

          {/* Footer */}
          <div className="mt-6 text-center text-gray-400 text-sm tracking-[0.2em]">
            {"</Coding | Learning | Building>"}
          </div>
        </div>
      </section>

      <motion.section
        initial={{ opacity: 0, y: 22 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.35 }}
        transition={{ duration: 0.55 }}
        className="relative z-10 max-w-7xl mx-auto mt-10 md:mt-12"
      >
        <div className="rounded-3xl border border-white/60 dark:border-white/10 bg-white/75 dark:bg-slate-900/40 backdrop-blur-xl p-6 md:p-8 shadow-[0_18px_45px_rgba(15,23,42,0.12)] dark:shadow-[0_20px_55px_rgba(2,6,23,0.5)]">
          <p className="text-xs md:text-sm tracking-[0.28em] text-sky-600 dark:text-sky-300 font-semibold">
            STILL MORE TO SEE
          </p>

          <h2 className="mt-2 text-2xl md:text-4xl font-bold text-gray-900 dark:text-white leading-tight">
            We&apos;re not done yet. Check out my Experience and Projects.
          </h2>

          <p className="mt-3 text-gray-600 dark:text-gray-300 text-sm md:text-base max-w-2xl">
            You&apos;ll love the real-world work, technical depth, and product-focused impact.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/experience"
              className="px-5 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-[#0ea5e9] to-[#22d3ee] shadow-[0_12px_30px_rgba(14,165,233,0.35)] hover:-translate-y-0.5 transition"
            >
              Check Experience
            </Link>

            <Link
              href="/projects"
              className="px-5 py-2.5 rounded-xl border border-gray-300 dark:border-white/10 text-gray-700 dark:text-gray-200 bg-white/70 dark:bg-white/5 hover:bg-white dark:hover:bg-white/10 transition"
            >
              Explore Projects
            </Link>
          </div>
        </div>
      </motion.section>
    </main>
  );
}

/* ================= CARD ================= */
function Card({ title, color, data }) {
  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 220, damping: 16 }}
      className={clsx(
        "rounded-2xl p-4 transition-all overflow-hidden",
        "bg-white dark:bg-[#111]",
        "border border-gray-200 dark:border-white/10",
        "shadow-[0_10px_30px_rgba(15,23,42,0.08)] hover:shadow-[0_18px_40px_rgba(15,23,42,0.14)]"
      )}
    >
      <div className="flex items-center justify-between">
        <p className={clsx("font-semibold", color)}>{title}</p>
        <span className="text-[10px] uppercase tracking-widest text-gray-400">score</span>
      </div>

      <pre className="mt-3 text-sm text-gray-600 dark:text-gray-300 whitespace-pre-wrap break-words border-t border-dashed border-gray-200 dark:border-white/10 pt-3">
        {"{\n"}
        {data.map((line, i) => (
          <div key={i} className="ml-2">
            {line}
          </div>
        ))}
        {"\n}"}
      </pre>
    </motion.div>
  );
}

function LearningJourneyBoard({ journey }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isDark, setIsDark] = useState(false);
  const [hoveredNode, setHoveredNode] = useState(null);

  useEffect(() => {
    const root = document.documentElement;
    const syncTheme = () => {
      setIsDark(root.classList.contains("dark") || root.getAttribute("data-theme") === "dark");
    };

    syncTheme();

    const observer = new MutationObserver(syncTheme);
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class", "data-theme"],
    });

    return () => observer.disconnect();
  }, []);

  const handleMove = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    setTilt({
      x: (0.5 - y) * 12,
      y: (x - 0.5) * 12,
    });

    const svgX = x * 520;
    const svgY = y * 420;

    let closest = null;
    let minDistance = Number.POSITIVE_INFINITY;

    for (const node of nodes) {
      const dx = svgX - node.x;
      const dy = svgY - node.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < minDistance) {
        minDistance = distance;
        closest = node.label;
      }
    }

    setHoveredNode(minDistance <= 42 ? closest : null);
  };

  const handleLeave = () => {
    setTilt({ x: 0, y: 0 });
    setHoveredNode(null);
  };

  const palette = isDark
    ? {
        boardStart: "#0f172a",
        boardEnd: "#020617",
        boardStroke: "#334155",
        panelStart: "#111827",
        panelEnd: "#0b1220",
        panelStroke: "#334155",
        text: "#e2e8f0",
        muted: "#94a3b8",
        primary: "#38bdf8",
        link: "#475569",
        nodeBg: {
          HTML: "#1e293b",
          PHP: "#312e81",
          Laravel: "#7f1d1d",
          React: "#0f766e",
          MERN: "#14532d",
          "Next.js": "#111827",
        },
      }
    : {
        boardStart: "#ecfeff",
        boardEnd: "#dbeafe",
        boardStroke: "#bfdbfe",
        panelStart: "#ffffff",
        panelEnd: "#f8fafc",
        panelStroke: "#dbeafe",
        text: "#0f172a",
        muted: "#475569",
        primary: "#2563eb",
        link: "#94a3b8",
        nodeBg: {
          HTML: "#fff7ed",
          PHP: "#eef2ff",
          Laravel: "#fef2f2",
          React: "#ecfeff",
          MERN: "#f0fdf4",
          "Next.js": "#f8fafc",
        },
      };

  const coordinates = [
    { x: 84, y: 210 },
    { x: 152, y: 150 },
    { x: 228, y: 118 },
    { x: 308, y: 118 },
    { x: 384, y: 150 },
    { x: 452, y: 210 },
  ];

  const nodes = journey.slice(0, coordinates.length).map((label, index) => ({
    label,
    ...coordinates[index],
  }));

  return (
    <motion.div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      animate={{ rotateX: tilt.x, rotateY: tilt.y }}
      transition={{ type: "spring", stiffness: 180, damping: 16 }}
      style={{ transformPerspective: 900 }}
      className="relative z-10"
    >
      <svg
        viewBox="0 0 520 420"
        className="w-[290px] sm:w-[340px] md:w-[420px] h-auto"
        role="img"
        aria-label="Interactive learning journey board"
      >
        <defs>
          <linearGradient id="journeyBoard" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.boardStart} />
            <stop offset="100%" stopColor={palette.boardEnd} />
          </linearGradient>
          <linearGradient id="journeyPanel" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.panelStart} />
            <stop offset="100%" stopColor={palette.panelEnd} />
          </linearGradient>
        </defs>

        <rect x="20" y="20" width="480" height="360" rx="36" fill="url(#journeyBoard)" opacity="0.95" />
        <rect x="20" y="20" width="480" height="360" rx="36" fill="none" stroke={palette.boardStroke} strokeOpacity="0.85" />

        <motion.g animate={{ y: [0, -4, 0] }} transition={{ repeat: Infinity, duration: 3.8 }}>
          <ellipse cx="260" cy="348" rx="160" ry="24" fill={palette.link} opacity="0.2" />

          <rect x="60" y="74" width="400" height="260" rx="20" fill="url(#journeyPanel)" stroke={palette.panelStroke} />
          <text x="84" y="102" fill={palette.muted} fontSize="12" fontFamily="monospace">{"// my-learning-roadmap.ts"}</text>
          <text x="84" y="124" fill={palette.primary} fontSize="12" fontFamily="monospace">{"const nextGoal = 'learn more, build more';"}</text>

          <polyline
            points="84,210 152,150 228,118 308,118 384,150 452,210"
            fill="none"
            stroke={palette.link}
            strokeWidth="2"
            strokeDasharray="6 5"
          />

          <motion.circle
            r="4"
            fill={palette.primary}
            animate={{
              cx: [84, 152, 228, 308, 384, 452],
              cy: [210, 150, 118, 118, 150, 210],
            }}
            transition={{ duration: 5.8, repeat: Infinity, ease: "linear" }}
          />

          {nodes.map((node, index) => (
            <motion.g
              key={node.label}
              animate={{ y: [0, index % 2 === 0 ? -3 : 3, 0] }}
              transition={{ duration: 2.4 + index * 0.2, repeat: Infinity }}
            >
              {hoveredNode === node.label && (
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r="34"
                  fill={palette.primary}
                  opacity="0.18"
                  animate={{ scale: [1, 1.08, 1], opacity: [0.12, 0.22, 0.12] }}
                  transition={{ duration: 1.6, repeat: Infinity }}
                />
              )}
              <circle
                cx={node.x}
                cy={node.y}
                r="26"
                fill={palette.nodeBg[node.label] ?? (isDark ? "#0f172a" : "#ffffff")}
                stroke={hoveredNode === node.label ? palette.primary : palette.panelStroke}
                strokeWidth={hoveredNode === node.label ? "2.4" : "1"}
              />
              <text
                x={node.x}
                y={node.y + 4}
                textAnchor="middle"
                fill={hoveredNode === node.label ? palette.primary : palette.text}
                fontSize="10"
                fontWeight="700"
                fontFamily="monospace"
              >
                {node.label}
              </text>
            </motion.g>
          ))}

          <rect x="184" y="258" width="152" height="46" rx="14" fill={isDark ? "#111827" : "#eff6ff"} stroke={palette.panelStroke} />
          <text x="260" y="279" textAnchor="middle" fill={palette.muted} fontSize="10" fontFamily="monospace">{"currentStatus"}</text>
          <text x="260" y="294" textAnchor="middle" fill={palette.primary} fontSize="11" fontFamily="monospace">{hoveredNode ? `focused: ${hoveredNode}` : "learning and building daily"}</text>

          <motion.circle
            cx="404"
            cy="98"
            r="4"
            fill={palette.primary}
            animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          />
          <motion.circle
            cx="116"
            cy="292"
            r="4"
            fill={isDark ? "#34d399" : "#059669"}
            animate={{ scale: [1, 1.4, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2.8, repeat: Infinity, delay: 0.3 }}
          />
        </motion.g>
      </svg>

      <motion.div
        className={clsx(
          "absolute -top-2 -left-2 px-3 py-1 rounded-full text-xs font-semibold shadow border",
          isDark
            ? "bg-slate-900/90 text-slate-100 border-slate-700"
            : "bg-white/90 text-[#0f172a] border-white/70"
        )}
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 2.8 }}
      >
        Growth Mindset
      </motion.div>

      <motion.div
        className={clsx(
          "absolute top-6 -right-3 px-3 py-1 rounded-full text-xs font-semibold shadow border",
          isDark
            ? "bg-slate-900/90 text-slate-100 border-slate-700"
            : "bg-white/90 text-[#0f172a] border-white/70"
        )}
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 3.1, delay: 0.3 }}
      >
        Practical Builder
      </motion.div>

      <motion.div
        className={clsx(
          "absolute bottom-6 -right-2 px-3 py-1 rounded-full text-xs font-semibold shadow border",
          isDark
            ? "bg-slate-900/90 text-slate-100 border-slate-700"
            : "bg-white/90 text-[#0f172a] border-white/70"
        )}
        animate={{ y: [0, -6, 0] }}
        transition={{ repeat: Infinity, duration: 2.5, delay: 0.5 }}
      >
        Always Improving
      </motion.div>
    </motion.div>
  );
}