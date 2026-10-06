"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import clsx from "clsx";
import {
  Plus,
  Trash2,
  ExternalLink,
  FolderKanban,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Eye,
  Star,
} from "lucide-react";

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

  const featuredCount = projects.filter((p) => p.isFeatured).length;
  const publishedCount = projects.filter((p) => p.isPublished).length;

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Top Banner */}
      <section className="bg-white border-b border-gray-200 py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-blue-50 text-blue-700 text-xs font-bold uppercase tracking-wider mb-2">
                <FolderKanban className="w-3.5 h-3.5" /> Repository Management
              </div>
              <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
                Projects Console
              </h1>
              <p className="text-sm text-gray-500 mt-1">
                Configure and publish projects displayed on the public portfolio.
              </p>
            </div>

            {canCreate && (
              <Link
                href="/admin/projects/add"
                className="h-12 px-6 rounded-md bg-blue-600 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all self-start sm:self-auto shrink-0"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add New Project</span>
              </Link>
            )}
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-gray-100">
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <span className="text-xs font-bold uppercase text-gray-500 block">Total Repos</span>
              <span className="text-2xl font-black text-gray-900">{projects.length}</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <span className="text-xs font-bold uppercase text-gray-500 block">Featured</span>
              <span className="text-2xl font-black text-blue-600">{featuredCount}</span>
            </div>
            <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
              <span className="text-xs font-bold uppercase text-gray-500 block">Published</span>
              <span className="text-2xl font-black text-emerald-600">{publishedCount}</span>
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
            <p className="text-sm font-semibold">Loading projects database...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-16 text-center">
            <FolderKanban className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-gray-900">No Projects Configured</h3>
            <p className="text-sm text-gray-500 mt-1 max-w-sm mx-auto">
              Get started by adding your first project to showcase on the portfolio.
            </p>
            {canCreate && (
              <Link
                href="/admin/projects/add"
                className="mt-6 inline-flex items-center gap-2 h-11 px-6 rounded-md bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Create First Project</span>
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
                    <th className="py-3.5 px-4 sm:px-6">Project Title &amp; Slug</th>
                    <th className="py-3.5 px-4 sm:px-6">Category</th>
                    <th className="py-3.5 px-4 sm:px-6">Tech Stack</th>
                    <th className="py-3.5 px-4 sm:px-6 text-center">Status</th>
                    <th className="py-3.5 px-4 sm:px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-sm">
                  {projects.map((project, idx) => (
                    <tr
                      key={project.id}
                      className="hover:bg-blue-50/30 transition-colors"
                    >
                      <td className="py-4 px-4 sm:px-6 text-gray-400 font-mono text-xs">
                        {String(idx + 1).padStart(2, "0")}
                      </td>
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          {project.thumbnail && (
                            <img
                              src={project.thumbnail}
                              alt={project.title}
                              className="w-12 h-12 rounded object-cover border border-gray-200 shrink-0 bg-gray-100"
                            />
                          )}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-gray-900">
                                {project.title}
                              </span>
                              {project.isFeatured && (
                                <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded text-[10px] font-black uppercase bg-amber-100 text-amber-800">
                                  <Star className="w-2.5 h-2.5 fill-amber-500" /> Featured
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-gray-400 font-mono block mt-0.5">
                              /{project.slug}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 sm:px-6">
                        <span className="px-2.5 py-1 rounded bg-gray-100 text-gray-700 text-xs font-semibold">
                          {project.category || "General"}
                        </span>
                      </td>
                      <td className="py-4 px-4 sm:px-6">
                        <div className="flex flex-wrap gap-1 max-w-xs">
                          {(project.techStack || []).slice(0, 3).map((t, tIdx) => (
                            <span
                              key={tIdx}
                              className="px-2 py-0.5 rounded bg-gray-100 text-gray-600 text-[11px] font-medium"
                            >
                              {t}
                            </span>
                          ))}
                          {(project.techStack || []).length > 3 && (
                            <span className="text-xs text-gray-400 font-bold">
                              +{project.techStack.length - 3}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-4 px-4 sm:px-6 text-center">
                        <span
                          className={clsx(
                            "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold",
                            project.isPublished
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-gray-100 text-gray-600"
                          )}
                        >
                          {project.isPublished ? "Live" : "Draft"}
                        </span>
                      </td>
                      <td className="py-4 px-4 sm:px-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {project.liveUrl && (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="p-2 rounded hover:bg-gray-100 text-gray-600 transition-colors"
                              title="Open Live Preview"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}

                          {canCreate && (
                            <button
                              onClick={() => handleDelete(project.id, project.title)}
                              disabled={deletingId === project.id}
                              className="p-2 rounded hover:bg-rose-50 text-rose-600 transition-colors cursor-pointer"
                              title="Delete Project"
                            >
                              {deletingId === project.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Trash2 className="w-4 h-4" />
                              )}
                            </button>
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
      </section>
    </div>
  );
}
