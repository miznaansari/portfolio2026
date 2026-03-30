"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import clsx from "clsx";
import { ChevronRight, Edit2, Trash2, Loader2, PlusCircle } from "lucide-react";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [role, setRole] = useState("guest");
  const [canCreate, setCanCreate] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const loadProjects = async () => {
    setIsPageLoading(true);
    try {
      const res = await fetch("/admin/api/projects", { cache: "no-store" });
      const data = await res.json();

      if (!res.ok) {
        setProjects([]);
        return;
      }

      setProjects(Array.isArray(data?.projects) ? data.projects : []);
      setRole(data?.role || "guest");
      setCanCreate(Boolean(data?.canCreate));
    } catch {
      setProjects([]);
    } finally {
      setIsPageLoading(false);
    }
  };

  const handleDelete = async (projectId, projectTitle) => {
    if (!window.confirm(`Are you sure you want to delete "${projectTitle}"? This action cannot be undone.`)) {
      return;
    }

    setDeletingId(projectId);
    try {
      const res = await fetch(`/admin/api/projects?id=${projectId}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok) {
        alert(data?.error || "Failed to delete project.");
        setDeletingId(null);
        return;
      }

      setProjects((prev) => prev.filter((p) => p.id !== projectId));
      setDeletingId(null);
    } catch {
      alert("Failed to delete project.");
      setDeletingId(null);
    }
  };

  useEffect(() => {
    loadProjects();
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
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Projects</h1>
            <p className="mt-2 text-sm md:text-base text-gray-600 dark:text-gray-400">Manage all your portfolio projects</p>
          </div>
          {canCreate && (
            <Link
              href="/admin/projects/add"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-sky-500 text-white hover:bg-sky-600 transition"
            >
              <PlusCircle className="w-4 h-4" />
              Add Project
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
            Loading projects...
          </div>
        ) : projects.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center dark:border-white/10 dark:bg-slate-900/35">
            <p className="text-gray-600 dark:text-gray-300 mb-4">No projects yet</p>
            {canCreate && (
              <Link
                href="/admin/projects/add"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-sky-500 text-white hover:bg-sky-600"
              >
                <PlusCircle className="w-4 h-4" />
                Create your first project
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
                    <th className="px-4 py-3 md:px-6 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Title</th>
                    <th className="px-4 py-3 md:px-6 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Category</th>
                    <th className="px-4 py-3 md:px-6 text-left text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Tech Stack</th>
                    <th className="px-4 py-3 md:px-6 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Status</th>
                    <th className="px-4 py-3 md:px-6 text-center text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wide">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-white/10">
                  {projects.map((project, index) => (
                    <tr
                      key={project.id}
                      className="hover:bg-gray-50 dark:hover:bg-white/5 transition"
                    >
                      <td className="px-4 py-4 md:px-6 text-sm font-medium text-gray-600 dark:text-gray-400 w-12">
                        {index + 1}
                      </td>
                      <td className="px-4 py-4 md:px-6">
                        <div className="flex items-center gap-3">
                          <img
                            src={project.thumbnail}
                            alt={project.title}
                            className="w-10 h-10 rounded object-cover"
                          />
                          <div>
                            <p className="font-medium text-gray-900 dark:text-white">{project.title}</p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">{project.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4 md:px-6">
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300">
                          {project.category}
                        </span>
                      </td>
                      <td className="px-4 py-4 md:px-6">
                        <div className="flex flex-wrap gap-1">
                          {project.techStack?.slice(0, 2).map((tech, i) => (
                            <span key={i} className="inline-block px-2 py-1 rounded text-xs bg-gray-200 text-gray-700 dark:bg-white/10 dark:text-gray-300">
                              {tech}
                            </span>
                          ))}
                          {project.techStack?.length > 2 && (
                            <span className="inline-block px-2 py-1 text-xs text-gray-600 dark:text-gray-400">
                              +{project.techStack.length - 2}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-4 md:px-6 text-center">
                        <span
                          className={clsx(
                            "inline-block px-2.5 py-1 rounded-full text-xs font-medium",
                            project.isPublished
                              ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300"
                              : "bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300"
                          )}
                        >
                          {project.isPublished ? "Published" : "Draft"}
                        </span>
                      </td>
                      <td className="px-4 py-4 md:px-6">
                        <div className="flex items-center justify-center gap-2">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-lg text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/10 transition"
                              title="View Live"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </a>
                          )}
                          {canCreate && (
                            <>
                              <button
                                className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-100 dark:text-blue-400 dark:hover:bg-blue-500/20 transition"
                                title="Edit"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDelete(project.id, project.title)}
                                disabled={deletingId === project.id}
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-100 dark:text-red-400 dark:hover:bg-red-500/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Delete"
                              >
                                {deletingId === project.id ? (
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
