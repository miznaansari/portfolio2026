// What the public site shows. The six projects and two roles are written in
// portfolio-data.js; anything saved later in the admin panel goes on top of that.
import { revalidateTag, unstable_cache } from "next/cache";
import { prisma } from "./prisma";
import { experience as codeJobs, projects as codeProjects } from "./portfolio-data";

// portfolio-data.js was written on this day. Records saved before it still carry older
// text (E-Passbook, for one), so they do not replace it. Later edits do.
const WRITTEN = new Date("2026-12-29T00:00:00+05:30");
const TAG = "site-content";

const isOlder = (record) => new Date(record.updatedAt) < WRITTEN;
const listOf = (value) => (Array.isArray(value) ? value.map(String).filter(Boolean) : []);
const month = (value, style) =>
  value ? new Date(value).toLocaleDateString("en-US", { month: style, year: "numeric", timeZone: "UTC" }) : "";

const codeProjectFor = (record) => codeProjects.find((p) => p.slug === record.slug);
const codeJobFor = (record) => codeJobs.find((job) => `exp-${job.id}` === record.id);

// The longest text a home page chapter can show without touching its scene on the smallest
// phones: a name of one line, or as long as the one the scene was built around.
const limitsFor = (code) => ({ title: Math.max(18, code.title.length), shortDesc: 44, description: 240 });

// A database record with the text the site shows for it today. The admin panel edits this,
// so saving an old record never brings its old text back.
export function currentProject(record) {
  const code = codeProjectFor(record);
  const now = {
    ...record,
    techStack: listOf(record.techStack),
    tags: listOf(record.tags),
    art: code?.image ?? null,
    limits: code ? limitsFor(code) : null,
  };
  if (!code || !isOlder(record)) return now;
  return {
    ...now,
    title: code.title,
    shortDesc: code.subtitle,
    description: code.description,
    category: code.category,
    techStack: code.stack,
    liveUrl: code.liveUrl,
    organization: code.organization ?? null,
    completedAt: new Date(`1 ${code.date} UTC`),
  };
}

export function currentJob(record) {
  const code = codeJobFor(record);
  const achievements = listOf(record.achievements);
  const now = {
    ...record,
    techStack: listOf(record.techStack),
    builtIn: Boolean(code),
    points: achievements.length ? achievements : (record.description ?? "").split(/(?<=\.)\s+/).filter(Boolean),
  };
  if (!code || !isOlder(record)) return now;
  return { ...now, role: code.role, company: code.company, employmentType: code.type, points: code.points, techStack: code.stack };
}

function siteProject(record) {
  const p = currentProject(record);
  const code = codeProjectFor(record);
  return {
    ...(code ?? { id: p.slug, image: p.thumbnail }),
    title: p.title,
    subtitle: p.shortDesc || p.category,
    category: p.category,
    date: month(p.completedAt, "long"),
    description: p.description,
    stack: p.techStack,
    liveUrl: p.liveUrl,
    githubUrl: p.githubUrl,
    organization: p.organization,
  };
}

function siteJob(record) {
  const job = currentJob(record);
  return {
    id: job.id,
    role: job.role,
    company: job.company,
    type: job.employmentType || "Full-Time",
    period: `${month(job.startDate, "short")} – ${job.isCurrent || !job.endDate ? "Present" : month(job.endDate, "short")}`,
    points: job.points,
    stack: job.techStack,
  };
}

const load = unstable_cache(
  async () => {
    const [projects, jobs] = await Promise.all([
      prisma.project.findMany({ orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }] }),
      prisma.experience.findMany({ orderBy: { startDate: "asc" } }),
    ]);
    const saved = new Map(projects.map((record) => [record.slug, record]));
    const savedJobs = new Set(jobs.map((record) => record.id));
    return {
      // The projects with their own scene on the home page, in the order they are written.
      home: codeProjects
        .filter((p) => saved.get(p.slug)?.isPublished !== false)
        .map((p) => (saved.has(p.slug) ? siteProject(saved.get(p.slug)) : p)),
      more: projects.filter((record) => record.isPublished && !codeProjectFor(record)).map(siteProject),
      jobs: [
        ...codeJobs.filter((job) => !savedJobs.has(`exp-${job.id}`)),
        ...jobs.filter((record) => record.isPublished).map(siteJob),
      ],
    };
  },
  [TAG],
  { tags: [TAG], revalidate: 3600 }
);

// The site never waits long for the database, and never breaks without it.
export async function getSite() {
  let timer;
  const late = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("database took too long")), 4000);
  });
  try {
    return await Promise.race([load(), late]);
  } catch (error) {
    console.error("[site-content] showing the text from code:", error.message);
    return { home: codeProjects, more: [], jobs: codeJobs };
  } finally {
    clearTimeout(timer);
  }
}

// Call after every save, so the change is on the site at the next visit.
export const refreshSite = () => revalidateTag(TAG, { expire: 0 });

export const hasOwnScene = (record) => Boolean(codeProjectFor(record));
export const isBuiltInJob = (record) => Boolean(codeJobFor(record));
