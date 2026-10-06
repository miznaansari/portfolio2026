"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Mail,
  MapPin,
  ExternalLink,
  Github,
  Linkedin,
  Briefcase,
  GraduationCap,
  Code2,
  Database,
  Layers,
  Cpu,
  CheckCircle2,
  Server,
  Zap,
} from "lucide-react";

export default function HomePage() {
  const skillsData = [
    {
      category: "Frontend Development",
      color: "border-blue-500 text-blue-600 bg-blue-50",
      skills: ["React.js", "Next.js", "HTML5", "CSS3", "JavaScript", "Tailwind CSS", "MUI"],
    },
    {
      category: "Backend & APIs",
      color: "border-emerald-500 text-emerald-600 bg-emerald-50",
      skills: ["Node.js", "Express.js", "REST APIs", "API Integration"],
    },
    {
      category: "Databases & ORM",
      color: "border-amber-500 text-amber-600 bg-amber-50",
      skills: ["MySQL", "MongoDB", "Prisma ORM", "IndexedDB"],
    },
    {
      category: "Caching & Queues",
      color: "border-purple-500 text-purple-600 bg-purple-50",
      skills: ["Redis", "BullMQ (Asynchronous Background Jobs)"],
    },
    {
      category: "Tools & Cloud Services",
      color: "border-sky-500 text-sky-600 bg-sky-50",
      skills: ["Cloudflare R2", "GitHub", "OneSignal", "Vercel"],
    },
  ];

  const experienceData = [
    {
      role: "Full Stack Developer",
      company: "A2D Eats Pvt. Ltd.",
      type: "Full-Time",
      period: "Oct 2025 – Present",
      isCurrent: true,
      points: [
        "Build and maintain full-stack web applications using Next.js, React, Prisma and MySQL.",
        "Develop responsive user interfaces and integrate frontend applications with backend APIs.",
        "Use BullMQ for background jobs and asynchronous processing of high-volume tasks.",
      ],
      tags: ["Next.js", "React", "Prisma", "MySQL", "BullMQ", "Redis"],
    },
    {
      role: "Frontend Developer Intern",
      company: "A2D Eats Pvt. Ltd.",
      type: "Internship",
      period: "Apr 2025 – Sep 2025",
      isCurrent: false,
      points: [
        "Built responsive and user-friendly interfaces using React.js and MUI.",
        "Integrated REST APIs and managed frontend data with IndexedDB.",
        "Worked on production-oriented frontend features and collaborated on application development.",
      ],
      tags: ["React.js", "MUI", "REST APIs", "IndexedDB", "JavaScript"],
    },
  ];

  const featuredProjects = [
    {
      title: "E-Passbook",
      subtitle: "Digital Passbook Management System",
      date: "June 2026",
      desc: "Developed a digital passbook management system using Next.js and Prisma. Implemented database integration and transaction management with a responsive UI.",
      liveUrl: "https://epassbook-nextjs.vercel.app/",
      tags: ["Next.js", "Prisma", "MySQL", "Tailwind CSS"],
      badgeColor: "bg-blue-100 text-blue-700",
    },
    {
      title: "ShieldKing",
      subtitle: "Full-Stack E-Commerce Website",
      date: "March 2026",
      desc: "Developed a production full-stack e-commerce platform with Next.js. Implemented product browsing, shopping cart, orders, authentication, product management, and real-time order tracking.",
      liveUrl: "https://shieldking.com.au/",
      tags: ["Next.js", "React", "E-Commerce", "Auth", "REST APIs"],
      badgeColor: "bg-emerald-100 text-emerald-700",
    },
  ];

  const educationData = [
    {
      degree: "B.Tech in Computer Science and Engineering",
      institution: "Prasad Institute of Technology, Jaunpur (AKTU)",
      score: "CGPA: 8.01",
      period: "Aug 2022 – July 2025",
      badge: "Degree",
      badgeBg: "bg-blue-600 text-white",
    },
    {
      degree: "Diploma in Computer Science and Engineering",
      institution: "Prasad Polytechnic, Jaunpur (BTEUP)",
      score: "Percentage: 82%",
      period: "Aug 2019 – July 2022",
      badge: "Diploma",
      badgeBg: "bg-emerald-600 text-white",
    },
    {
      degree: "Class X (Matriculation)",
      institution: "Smt Ramrati Devi Sr Sec School, Mau (CBSE)",
      score: "CGPA: 10",
      period: "Apr 2016 – Mar 2017",
      badge: "Class X",
      badgeBg: "bg-amber-600 text-white",
    },
  ];

  return (
    <main className="min-h-screen bg-white text-gray-900">
      {/* =========================================================================
          HERO SECTION: FLAT POSTER-INSPIRED DESIGN WITH SOLID COLOR BLOCKING
      ========================================================================= */}
      <section className="relative w-full bg-white border-b border-gray-200 overflow-hidden">
        {/* Flat geometric background shapes */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-50 -z-10"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute top-1/2 -left-20 w-64 h-64 bg-emerald-50 rounded-lg rotate-12 -z-10"
          aria-hidden="true"
        />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Heading, Info, and CTAs */}
            <div className="lg:col-span-8 space-y-6">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-blue-50 border border-blue-200 text-blue-700 text-xs sm:text-sm font-semibold uppercase tracking-wider">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                <span>Full Stack Developer • Available for Opportunities</span>
              </div>

              {/* Title & Name */}
              <div className="space-y-2">
                <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-gray-900 tracking-tight leading-[1.05]">
                  Mohd Mizna <span className="text-blue-600">Ansari</span>
                </h1>
                <p className="text-xl sm:text-2xl font-bold text-gray-700">
                  Building Scalable, Production-Ready Web Applications
                </p>
              </div>

              {/* Summary */}
              <p className="text-base sm:text-lg text-gray-600 leading-relaxed max-w-3xl">
                Full Stack Developer with 1+ year of experience and 6 months of frontend internship experience. Skilled in{" "}
                <strong className="text-gray-900 font-semibold">Next.js, React, Node.js, Prisma, MySQL, Redis,</strong> and{" "}
                <strong className="text-gray-900 font-semibold">BullMQ</strong>. Passionate about architecting scalable systems and delivering responsive, user-friendly digital products.
              </p>

              {/* Quick Contact Chips */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-gray-100 text-gray-700 text-xs sm:text-sm font-medium">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span>Mau, Uttar Pradesh</span>
                </div>
                <a
                  href="mailto:miznaansari@gmail.com"
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 text-xs sm:text-sm font-medium transition-colors"
                >
                  <Mail className="w-4 h-4 text-blue-600" />
                  <span>miznaansari@gmail.com</span>
                </a>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-4 pt-4">
                <Link
                  href="/projects"
                  className="h-14 px-8 rounded-md bg-blue-600 text-white font-semibold flex items-center justify-center gap-2 text-base hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all duration-200"
                >
                  <span>Explore Projects</span>
                  <ArrowUpRight className="w-5 h-5" />
                </Link>

                <Link
                  href="/contact"
                  className="h-14 px-8 rounded-md border-4 border-gray-900 bg-transparent text-gray-900 font-bold flex items-center justify-center gap-2 text-base hover:bg-gray-900 hover:text-white hover:scale-105 active:scale-95 transition-all duration-200"
                >
                  <span>Let&apos;s Connect</span>
                </Link>

                <a
                  href="https://www.linkedin.com/in/miznaansari"
                  target="_blank"
                  rel="noreferrer"
                  className="h-14 px-5 rounded-md bg-gray-100 text-gray-700 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-center gap-2 text-base font-semibold transition-all duration-200"
                >
                  <Linkedin className="w-5 h-5" />
                  <span className="hidden sm:inline">LinkedIn</span>
                </a>
              </div>
            </div>

            {/* Right Column: Flat Geometric Stats Poster */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-blue-600 text-white p-6 sm:p-8 rounded-lg space-y-4">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-200 block">
                  Current Status
                </span>
                <h3 className="text-2xl font-bold leading-tight">
                  Full Stack Developer at A2D Eats Pvt. Ltd.
                </h3>
                <p className="text-sm text-blue-100 leading-relaxed">
                  Shipping enterprise web features, building background job queues with BullMQ, and managing relational databases with Prisma &amp; MySQL.
                </p>
                <div className="pt-2 border-t border-blue-500/60 flex items-center justify-between text-xs font-semibold text-blue-100">
                  <span>LOCATION: MAU / REMOTELY</span>
                  <span>OCT 2025 – PRESENT</span>
                </div>
              </div>

              {/* Highlights Color Blocks */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-emerald-50 border-2 border-emerald-500 p-5 rounded-lg">
                  <div className="text-3xl font-extrabold text-emerald-600">1+ Year</div>
                  <div className="text-xs font-bold uppercase tracking-wider text-emerald-800 mt-1">
                    Full Stack Exp
                  </div>
                </div>

                <div className="bg-amber-50 border-2 border-amber-500 p-5 rounded-lg">
                  <div className="text-3xl font-extrabold text-amber-600">8.01</div>
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-800 mt-1">
                    B.Tech CGPA
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          EXPERIENCE SECTION: COLOR-BLOCK CARDS (A2D EATS PVT. LTD.)
      ========================================================================= */}
      <section className="w-full bg-gray-50 border-b border-gray-200 py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider mb-2">
                <Briefcase className="w-3.5 h-3.5" /> Work Experience
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
                Professional Journey
              </h2>
            </div>
            <Link
              href="/experience"
              className="text-sm font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 group"
            >
              <span>View full timeline</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>

          <div className="space-y-6">
            {experienceData.map((exp, idx) => (
              <div
                key={idx}
                className="bg-white rounded-lg p-6 sm:p-8 border border-gray-200 transition-all duration-200 hover:scale-[1.01]"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100">
                  <div>
                    <div className="flex items-center gap-3">
                      <h3 className="text-xl sm:text-2xl font-bold text-gray-900">
                        {exp.role}
                      </h3>
                      {exp.isCurrent && (
                        <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                          Current Role
                        </span>
                      )}
                    </div>
                    <p className="text-base font-semibold text-blue-600 mt-0.5">
                      {exp.company} • <span className="text-gray-500 font-normal">{exp.type}</span>
                    </p>
                  </div>
                  <div className="text-xs sm:text-sm font-bold text-gray-600 bg-gray-100 px-3 py-1.5 rounded-md self-start sm:self-auto">
                    {exp.period}
                  </div>
                </div>

                <div className="py-4 space-y-2.5">
                  {exp.points.map((pt, pIdx) => (
                    <div key={pIdx} className="flex items-start gap-2.5 text-sm sm:text-base text-gray-700">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>

                <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-2">
                  {exp.tags.map((tag, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2.5 py-1 rounded-md text-xs font-semibold bg-gray-100 text-gray-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          FEATURED PROJECTS: COLOR-BLOCK CARDS (E-PASSBOOK & SHIELDKING)
      ========================================================================= */}
      <section className="w-full bg-white border-b border-gray-200 py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-100 text-emerald-700 text-xs font-bold uppercase tracking-wider mb-2">
                <Code2 className="w-3.5 h-3.5" /> Built &amp; Deployed
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
                Featured Projects
              </h2>
            </div>
            <Link
              href="/projects"
              className="text-sm font-bold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1 group"
            >
              <span>Explore all projects</span>
              <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featuredProjects.map((project, idx) => (
              <div
                key={idx}
                className="bg-gray-50 border border-gray-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 hover:scale-[1.02] hover:bg-blue-50/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${project.badgeColor}`}>
                      {project.date}
                    </span>
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-800"
                    >
                      <span>Live Site</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
                    {project.title}
                  </h3>
                  <p className="text-sm font-semibold text-blue-600 mt-1 mb-4">
                    {project.subtitle}
                  </p>

                  <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-6">
                    {project.desc}
                  </p>
                </div>

                <div>
                  <div className="flex flex-wrap gap-2 mb-6">
                    {project.tags.map((tag, tIdx) => (
                      <span
                        key={tIdx}
                        className="px-2.5 py-1 rounded-md text-xs font-semibold bg-white border border-gray-200 text-gray-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full h-12 rounded-md bg-blue-600 text-white font-semibold text-sm flex items-center justify-center gap-2 hover:bg-blue-700 transition-colors"
                  >
                    <span>Launch Live Preview</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          TECHNICAL SKILLS MATRIX: FLAT GEOMETRIC CATEGORIES
      ========================================================================= */}
      <section className="w-full bg-gray-50 border-b border-gray-200 py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-amber-100 text-amber-800 text-xs font-bold uppercase tracking-wider mb-2">
              <Cpu className="w-3.5 h-3.5" /> Technical Arsenal
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
              Skills &amp; Technologies
            </h2>
            <p className="text-base text-gray-600 mt-2">
              Production tooling and stack components utilized across full-stack systems.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {skillsData.map((group, idx) => (
              <div
                key={idx}
                className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-blue-500 transition-colors duration-200"
              >
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                  <h3 className="text-lg font-bold text-gray-900">
                    {group.category}
                  </h3>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${group.color}`}>
                    0{idx + 1}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {group.skills.map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-3 py-1.5 rounded-md text-xs sm:text-sm font-semibold bg-gray-100 text-gray-800"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}

            {/* Languages Card */}
            <div className="bg-white border-2 border-gray-200 rounded-lg p-6 hover:border-emerald-500 transition-colors duration-200">
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-gray-100">
                <h3 className="text-lg font-bold text-gray-900">
                  Languages
                </h3>
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-600 border border-emerald-500">
                  06
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1.5 rounded-md text-sm font-semibold bg-gray-100 text-gray-800">
                  Hindi (Native)
                </span>
                <span className="px-3 py-1.5 rounded-md text-sm font-semibold bg-gray-100 text-gray-800">
                  English (Professional)
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          EDUCATION SECTION: ACCURATE ACADEMIC CREDENTIALS
      ========================================================================= */}
      <section className="w-full bg-white border-b border-gray-200 py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider mb-2">
              <GraduationCap className="w-3.5 h-3.5" /> Academic Background
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
              Education &amp; Qualifications
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {educationData.map((edu, idx) => (
              <div
                key={idx}
                className="bg-gray-50 border border-gray-200 rounded-lg p-6 sm:p-8 flex flex-col justify-between transition-all duration-200 hover:scale-[1.02]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold ${edu.badgeBg}`}>
                      {edu.badge}
                    </span>
                    <span className="text-xs font-semibold text-gray-500">
                      {edu.period}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-gray-900 leading-snug">
                    {edu.degree}
                  </h3>
                  <p className="text-sm text-gray-600 mt-2">
                    {edu.institution}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-gray-200/70 flex items-center justify-between">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                    Result
                  </span>
                  <span className="text-base font-extrabold text-blue-600">
                    {edu.score}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================================
          CTA BANNER: VIBRANT SOLID BLUE COLOR BLOCK
      ========================================================================= */}
      <section className="w-full bg-blue-600 text-white py-16 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-4">
            <span className="px-3 py-1 rounded-md bg-blue-700 text-white text-xs font-bold uppercase tracking-wider inline-block">
              Open for Opportunities
            </span>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
              Let&apos;s Build Impactful Web Products Together.
            </h2>
            <p className="text-base sm:text-lg text-blue-100 leading-relaxed">
              Based in Mau, Uttar Pradesh. Ready to collaborate on full-stack systems, engineering teams, and high-velocity web products.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              href="/contact"
              className="h-14 px-8 rounded-md bg-white text-blue-600 font-bold flex items-center justify-center gap-2 hover:bg-gray-100 hover:scale-105 active:scale-95 transition-all text-base"
            >
              <span>Get in Touch</span>
              <ArrowUpRight className="w-5 h-5" />
            </Link>

            <a
              href="mailto:miznaansari@gmail.com"
              className="h-14 px-8 rounded-md border-4 border-white bg-transparent text-white font-bold flex items-center justify-center gap-2 hover:bg-white hover:text-blue-600 hover:scale-105 active:scale-95 transition-all text-base"
            >
              <Mail className="w-5 h-5" />
              <span>miznaansari@gmail.com</span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}