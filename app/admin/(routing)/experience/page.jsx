"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  Plus,
  Trash2,
  Briefcase,
  Building2,
  Calendar,
  Loader2,
  CheckCircle2,
} from "lucide-react";

function formatDuration(start, end, isCurrent) {
  const options = { month: "short", year: "numeric" };
  const startDate = start ? new Date(start).toLocaleDateString("en-US", options) : "N/A";
  const endDate = isCurrent
    ? "Present"
    : end
    ? new Date(end).toLocaleDateString("en-US", options)
    : "Present";
  return `${startDate} – ${endDate}`;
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

  const handleDelete = async (experienceId, company, roleTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${roleTitle}" at "${company}"? This action cannot be undone.`)) {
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

  const currentCount = experiences.filter((e) => e.isCurrent).length;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Top Banner */}
      <section className="bg-white border-b border-gray-200 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-2">
                <Briefcase className="w-3.5 h-3.5" /> Career History Management
              </div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                Work Experience Console
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Maintain roles, internships, and production achievements showcased in your timeline.
              </p>
            </div>

            {canCreate && (
              <Link
                href="/admin/experience/add"
                className="h-12 px-6 rounded-md bg-blue-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all self-start sm:self-auto shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add Experience</span>
              </Link>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-gray-100">
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <span className="text-xs font-bold uppercase text-gray-500 block">Total Roles</span>
              <span className="text-2xl font-black text-gray-900">{experiences.length}</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <span className="text-xs font-bold uppercase text-gray-500 block">Active Roles</span>
              <span className="text-2xl font-black text-emerald-600">{currentCount}</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <span className="text-xs font-bold uppercase text-gray-500 block">Access Tier</span>
              <span className={clsx(
                "text-sm font-extrabold uppercase",
                canCreate ? "text-emerald-700" : "text-amber-700"
              )}>
                {role} {canCreate ? "• Read/Write" : "• Read Only"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {isPageLoading ? (
          <div className="bg-white border border-gray-200 rounded-lg p-16 text-center text-gray-600">
            <Loader2 className="w-6 h-6 animate-spin mx-auto mb-3 text-blue-600" />
            <p className="text-sm font-semibold">Loading experience records...</p>
          </div>
        ) : experiences.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-16 text-center">
            <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-gray-900">No Experiences Configured</h3>
            <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
              Add your current position at A2D Eats or previous internships to display them.
            </p>
            {canCreate && (
              <Link
                href="/admin/experience/add"
                className="mt-6 inline-flex items-center gap-2 h-11 px-6 rounded-md bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Experience</span>
              </Link>
            )}
          </div>
        ) : (
          <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100/70 border-b border-gray-200 text-xs font-bold uppercase tracking-wider text-gray-600">
                    <th className="py-3.5 px-4 sm:px-6 w-16">#</th>
                    <th className="py-3.5 px-4 sm:px-6">Role &amp; Employment Type</th>
                    <th className="py-3.5 px-4 sm:px-6">Organization</th>
                    <th className="py-3.5 px-4 sm:px-6">Duration</th>
                    <th className="py-3.5 px-4 sm:px-6">Tech Stack</th>
                    <th className="py-3.5 px-4 sm:px-6 text-center">Status</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {experiences.map((exp, idx) => (
                    <tr
                      key={exp.id}
                      className="hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="py-4 px-4 sm:px-6 text-gray-400 font-mono text-xs">
                        {String(idx + 1).padStart(2, "0")}
                      </td>
                      <td className="py-4 px-4 sm:px-6">
                        <span className="font-bold text-gray-900 block">
                          {exp.role}
                        </span>
                        <span className="text-xs text-gray-500">
                          {exp.employmentType || "Full-Time"}
                        </span>
                      </td>
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-2.5">
                          {exp.logo && (
                            <img
                              src={exp.logo}
                              alt={exp.company}
                              className="w-8 h-8 rounded object-cover border border-gray-200 bg-gray-100"
                            />
                          )}
                          <span className="font-semibold text-gray-900">
                            {exp.company}
                          </span>
                        </div>
                      </td>
                      <td className="py-4 px-4 sm:px-6">
                        <span className="text-xs font-medium text-gray-600">
                          {formatDuration(exp.startDate, exp.endDate, exp.isCurrent)}
                        </span>
                      </td>
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {((Array.isArray(exp.techStack) ? exp.techStack : String(exp.techStack || "").split(",")).filter(Boolean)).slice(0, 3).map((t, tIdx) => (
                            <span
                              key={tIdx}
                              className="px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-[11px] font-medium"
                            >
                              {String(t).trim()}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-4 px-4 sm:px-6 text-center">
                        <span
                          className={clsx(
                            "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold",
                            exp.isCurrent
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-gray-100 text-gray-600"
                          )}
                        >
                          {exp.isCurrent ? "Active Role" : "Completed"}
                        </span>
                      </td>
                      <td className="py-4 px-4 sm:px-6 text-right">
                        {canCreate && (
                          <button
                            onClick={() => handleDelete(exp.id, exp.company, exp.role)}
                            disabled={deletingId === exp.id}
                            className="p-2 rounded hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                            title="Delete Experience"
                          >
                            {deletingId === exp.id ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}