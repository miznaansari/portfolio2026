"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import clsx from "clsx";
import { AlertCircle, CheckCircle2, ChevronLeft, Loader2, Plus, Briefcase } from "lucide-react";

export default function AddExperiencePage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState("");

  const [formData, setFormData] = useState({
    company: "",
    role: "",
    employmentType: "Full-Time",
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
        setFormError(data?.error || "Unable to save experience record.");
        setSaving(false);
        return;
      }

      setFormMessage("Experience successfully logged to portfolio!");
      setTimeout(() => {
        router.push("/admin/experience");
      }, 1200);
    } catch {
      setFormError("Network error while creating experience.");
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Top Banner */}
      <section className="bg-white border-b border-gray-200 py-6 sm:py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <button
            onClick={() => router.back()}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 hover:text-gray-900 mb-4 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Back to Experience List</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                Add Work Experience
              </h1>
              <p className="text-xs sm:text-sm text-gray-500">
                Log a new position, internship, or technical role for your timeline.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Form */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
        <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Company & Role */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Company / Organization *
                </label>
                <input
                  value={formData.company}
                  onChange={(e) => updateField("company", e.target.value)}
                  placeholder="e.g. A2D Eats Pvt. Ltd."
                  required
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Job Role / Title *
                </label>
                <input
                  value={formData.role}
                  onChange={(e) => updateField("role", e.target.value)}
                  placeholder="e.g. Full Stack Developer"
                  required
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>
            </div>

            {/* Employment Type & Location */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Employment Type
                </label>
                <select
                  value={formData.employmentType}
                  onChange={(e) => updateField("employmentType", e.target.value)}
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all cursor-pointer font-medium"
                >
                  <option value="Full-Time">Full-Time</option>
                  <option value="Internship">Internship</option>
                  <option value="Part-Time">Part-Time</option>
                  <option value="Contract">Contract</option>
                  <option value="Freelance">Freelance</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Location
                </label>
                <input
                  value={formData.location}
                  onChange={(e) => updateField("location", e.target.value)}
                  placeholder="e.g. Mau, UP / Remote"
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>
            </div>

            {/* Dates & Currently Working */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Start Date *
                </label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => updateField("startDate", e.target.value)}
                  required
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  End Date
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => updateField("endDate", e.target.value)}
                  disabled={formData.isCurrent}
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all font-medium disabled:opacity-40"
                />
              </div>
            </div>

            {/* Checkbox: Current Position */}
            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isCurrent}
                  onChange={(e) => {
                    updateField("isCurrent", e.target.checked);
                    if (e.target.checked) updateField("endDate", "");
                  }}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
                Currently Working in this Position
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isPublished}
                  onChange={(e) => updateField("isPublished", e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
                Published to Live Portfolio
              </label>
            </div>

            {/* Tech Stack */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Tech Stack (Comma Separated) *
              </label>
              <input
                value={formData.techStack}
                onChange={(e) => updateField("techStack", e.target.value)}
                placeholder="e.g. Next.js, React, Prisma, MySQL, BullMQ, Redis"
                required
                className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Description &amp; Key Responsibilities
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                rows={3}
                placeholder="Summary of engineering focus, systems built, or team contributions..."
                className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all resize-none"
              />
            </div>

            {/* Achievements */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Key Achievements (One per line)
              </label>
              <textarea
                value={formData.achievements}
                onChange={(e) => updateField("achievements", e.target.value)}
                rows={3}
                placeholder="Build and maintain full-stack web applications using Next.js, React, Prisma and MySQL.&#10;Develop responsive user interfaces and integrate frontend applications with backend APIs.&#10;Use BullMQ for background jobs and asynchronous processing of high-volume tasks."
                className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all resize-none"
              />
            </div>

            {/* URLs (Optional) */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Company Website URL
                </label>
                <input
                  value={formData.companyUrl}
                  onChange={(e) => updateField("companyUrl", e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Company Logo Image URL
                </label>
                <input
                  value={formData.logo}
                  onChange={(e) => updateField("logo", e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>
            </div>

            {/* Notification Messages */}
            {formError && (
              <div className="p-3.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formMessage && (
              <div className="p-3.5 rounded-md bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{formMessage}</span>
              </div>
            )}

            {/* Actions */}
            <div className="pt-4 border-t border-gray-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => router.back()}
                className="h-12 px-6 rounded-md border border-gray-200 text-gray-700 font-semibold text-sm hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className={clsx(
                  "h-12 px-8 rounded-md bg-blue-600 text-white font-bold text-sm inline-flex items-center gap-2 hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all cursor-pointer",
                  saving && "opacity-60 pointer-events-none"
                )}
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4 stroke-[2.5]" />}
                <span>{saving ? "Saving Experience..." : "Save Experience"}</span>
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}