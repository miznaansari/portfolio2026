import clsx from "clsx";

// ✅ helper to format duration
function formatDuration(start, end, isCurrent) {
    const options = { month: "short", year: "numeric" };

    const startDate = new Date(start).toLocaleDateString("en-US", options);
    const endDate = isCurrent
        ? "Present"
        : end
            ? new Date(end).toLocaleDateString("en-US", options)
            : "";

    return `${startDate} - ${endDate}`;
}

function parseJSON(value) {
    if (!value) return [];

    if (Array.isArray(value)) return value;

    try {
        return JSON.parse(value);
    } catch {
        return String(value)
            .split(",")
            .map((v) => v.trim())
            .filter(Boolean);
    }
}

// ✅ FETCH DATA (SSR)
async function getExperiences() {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/experience`, {
        cache: "no-store", // always fresh
    });

    if (!res.ok) return [];

    return res.json();
}

export default async function ExperiencePage() {
    const experiences = await getExperiences();
    const currentCount = experiences.filter((exp) => exp.isCurrent).length;
    const totalCount = experiences.length;

    return (
        <section
            className={clsx(
                "relative min-h-screen overflow-hidden px-4 md:px-6 lg:px-8 py-10",
                "bg-[#f5f8ff] text-slate-900",
                "dark:bg-[#060a16] dark:text-slate-100"
            )}
        >
            {/* Ambient background */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute -top-24 -left-16 h-72 w-72 rounded-full bg-cyan-300/30 blur-3xl dark:bg-cyan-500/20" />
                <div className="absolute top-1/3 -right-20 h-80 w-80 rounded-full bg-indigo-300/20 blur-3xl dark:bg-indigo-500/20" />
            </div>

            <div className="mx-auto max-w-6xl">
                {/* Header */}
                <div className="mb-9 md:mb-12">
                    <p className="inline-flex items-center rounded-full border border-cyan-300/60 bg-white/70 px-3 py-1 text-xs uppercase tracking-[0.18em] text-cyan-700 backdrop-blur dark:border-cyan-500/30 dark:bg-cyan-500/10 dark:text-cyan-300">
                        Experience Matrix
                    </p>

                    <h1 className="mt-4 text-3xl md:text-5xl font-semibold tracking-tight leading-tight">
                        Building production-grade products with
                        <span className="block bg-gradient-to-r from-cyan-600 via-blue-600 to-indigo-600 bg-clip-text text-transparent dark:from-cyan-300 dark:via-blue-300 dark:to-indigo-300">
                            clean systems and bold UI
                        </span>
                    </h1>

                    <p className="mt-4 max-w-3xl text-sm md:text-base text-slate-600 dark:text-slate-300">
                        A focused timeline of roles where I shipped features, improved developer velocity,
                        and delivered user experiences that scale.
                    </p>

                    <div className="mt-6 flex flex-wrap gap-3">
                        <div className="rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-sm shadow-sm dark:border-white/10 dark:bg-white/5">
                            <span className="text-slate-500 dark:text-slate-400">Total Roles:</span>{" "}
                            <span className="font-semibold">{totalCount}</span>
                        </div>
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-4 py-2 text-sm shadow-sm dark:border-emerald-500/30 dark:bg-emerald-500/10">
                            <span className="text-emerald-700 dark:text-emerald-300">Current Roles:</span>{" "}
                            <span className="font-semibold">{currentCount}</span>
                        </div>
                    </div>
                </div>

                {experiences.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white/80 p-8 text-center text-slate-500 shadow-sm dark:border-white/10 dark:bg-white/5 dark:text-slate-300">
                        No experience records found.
                    </div>
                ) : (
                    <div className="relative pl-7 md:pl-10">
                        {/* Vertical rail */}
                        <div className="absolute left-2.5 md:left-4 top-0 bottom-0 w-px bg-gradient-to-b from-cyan-400/70 via-blue-400/50 to-transparent dark:from-cyan-400 dark:via-blue-500/60" />

                        <div className="space-y-6">
                            {experiences.map((exp, index) => {
                                const tech = parseJSON(exp.techStack);

                                return (
                                    <article key={exp.id} className="relative">
                                        {/* rail node */}
                                        <div className="absolute -left-[23px] md:-left-8 top-8 h-3.5 w-3.5 rounded-full bg-cyan-500 ring-4 ring-cyan-100 shadow-sm dark:ring-cyan-500/20" />

                                        <div
                                            className={clsx(
                                                "group rounded-2xl border p-4 md:p-5 backdrop-blur",
                                                "bg-white/85 border-slate-200 shadow-sm",
                                                "dark:bg-[#0c1326]/85 dark:border-slate-700/70 dark:shadow-black/40",
                                                "transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg",
                                                index % 2 === 0
                                                    ? "border-l-4 border-l-cyan-400 dark:border-l-cyan-400"
                                                    : "border-l-4 border-l-indigo-400 dark:border-l-indigo-400"
                                            )}
                                        >
                                            <div className="flex flex-col sm:flex-row gap-4">
                                                {/* logo */}
                                                <div className="h-14 w-14 shrink-0 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-slate-800/70">
                                                    <img
                                                        src={exp.logo || "/placeholder.png"}
                                                        alt={exp.company}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>

                                                {/* body */}
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-2">
                                                        <h2 className="text-lg md:text-xl font-semibold text-slate-900 dark:text-white">
                                                            {exp.role}
                                                        </h2>

                                                        {exp.isCurrent && (
                                                            <span className="inline-flex w-fit items-center rounded-full border border-emerald-300 bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300">
                                                                Active
                                                            </span>
                                                        )}
                                                    </div>

                                                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                                                        {exp.company} <span className="opacity-60">•</span> {exp.employmentType}
                                                    </p>

                                                    <p className="mt-1 text-xs uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                                        {formatDuration(exp.startDate, exp.endDate, exp.isCurrent)}
                                                    </p>

                                                    {exp.description && (
                                                        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                                                            {exp.description}
                                                        </p>
                                                    )}

                                                    {tech.length > 0 && (
                                                        <div className="mt-4 flex flex-wrap gap-2">
                                                            {tech.map((t, idx) => (
                                                                <span
                                                                    key={idx}
                                                                    className="rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs text-slate-700 dark:border-white/10 dark:bg-white/10 dark:text-slate-200"
                                                                >
                                                                    {t}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}