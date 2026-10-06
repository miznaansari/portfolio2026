"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import clsx from "clsx";
import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  Loader2,
  Plus,
  Sparkles,
  FolderKanban,
  Upload,
} from "lucide-react";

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
    rule: "Use modern Next.js and Tailwind CSS standards",
    link: "https://epassbook-nextjs.vercel.app/",
    purpose: "Digital passbook management system with transaction tracking",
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
          // ignore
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

    if (!aiInput.link.trim() || !aiInput.purpose.trim()) {
      setAiError("Website link and purpose are required for AI autofill.");
      return;
    }

    setAiLoading(true);

    try {
      let imageBase64 = null;
      let imageMimeType = null;

      if (aiImage) {
        const compressedImage = await compressImageTo720p(aiImage);
        const dataUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error("Unable to read image."));
          reader.readAsDataURL(compressedImage);
        });

        if (typeof dataUrl === "string") {
          const commaIndex = dataUrl.indexOf(",");
          if (commaIndex !== -1) {
            imageBase64 = dataUrl.slice(commaIndex + 1);
            imageMimeType = compressedImage.type || "image/jpeg";
          }
        }
      }

      const response = await fetch("/admin/api/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          rule: aiInput.rule,
          link: aiInput.link,
          purpose: aiInput.purpose,
          imageBase64,
          imageMimeType,
        }),
      });

      const raw = await response.json().catch(() => ({}));

      if (!response.ok) {
        setAiError(raw?.error || raw?.message || "Failed to generate project fields.");
        setAiLoading(false);
        return;
      }

      const generatedText = raw?.result || raw?.text || raw?.response || raw?.content || "";
      const parsedJson = extractJsonFromText(generatedText) || (typeof raw === "object" ? raw : null);
      const shapedProject = pickProjectShape(parsedJson);

      if (!shapedProject) {
        setAiError("AI responded with invalid format.");
        setAiLoading(false);
        return;
      }

      setFormData((prev) => {
        const nextTitle = shapedProject.title || prev.title;
        const nextSlug = shapedProject.slug ? createSlug(shapedProject.slug) : createSlug(nextTitle || prev.slug);

        return {
          ...prev,
          title: nextTitle,
          slug: nextSlug,
          shortDesc: shapedProject.shortDesc || prev.shortDesc,
          description: shapedProject.description || prev.description,
          category: shapedProject.category || prev.category,
          thumbnail: shapedProject.thumbnail || prev.thumbnail,
          techStack: shapedProject.techStack ? normalizeToCsv(shapedProject.techStack) : prev.techStack,
          tags: shapedProject.tags ? normalizeToCsv(shapedProject.tags) : prev.tags,
          githubUrl: shapedProject.githubUrl || prev.githubUrl,
          liveUrl: shapedProject.liveUrl || aiInput.link || prev.liveUrl,
          startedAt: toDateInputValue(shapedProject.startedAt) || prev.startedAt,
          completedAt: toDateInputValue(shapedProject.completedAt) || prev.completedAt,
          organization: shapedProject.organization || prev.organization,
          role: shapedProject.role || prev.role,
          teamSize: shapedProject.teamSize !== undefined && shapedProject.teamSize !== null ? String(shapedProject.teamSize) : prev.teamSize,
          batch: shapedProject.batch || prev.batch,
          isFeatured: typeof shapedProject.isFeatured === "boolean" ? shapedProject.isFeatured : prev.isFeatured,
          isPublished: typeof shapedProject.isPublished === "boolean" ? shapedProject.isPublished : prev.isPublished,
        };
      });

      setAiMessage("Autofill completed successfully!");
    } catch {
      setAiError("AI autofill failed. Check console or network.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleThumbnailUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setThumbnailError("");
    setThumbnailUploading(true);

    try {
      const uploadFormData = new FormData();
      uploadFormData.append("file", file);

      const response = await fetch("/admin/api/upload", {
        method: "POST",
        body: uploadFormData,
      });

      const data = await response.json();
      if (!response.ok) {
        setThumbnailError(data?.error || "Thumbnail upload failed.");
        setThumbnailUploading(false);
        return;
      }

      setFormData((prev) => ({ ...prev, thumbnail: data.url }));
    } catch {
      setThumbnailError("Error during upload.");
    } finally {
      setThumbnailUploading(false);
    }
  };

  const removeThumbnail = () => {
    setFormData((prev) => ({ ...prev, thumbnail: "" }));
    if (thumbnailFileRef.current) thumbnailFileRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    setFormMessage("");
    setSaving(true);

    try {
      const payload = {
        ...formData,
        techStack: formData.techStack.split(",").map((t) => t.trim()).filter(Boolean),
        tags: formData.tags ? formData.tags.split(",").map((t) => t.trim()).filter(Boolean) : [],
        teamSize: formData.teamSize ? parseInt(formData.teamSize, 10) : null,
      };

      const response = await fetch("/admin/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      if (!response.ok) {
        setFormError(data?.error || "Unable to save project.");
        setSaving(false);
        return;
      }

      setFormMessage("Project created and deployed to portfolio!");
      setTimeout(() => {
        router.push("/admin/projects");
      }, 1200);
    } catch {
      setFormError("Network failure while creating project.");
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
            <span>Back to Projects List</span>
          </button>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
              <FolderKanban className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight">
                Add New Project
              </h1>
              <p className="text-xs sm:text-sm text-gray-500">
                Register a new repository or live web application to your portfolio showcase.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pt-8">
        <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-10 space-y-8">
          {/* AI Autofill Assistant */}
          <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-blue-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-600" />
                  <span>AI Autofill Generator</span>
                </h2>
                <p className="text-xs text-blue-700 mt-0.5">
                  Input project link and purpose to auto-generate all fields instantly.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAiGenerate}
                disabled={aiLoading}
                className={clsx(
                  "h-10 px-5 rounded-md bg-blue-600 text-white font-bold text-xs uppercase flex items-center gap-2 hover:bg-blue-700 hover:scale-105 active:scale-95 transition-all cursor-pointer",
                  aiLoading && "opacity-70 pointer-events-none"
                )}
              >
                {aiLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{aiLoading ? "Generating..." : "Generate with AI"}</span>
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-blue-900 mb-1">
                  Website URL *
                </label>
                <input
                  value={aiInput.link}
                  onChange={(e) => updateAiField("link", e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-white border border-blue-200 rounded-md px-3.5 py-2 text-sm text-gray-900 outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-blue-900 mb-1">
                  Project Purpose *
                </label>
                <input
                  value={aiInput.purpose}
                  onChange={(e) => updateAiField("purpose", e.target.value)}
                  placeholder="e.g. E-Commerce platform with payment gateways"
                  className="w-full bg-white border border-blue-200 rounded-md px-3.5 py-2 text-sm text-gray-900 outline-none focus:border-blue-600"
                />
              </div>
            </div>

            {aiError && (
              <p className="text-xs text-rose-600 font-semibold flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5" /> {aiError}
              </p>
            )}
            {aiMessage && (
              <p className="text-xs text-emerald-700 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> {aiMessage}
              </p>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title & Slug */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Project Title *
                </label>
                <input
                  value={formData.title}
                  onChange={(e) => updateField("title", e.target.value)}
                  placeholder="e.g. E-Passbook"
                  required
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  URL Slug *
                </label>
                <input
                  value={formData.slug}
                  onChange={(e) => updateField("slug", createSlug(e.target.value))}
                  placeholder="epassbook"
                  required
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>
            </div>

            {/* Category & Thumbnail */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Category *
                </label>
                <input
                  value={formData.category}
                  onChange={(e) => updateField("category", e.target.value)}
                  placeholder="e.g. Full-Stack / Financial Tech"
                  required
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Thumbnail Image URL *
                </label>
                <div className="flex gap-2">
                  <input
                    value={formData.thumbnail}
                    onChange={(e) => updateField("thumbnail", e.target.value)}
                    placeholder="https://..."
                    required
                    className="flex-1 bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                  />
                  <label className="h-10 px-3.5 bg-gray-200 hover:bg-gray-300 text-gray-800 rounded-md text-xs font-bold uppercase flex items-center gap-1 cursor-pointer shrink-0">
                    {thumbnailUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>Upload</span>
                    <input
                      ref={thumbnailFileRef}
                      type="file"
                      accept="image/*"
                      onChange={handleThumbnailUpload}
                      disabled={thumbnailUploading}
                      className="hidden"
                    />
                  </label>
                </div>
                {thumbnailError && (
                  <p className="text-xs text-rose-600 mt-1">{thumbnailError}</p>
                )}
              </div>
            </div>

            {/* Live URL & GitHub URL */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Live Site Application URL
                </label>
                <input
                  value={formData.liveUrl}
                  onChange={(e) => updateField("liveUrl", e.target.value)}
                  placeholder="https://epassbook-nextjs.vercel.app/"
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  GitHub Repository URL
                </label>
                <input
                  value={formData.githubUrl}
                  onChange={(e) => updateField("githubUrl", e.target.value)}
                  placeholder="https://github.com/..."
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>
            </div>

            {/* Tech Stack & Tags */}
            <div className="grid md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Tech Stack (Comma Separated) *
                </label>
                <input
                  value={formData.techStack}
                  onChange={(e) => updateField("techStack", e.target.value)}
                  placeholder="Next.js, React, Prisma, MySQL, Tailwind CSS"
                  required
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                  Tags (Comma Separated)
                </label>
                <input
                  value={formData.tags}
                  onChange={(e) => updateField("tags", e.target.value)}
                  placeholder="web, production, enterprise"
                  className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all"
                />
              </div>
            </div>

            {/* Short & Full Description */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Short Description
              </label>
              <textarea
                value={formData.shortDesc}
                onChange={(e) => updateField("shortDesc", e.target.value)}
                placeholder="Digital passbook management system built with Next.js and Prisma..."
                rows={2}
                className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700 mb-1.5">
                Full Technical Description *
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => updateField("description", e.target.value)}
                placeholder="Detailed technical specifications, architecture decisions, and database pipelines..."
                rows={4}
                required
                className="w-full bg-gray-100 border-2 border-transparent focus:border-blue-600 focus:bg-white rounded-md px-4 py-2.5 text-sm text-gray-900 outline-none transition-all resize-none"
              />
            </div>

            {/* Status Checkboxes */}
            <div className="flex flex-wrap items-center gap-6 pt-1">
              <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isFeatured}
                  onChange={(e) => updateField("isFeatured", e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
                Mark as Featured Project
              </label>

              <label className="inline-flex items-center gap-2 text-sm font-semibold text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.isPublished}
                  onChange={(e) => updateField("isPublished", e.target.checked)}
                  className="w-4 h-4 rounded text-blue-600 cursor-pointer"
                />
                Published to Live Showcase
              </label>
            </div>

            {/* Feedback Notices */}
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
                <span>{saving ? "Deploying Project..." : "Deploy Project"}</span>
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}
