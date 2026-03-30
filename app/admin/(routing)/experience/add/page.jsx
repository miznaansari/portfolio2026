"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { AlertTriangle, CheckCircle2, ChevronLeft, Loader2, PlusCircle } from "lucide-react";

export default function AddExperiencePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    company: "",
    role: "",
    employmentType: "",
    startDate: "",
    endDate: "",
    isCurrent: false,
    logo: "",
    description: "",
    techStack: "",
    tags: "",
    companyUrl: "",
    linkedinUrl: "",
    location: "",
    achievements: "",
    isPublished: true,
  });

  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setFormMessage("");
    setSaving(true);

    try {
      const payload = {
        ...formData,
        techStack: formData.techStack
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        tags: formData.tags
          ? formData.tags
              .split(",")
              .map((item) => item.trim())
              .filter(Boolean)
          : [],
        achievements: formData.achievements
          ? formData.achievements
              .split("\n")
              .map((item) => item.trim())
              .filter(Boolean)
          : [],
      };

      const response = await fetch("/admin/api/experience", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        setFormError(data?.error || "Unable to create experience.");
        setSaving(false);
        return;
      }

      setFormMessage("Experience added successfully!");
      setTimeout(() => {
        router.push("/admin/experience");
      }, 1500);
    } catch {
      setFormError("Unable to create experience.");
      setSaving(false);
    }
  };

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

      <div className="relative z-10 max-w-4xl mx-auto">
        <button
          onClick={() => router.back()}
          className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        <div className="rounded-3xl border p-6 md:p-8 backdrop-blur-xl bg-white/80 border-gray-200 dark:bg-slate-900/45 dark:border-white/10">
          <div className="mb-6">
            <h1 className="text-3xl md:text-4xl font-bold">Add New Experience</h1>
            <p className="mt-2 text-gray-600 dark:text-gray-300">Fill in all the details of your work experience</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Company & Role */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Company *</label>
                <input
                  value={formData.company}
                  onChange={(e) => updateField("company", e.target.value)}
                  placeholder="e.g., Tech Company Ltd"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Role *</label>
                <input
                  value={formData.role}
                  onChange={(e) => updateField("role", e.target.value)}
                  placeholder="e.g., Senior Developer"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                  required
                />
              </div>
            </div>

            {/* Employment Type & Location */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Employment Type</label>
                <input
                  value={formData.employmentType}
                  onChange={(e) => updateField("employmentType", e.target.value)}
                  placeholder="e.g., Full-time"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Location</label>
                <input
                  value={formData.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="e.g., San Francisco, CA"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
            </div>

            {/* Start & End Date */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Start Date *</label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => updateField("startDate", e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">End Date</label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => updateField("endDate", e.target.value)}
                  disabled={formData.isCurrent}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Logo & Company URL */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Company Logo URL</label>
                <input
                  value={formData.logo}
                  onChange={(e) => updateField("logo", e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Company Website</label>
                <input
                  value={formData.companyUrl}
                  onChange={(e) => updateField("companyUrl", e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Describe your role and responsibilities..."
                rows={3}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
              />
            </div>

            {/* Tech Stack & Tags */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Tech Stack (comma separated) *</label>
                <input
                  value={formData.techStack}
                  onChange={(e) => updateField("techStack", e.target.value)}
                  placeholder="React, Node.js, MongoDB"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
                <input
                  value={formData.tags}
                  onChange={(e) => updateField("tags", e.target.value)}
                  placeholder="backend, api, database"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
            </div>

            {/* LinkedIn URL */}
            <div>
              <label className="block text-sm font-medium mb-2">LinkedIn Profile URL</label>
              <input
                value={formData.linkedinUrl}
                onChange={(e) => updateField("linkedinUrl", e.target.value)}
                placeholder="https://linkedin.com/in/..."
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
              />
            </div>

            {/* Achievements */}
            <div>
              <label className="block text-sm font-medium mb-2">Achievements (one per line)</label>
              <textarea
                value={formData.achievements}
                onChange={(e) => updateField("achievements", e.target.value)}
                placeholder="Implemented new feature&#10;Led performance improvements&#10;Mentored junior developers"
                rows={3}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
              />
            </div>

            {/* Checkboxes */}
            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isCurrent}
                  onChange={(e) => {
                    updateField("isCurrent", e.target.checked);
                    if (e.target.checked) updateField("endDate", "");
                  }}
                  className="w-4 h-4 rounded"
                />
                Currently working here
              </label>
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isPublished}
                  onChange={(e) => updateField("isPublished", e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                Published
              </label>
            </div>

            {/* Messages */}
            {(formError || formMessage) && (
              <div
                className={clsx(
                  "rounded-xl border px-4 py-3 text-sm inline-flex items-center gap-2",
                  formError
                    ? "bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-400/20 dark:text-rose-300"
                    : "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-400/20 dark:text-emerald-300"
                )}
              >
                {formError ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                {formError || formMessage}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={saving}
              className={clsx(
                "mt-6 w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold transition",
                saving
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed dark:bg-white/10 dark:text-gray-400"
                  : "bg-sky-500 text-white hover:bg-sky-600"
              )}
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <PlusCircle className="w-4 h-4" />}
              {saving ? "Creating..." : "Add Experience"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}