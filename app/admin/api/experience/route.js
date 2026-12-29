import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/admin-auth";
import { readJob } from "@/lib/admin-fields";
import { prisma } from "@/lib/prisma";
import { currentJob, isBuiltInJob, refreshSite } from "@/lib/site-content";

const bad = (error, fields, status = 400) => NextResponse.json({ error, fields }, { status });
const idOf = (request) => new URL(request.url).searchParams.get("id") ?? "";

// The form has one list of lines. The table has two columns for it.
const toRecord = ({ points, ...data }) => (points ? { ...data, achievements: points, description: points.join(" ") } : data);

export const GET = adminRoute(async () => {
  const jobs = await prisma.experience.findMany({ orderBy: { startDate: "desc" } });
  return NextResponse.json({ jobs: jobs.map(currentJob) });
});

export const POST = adminRoute(
  async (request) => {
    const { data, errors, ok } = readJob(await request.json());
    if (!ok) return bad("Some fields need a fix.", errors);
    const job = await prisma.experience.create({ data: toRecord(data) });
    refreshSite();
    return NextResponse.json({ job: currentJob(job) });
  },
  { edits: true }
);

export const PATCH = adminRoute(
  async (request) => {
    const record = await prisma.experience.findUniqueOrThrow({ where: { id: idOf(request) } });
    const { data, errors, ok } = readJob(await request.json(), { partial: true });
    if (!ok) return bad("Some fields need a fix.", errors);

    // Start from what the site shows, so an old record is brought up to date on its first save.
    const { role, company, employmentType, points, techStack } = currentJob(record);
    const job = await prisma.experience.update({
      where: { id: record.id },
      data: toRecord({ role, company, employmentType, points, techStack, ...data }),
    });
    refreshSite();
    return NextResponse.json({ job: currentJob(job) });
  },
  { edits: true }
);

export const DELETE = adminRoute(
  async (request) => {
    const record = await prisma.experience.findUniqueOrThrow({ where: { id: idOf(request) } });
    if (isBuiltInJob(record)) {
      return bad("This role is written into the site, so it cannot be deleted. Hide it instead.", null, 409);
    }
    await prisma.experience.delete({ where: { id: record.id } });
    refreshSite();
    return NextResponse.json({ success: true });
  },
  { edits: true }
);
