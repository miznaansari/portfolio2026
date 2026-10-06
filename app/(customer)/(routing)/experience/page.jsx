import { Briefcase, CheckCircle2, Calendar, MapPin, Building2 } from "lucide-react";
import Link from "next/link";

// Resume-verified experiences
const verifiedExperiences = [
  {
    id: "a2d-fullstack",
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
    techStack: ["Next.js", "React", "Prisma", "MySQL", "BullMQ", "Redis", "Node.js"],
  },
  {
    id: "a2d-intern",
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
    techStack: ["React.js", "MUI", "REST APIs", "IndexedDB", "JavaScript", "CSS3"],
  },
];

async function getDbExperiences() {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
  try {
    const res = await fetch(`${baseUrl}/api/experience`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    return await res.json();
  } catch {
    return [];
  }
}

export default async function ExperiencePage() {
  const dbExperiences = await getDbExperiences();

  // Combine verified experiences with any custom records from db
  const experiences = [
    ...verifiedExperiences,
    ...dbExperiences.filter(
      (db) =>
        !verifiedExperiences.some(
          (ve) => ve.role.toLowerCase() === (db.role || "").toLowerCase()
        )
    ),
  ];

  return (
    <div className="min-h-screen bg-white text-gray-900 pb-24">
      {/* =========================================================================
          HERO BANNER: FLAT DESIGN
      ========================================================================= */}
      <section className="w-full bg-gray-50 border-b border-gray-200 py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-100 text-blue-700 text-xs font-bold uppercase tracking-wider mb-3">
            <Briefcase className="w-3.5 h-3.5" /> Career History
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-gray-900 tracking-tight">
            Work Experience
          </h1>
          <p className="mt-3 text-base sm:text-lg text-gray-600 max-w-2xl leading-relaxed">
            Professional trajectory spanning full-stack development, background job architectures, and production frontend systems.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-8 pt-6 border-t border-gray-200">
            <div className="bg-white px-4 py-2 rounded-md border border-gray-200 text-xs font-bold text-gray-700">
              <span className="text-blue-600 font-extrabold">1+ Year</span> Full Stack Experience
            </div>
            <div className="bg-white px-4 py-2 rounded-md border border-gray-200 text-xs font-bold text-gray-700">
              <span className="text-emerald-600 font-extrabold">6 Months</span> Frontend Internship
            </div>
            <div className="bg-white px-4 py-2 rounded-md border border-gray-200 text-xs font-bold text-gray-700">
              <span className="text-amber-600 font-extrabold">A2D Eats Pvt. Ltd.</span> Active Engineer
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          EXPERIENCE TIMELINE: COLOR-BLOCK CARDS
      ========================================================================= */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12">
        <div className="space-y-8">
          {experiences.map((exp, idx) => (
            <div
              key={exp.id || idx}
              className="bg-gray-50 border border-gray-200 rounded-lg p-6 sm:p-10 transition-all duration-200 hover:scale-[1.01]"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">
                      {exp.role}
                    </h2>
                    {exp.isCurrent && (
                      <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                        Current Role
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-base font-semibold text-blue-600 mt-1">
                    <Building2 className="w-4 h-4" />
                    <span>{exp.company}</span>
                    <span className="text-gray-400">•</span>
                    <span className="text-gray-600 font-normal">{exp.type || "Full-Time"}</span>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-gray-700 bg-white border border-gray-200 px-3.5 py-2 rounded-md self-start sm:self-auto">
                  <Calendar className="w-4 h-4 text-blue-600" />
                  <span>{exp.period || exp.duration}</span>
                </div>
              </div>

              {/* Bullet Points */}
              <div className="py-6 space-y-3">
                {(exp.points || [exp.description]).filter(Boolean).map((pt, pIdx) => (
                  <div key={pIdx} className="flex items-start gap-3 text-sm sm:text-base text-gray-700">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{pt}</span>
                  </div>
                ))}
              </div>

              {/* Tech Stack */}
              {(exp.techStack || []).length > 0 && (
                <div className="pt-6 border-t border-gray-200 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-gray-500 mr-2">
                    Technologies:
                  </span>
                  {(Array.isArray(exp.techStack)
                    ? exp.techStack
                    : String(exp.techStack).split(",")
                  ).map((t, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-3 py-1 rounded-md text-xs font-semibold bg-white border border-gray-200 text-gray-800"
                    >
                      {String(t).trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Bottom Banner */}
        <div className="mt-12 p-8 rounded-lg bg-blue-50 border-2 border-blue-200 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h3 className="text-xl font-bold text-blue-900">
              Interested in working together?
            </h3>
            <p className="text-sm text-blue-700 mt-1">
              Available for full-stack engineering roles and high-impact digital initiatives.
            </p>
          </div>
          <Link
            href="/contact"
            className="h-12 px-6 rounded-md bg-blue-600 text-white font-semibold text-sm flex items-center justify-center hover:bg-blue-700 transition-colors shrink-0"
          >
            Get in Touch
          </Link>
        </div>
      </section>
    </div>
  );
}