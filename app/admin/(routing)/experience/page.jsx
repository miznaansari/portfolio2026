"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { ChevronRight, Edit2, Trash2, Loader2, PlusCircle } from "lucide-react";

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

export default function ExperiencePage() {
  const [experiences, setExperiences] = useState([]);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [role, setRole] = useState("guest");
  const [canCreate, setCanCreate] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadExperiences = async () => {
    setIsPageLoading(true);
    try {
      const res = await fetch("/admin/api/experience", { cache: "no-store" });
      const data = await res.json();

      if (!res.ok) {
        setExperiences([]);
        return;
      }

      setExperiences(Array.isArray(data?.experiences) ? data.experiences : []);
      setRole(data?.role || "guest");
      setCanCreate(Boolean(data?.canCreate));
    } catch {
      setExperiences([]);
    } finally {
      setIsPageLoading(false);
    }
  };

  const handleDelete = async (experienceId, company, role) => {
    if (!window.confirm(`Are you sure you want to delete "${role}" at "${company}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(experienceId);
    try {
      const res = await fetch(`/admin/api/experience?id=${experienceId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data?.error || "Failed to delete experience.");
        setDeletingId(null);
        return;
      }

      setExperiences((prev) => prev.filter((e) => e.id !== experienceId));
      setDeletingId(null);
    } catch {
      alert("Failed to delete experience.");
      setDeletingId(null);
    }
  };

  useEffect(() => {
    loadExperiences();
  }, []);

  return (
    <div
      className={clsx(
        "relative min-h-screen pt-24 px-4 md:px-6 lg:px-8 pb-8 md:pb-10 transition-colors duration-500 overflow-x-hidden",
        "bg-[radial-gradient(circle_at_8%_10%,#e0f2fe_0%,#f8fafc_45%,#eef2ff_100%)] text-gray-900",
        "dark:bg-[radial-gradient(circle_at_12%_15%,#0f172a_0%,#0b0b0f_45%,#09090b_100%)] dark:text-white"
      )}
    >
      <div className="pointer-events-none absolute -top-20 -left-24 h-72 w-72 rounded-full bg-cyan-300/30 dark:bg-cyan-500/15 blur-3xl" />
      <div className="pointer-events-none absolute top-28 -right-24 h-72 w-72 rounded-full bg-indigo-300/20 dark:bg-indigo-500/15 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Experience</h1>
            <p className="mt-2 text-sm md:text-base text-gray-600 dark:text-gray-400">Manage all your work experience records</p>
          </div>
          {canCreate && (
            <Link
              href="/admin/experience/add"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-sky-500 text-white hover:bg-sky-600 transition"
            >
              <PlusCircle className="w-4 h-4" />
              Add Experience
            </Link>
          )}
        </div>

        {/* Role Status */}
        <div
          className={clsx(
            "mb-6 rounded-2xl border px-4 py-3 text-sm",
            canCreate
              ? "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-400/20 dark:text-emerald-300"
              : "bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-500/10 dark:border-amber-400/20 dark:text-amber-300"
          )}
        >
          <p>
            Signed in as: <span className="font-semibold uppercase">{role || "guest"}</span>
            {!canCreate && " • View only access"}
          </p>
        </div>

        {/* Table */}
        {isPageLoading ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-gray-600 dark:border-white/10 dark:bg-slate-900/35 dark:text-gray-300">
            <Loader2 className="w-5 h-5 animate-spin mx-auto mb-2" />
            Loading experiences...
          </div>
        ) : experiences.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center dark:border-white/10 dark:bg-slate-900/35">
            <p className="text-gray-600 dark:text-gray-300 mb-4">No experiences yet</p>
            {canCreate && (
              <Link
                href="/admin/experience/add"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-sky-500 text-white hover:bg-sky-600"
              >
                <PlusCircle className="w-4 h-4" />
                Add your first experience
              </Link>
            )}
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-slate-900/35 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-white/10">
                    <th className="px-4 py-3 md:px-6 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide w-12">S.No</th>
                    <th className="px-4 py-3 md:px-6 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Role</th>
                    <th className="px-4 py-3 md:px-6 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Company</th>
                    <th className="px-4 py-3 md:px-6 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Duration</th>
                    <th className="px-4 py-3 md:px-6 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Tech Stack</th>
                    <th className="px-4 py-3 md:px-6 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 md:px-6 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-white/10">
                  {experiences.map((exp, index) => (
                    <tr
                      key={exp.id}
                      className="hover:bg-gray-50 dark:hover:bg-white/5 transition"
                    >
                      <td className="px-4 py-4 md:px-6 text-sm font-medium text-gray-600 dark:text-gray-400 w-12">
                        {index + 1}
                      </td>
                      <td className="px-4 py-4 md:px-6">
                        <p className="font-medium text-gray-900 dark:text-white">{exp.role}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{exp.employmentType || "—"}</p>
                      </td>
                      <td className="px-4 py-4 md:px-6">
                        <div className="flex items-center gap-2">
                          {exp.logo && (
                            <img
                              src={exp.logo}
                              alt={exp.company}
                              className="w-8 h-8 rounded object-cover"
                            />
                          )}
                          <span className="text-gray-900 dark:text-white">{exp.company}</span>
                        </div>
                      </td>
                      <td className="px-4 py-4 md:px-6">
                        <span className="text-sm text-gray-600 dark:text-gray-300">
                          {formatDuration(exp.startDate, exp.endDate, exp.isCurrent)}
                        </span>
                      </td>
                      <td className="px-4 py-4 md:px-6">
                        <div className="flex flex-wrap gap-1">
                          {exp.techStack?.slice(0, 2).map((tech, i) => (
                            <span key={i} className="inline-block px-2 py-1 rounded text-xs bg-gray-200 text-gray-700 dark:bg-white/10 dark:text-gray-300">
                              {tech}
                            </span>
                          ))}
                          {exp.techStack?.length > 2 && (
                            <span className="inline-block px-2 py-1 text-xs text-gray-600 dark:text-gray-400">
                              +{exp.techStack.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 md:px-6 text-center">
                        <span
                          className={clsx(
                            "inline-block px-2.5 py-1 rounded-full text-xs font-medium",
                            exp.isCurrent
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                              : exp.isPublished
                              ? "bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300"
                              : "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300"
                          )}
                        >
                          {exp.isCurrent ? "Active" : exp.isPublished ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-4 py-4 md:px-6">
                        <div className="flex items-center justify-center gap-2">
                          {canCreate && (
                            <>
                              <button
                                className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-blue-500/20 transition"
                                title="Edit"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(exp.id, exp.company, exp.role)}
                                disabled={deletingId === exp.id}
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-500/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Delete"
                              >
                                {deletingId === exp.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Trash2 className="w-4 h-4" />
                                )}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}