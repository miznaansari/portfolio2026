"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import clsx from "clsx";
import { AlertTriangle, CheckCircle2, ChevronLeft, Loader2, PlusCircle, Sparkles } from "lucide-react";

export default function AddProjectPage() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiImage, setAiImage] = useState(null);
  const [thumbnailUploading, setThumbnailUploading] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [aiMessage, setAiMessage] = useState("");
  const [aiError, setAiError] = useState("");
  const [thumbnailError, setThumbnailError] = useState("");
  const thumbnailFileRef = useRef(null);

  const [aiInput, setAiInput] = useState({
    rule: "batch should be null, we use maplibre and nextjs",
    link: "https://maplibre-pi.vercel.app/",
    purpose: "purpose to make this website for add layer the cafes",
  });

  const [formData, setFormData] = useState({
    title: "",
    slug: "",
    shortDesc: "",
    description: "",
    category: "",
    thumbnail: "",
    techStack: "",
    tags: "",
    githubUrl: "",
    liveUrl: "",
    startedAt: "",
    completedAt: "",
    organization: "",
    role: "",
    teamSize: "",
    batch: "",
    isFeatured: false,
    isPublished: true,
  });

  const createSlug = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-");

  const updateField = (field, value) => {
    setFormData((prev) => {
      if (field === "title") {
        return {
          ...prev,
          title: value,
          slug: prev.slug ? prev.slug : createSlug(value),
        };
      }
      return { ...prev, [field]: value };
    });
  };

  const updateAiField = (field, value) => {
    setAiInput((prev) => ({ ...prev, [field]: value }));
  };

  const normalizeToCsv = (value) => {
    if (!value) return "";
    if (Array.isArray(value)) return value.filter(Boolean).join(", ");
    return String(value);
  };

  const toDateInputValue = (value) => {
    if (!value) return "";
    if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      return value;
    }

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  const compressImageTo720p = async (file) => {
    const maxSize = 720;
    const imageUrl = URL.createObjectURL(file);

    try {
      const img = await new Promise((resolve, reject) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => reject(new Error("Failed to load image."));
        image.src = imageUrl;
      });

      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;

      if (width <= maxSize && height <= maxSize) {
        return file;
      }

      const scale = Math.min(maxSize / width, maxSize / height);
      const targetWidth = Math.max(1, Math.round(width * scale));
      const targetHeight = Math.max(1, Math.round(height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = targetWidth;
      canvas.height = targetHeight;

      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Canvas is not supported in this browser.");
      }

      context.drawImage(img, 0, 0, targetWidth, targetHeight);

      const preferredType = file.type === "image/png" || file.type === "image/webp" ? file.type : "image/jpeg";
      const blob = await new Promise((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) {
              resolve(result);
            } else {
              reject(new Error("Failed to compress image."));
            }
          },
          preferredType,
          0.86
        );
      });

      const extension = preferredType === "image/png" ? "png" : preferredType === "image/webp" ? "webp" : "jpg";
      const baseName = file.name.replace(/\.[^/.]+$/, "");

      return new File([blob], `${baseName}-720.${extension}`, { type: preferredType });
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  };

  const extractJsonFromText = (text) => {
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      const fenced = text.match(/```(?:json)?\s*([\s\S]*?)\s*```/i);
      if (fenced?.[1]) {
        try {
          return JSON.parse(fenced[1]);
        } catch {
          // Continue to object extraction fallback.
        }
      }

      const firstCurly = text.indexOf("{");
      const lastCurly = text.lastIndexOf("}");
      if (firstCurly !== -1 && lastCurly !== -1 && lastCurly > firstCurly) {
        const sliced = text.slice(firstCurly, lastCurly + 1);
        try {
          return JSON.parse(sliced);
        } catch {
          return null;
        }
      }
      return null;
    }
  };

  const pickProjectShape = (payload) => {
    if (!payload || typeof payload !== "object") return null;

    const candidates = [
      payload,
      payload.data,
      payload.result,
      payload.project,
      payload.response,
    ];

    for (const candidate of candidates) {
      if (candidate && typeof candidate === "object" && (candidate.title || candidate.slug || candidate.description)) {
        return candidate;
      }
    }

    return null;
  };

  const handleAiGenerate = async () => {
    setAiError("");
    setAiMessage("");
    setFormError("");
    setFormMessage("");

    if (!aiInput.link.trim() || !aiInput.purpose.trim()) {
      setAiError("Please provide both link and purpose for AI generation.");
      return;
    }

    if (aiImage && !aiImage.type.startsWith("image/")) {
      setAiError("Please upload a valid image file.");
      return;
    }

    setAiLoading(true);

    try {
      const body = new FormData();
      body.append("rule", aiInput.rule);
      body.append("link", aiInput.link);
      body.append("purpose", aiInput.purpose);
      if (aiImage) {
        const compressedAiImage = await compressImageTo720p(aiImage);
        body.append("data", compressedAiImage);
      }

      const response = await fetch("/admin/api/ai", {
        method: "POST",
        body,
      });

      const rawText = await response.text();
      if (!response.ok) {
        setAiError(rawText || "Unable to fetch AI data.");
        return;
      }

      const parsed = extractJsonFromText(rawText);
      const project = pickProjectShape(parsed);

      if (!project) {
        setAiError("AI response was received, but no valid project JSON was found.");
        return;
      }

      setFormData((prev) => ({
        ...prev,
        title: project.title ?? prev.title,
        slug: project.slug ?? (project.title ? createSlug(project.title) : prev.slug),
        shortDesc: project.shortDesc ?? prev.shortDesc,
        description: project.description ?? prev.description,
        category: project.category ?? prev.category,
        thumbnail: project.thumbnail ?? prev.thumbnail,
        techStack: normalizeToCsv(project.techStack) || prev.techStack,
        tags: normalizeToCsv(project.tags) || prev.tags,
        githubUrl: project.githubUrl ?? prev.githubUrl,
        liveUrl: project.liveUrl ?? prev.liveUrl,
        startedAt: toDateInputValue(project.startedAt) || prev.startedAt,
        completedAt: toDateInputValue(project.completedAt) || prev.completedAt,
        organization: project.organization ?? prev.organization,
        role: project.role ?? prev.role,
        teamSize: project.teamSize !== null && project.teamSize !== undefined ? String(project.teamSize) : prev.teamSize,
        batch: project.batch !== null && project.batch !== undefined ? String(project.batch) : "",
        isFeatured: typeof project.isFeatured === "boolean" ? project.isFeatured : prev.isFeatured,
        isPublished: typeof project.isPublished === "boolean" ? project.isPublished : prev.isPublished,
      }));

      setAiMessage("AI fields generated. Review and then click Create Project.");
    } catch {
      setAiError("Unable to fetch AI data.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleThumbnailUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setThumbnailError("");

    if (!file.type.startsWith("image/")) {
      setThumbnailError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    setThumbnailUploading(true);

    try {
      const compressedFile = await compressImageTo720p(file);

      const body = new FormData();
      body.append("file", compressedFile);
      body.append("uploadType", "productImage");

      const response = await fetch("/admin/api/upload", {
        method: "POST",
        body,
      });

      const data = await response.json();
      if (!response.ok || !data?.success || !data?.imageUrl) {
        setThumbnailError(data?.message || "Thumbnail upload failed.");
        return;
      }

      updateField("thumbnail", data.imageUrl);
    } catch {
      setThumbnailError("Thumbnail upload failed.");
    } finally {
      setThumbnailUploading(false);
    }
  };

  const removeThumbnail = () => {
    updateField("thumbnail", "");
    setThumbnailError("");
    if (thumbnailFileRef.current) {
      thumbnailFileRef.current.value = "";
    }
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
        teamSize: formData.teamSize ? Number(formData.teamSize) : null,
      };

      const response = await fetch("/admin/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        setFormError(data?.error || "Unable to create project.");
        setSaving(false);
        return;
      }

      setFormMessage("Project added successfully!");
      setTimeout(() => {
        router.push("/admin/projects");
      }, 1500);
    } catch {
      setFormError("Unable to create project.");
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
            <h1 className="text-3xl md:text-4xl font-bold">Add New Project</h1>
            <p className="mt-2 text-gray-600 dark:text-gray-300">Fill in all the details to add a new project</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="rounded-2xl border border-sky-200/80 bg-sky-50/70 p-4 md:p-5 dark:border-sky-400/20 dark:bg-sky-500/10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base md:text-lg font-semibold inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-sky-600 dark:text-sky-300" />
                    AI Project Autofill
                  </h2>
                  <p className="mt-1 text-xs md:text-sm text-gray-600 dark:text-gray-300">
                    Provide rule, link, and purpose to generate project fields automatically.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAiGenerate}
                  disabled={aiLoading}
                  className={clsx(
                    "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition",
                    aiLoading
                      ? "bg-sky-100 text-sky-400 cursor-not-allowed dark:bg-sky-400/20 dark:text-sky-200/60"
                      : "bg-sky-500 text-white hover:bg-sky-600"
                  )}
                >
                  {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {aiLoading ? "Generating..." : "Generate with AI"}
                </button>
              </div>

              <div className="mt-4 grid gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">AI Rule</label>
                  <textarea
                    value={aiInput.rule}
                    onChange={(e) => updateAiField("rule", e.target.value)}
                    rows={2}
                    placeholder="batch should be null, we use maplibre and nextjs ..."
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                  />
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Website Link *</label>
                    <input
                      value={aiInput.link}
                      onChange={(e) => updateAiField("link", e.target.value)}
                      placeholder="https://maplibre-pi.vercel.app/"
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Purpose *</label>
                    <input
                      value={aiInput.purpose}
                      onChange={(e) => updateAiField("purpose", e.target.value)}
                      placeholder="purpose to make this website for add layer the cafes"
                      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Upload Image (optional)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAiImage(e.target.files?.[0] || null)}
                    className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none file:mr-3 file:rounded-lg file:border-0 file:bg-sky-500 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-white hover:file:bg-sky-600 dark:border-white/10 dark:bg-slate-950/40"
                  />
                  {aiImage && (
                    <p className="mt-2 text-xs text-gray-600 dark:text-gray-300">
                      Selected: {aiImage.name}
                    </p>
                  )}
                </div>
              </div>

              {(aiError || aiMessage) && (
                <div
                  className={clsx(
                    "mt-4 rounded-xl border px-4 py-3 text-sm inline-flex items-center gap-2",
                    aiError
                      ? "bg-rose-50 border-rose-200 text-rose-700 dark:bg-rose-500/10 dark:border-rose-400/20 dark:text-rose-300"
                      : "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-400/20 dark:text-emerald-300"
                  )}
                >
                  {aiError ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
                  {aiError || aiMessage}
                </div>
              )}
            </div>

            {/* Title & Slug */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Project Title *</label>
                <input
                  value={formData.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g., E-Commerce Platform"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Slug *</label>
                <input
                  value={formData.slug}
                  onChange={(e) => updateField("slug", createSlug(e.target.value))}
                  placeholder="e-commerce-platform"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                  required
                />
              </div>
            </div>

            {/* Category & Thumbnail */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Category *</label>
                <input
                  value={formData.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  placeholder="e.g., E-Commerce"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Thumbnail URL *</label>
                <input
                  value={formData.thumbnail}
                  onChange={(e) => updateField("thumbnail", e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                  required
                />

                <div className="mt-3 rounded-xl border border-dashed border-gray-300 p-3 dark:border-white/20">
                  <div className="flex flex-wrap items-center gap-3">
                    <label className={clsx(
                      "inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition cursor-pointer",
                      thumbnailUploading
                        ? "bg-gray-200 text-gray-500 cursor-not-allowed dark:bg-white/10 dark:text-gray-400"
                        : "bg-sky-500 text-white hover:bg-sky-600"
                    )}>
                      {thumbnailUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                      {thumbnailUploading ? "Uploading..." : "Upload Thumbnail"}
                      <input
                        ref={thumbnailFileRef}
                        type="file"
                        accept="image/*"
                        onChange={handleThumbnailUpload}
                        disabled={thumbnailUploading}
                        className="hidden"
                      />
                    </label>

                    {formData.thumbnail && (
                      <button
                        type="button"
                        onClick={removeThumbnail}
                        className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-400/30 dark:text-rose-300 dark:hover:bg-rose-500/10"
                      >
                        Remove
                      </button>
                    )}
                  </div>

                  {thumbnailError && (
                    <p className="mt-2 text-xs text-rose-600 dark:text-rose-300">{thumbnailError}</p>
                  )}

                  {formData.thumbnail && (
                    <div className="mt-3">
                      <img
                        src={formData.thumbnail}
                        alt="Thumbnail preview"
                        className="h-32 w-full max-w-xs rounded-lg border border-gray-200 object-cover dark:border-white/10"
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Short Description */}
            <div>
              <label className="block text-sm font-medium mb-2">Short Description</label>
              <textarea
                value={formData.shortDesc}
                onChange={(e) => updateField("shortDesc", e.target.value)}
                placeholder="Brief overview..."
                rows={2}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
              />
            </div>

            {/* Full Description */}
            <div>
              <label className="block text-sm font-medium mb-2">Full Description *</label>
              <textarea
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Detailed project description..."
                rows={4}
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                required
              />
            </div>

            {/* Tech Stack & Tags */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Tech Stack (comma separated) *</label>
                <input
                  value={formData.techStack}
                  onChange={(e) => updateField("techStack", e.target.value)}
                  placeholder="Next.js, Prisma, PostgreSQL"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Tags (comma separated)</label>
                <input
                  value={formData.tags}
                  onChange={(e) => updateField("tags", e.target.value)}
                  placeholder="web, fullstack, production"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
            </div>

            {/* GitHub & Live URLs */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">GitHub URL</label>
                <input
                  value={formData.githubUrl}
                  onChange={(e) => updateField("githubUrl", e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Live URL</label>
                <input
                  value={formData.liveUrl}
                  onChange={(e) => updateField("liveUrl", e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
            </div>

            {/* Started At & Completed At */}
            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Started At</label>
                <input
                  type="date"
                  value={formData.startedAt}
                  onChange={(e) => updateField("startedAt", e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Completed At</label>
                <input
                  type="date"
                  value={formData.completedAt}
                  onChange={(e) => updateField("completedAt", e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
            </div>

            {/* Organization, Role, Team Size, Batch */}
            <div className="grid md:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Organization</label>
                <input
                  value={formData.organization}
                  onChange={(e) => updateField("organization", e.target.value)}
                  placeholder="Company name"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Role</label>
                <input
                  value={formData.role}
                  onChange={(e) => updateField("role", e.target.value)}
                  placeholder="e.g., Lead Developer"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Team Size</label>
                <input
                  value={formData.teamSize}
                  onChange={(e) => updateField("teamSize", e.target.value)}
                  placeholder="5"
                  type="number"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Batch</label>
                <input
                  value={formData.batch}
                  onChange={(e) => updateField("batch", e.target.value)}
                  placeholder="e.g., 2024-2025"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-sky-300 focus:ring-2 focus:ring-sky-100 dark:border-white/10 dark:bg-slate-950/40 dark:focus:border-sky-400"
                />
              </div>
            </div>

            {/* Checkboxes */}
            <div className="flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => updateField("isFeatured", e.target.checked)}
                  className="w-4 h-4 rounded"
                />
                Featured project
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
              {saving ? "Creating..." : "Create Project"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
