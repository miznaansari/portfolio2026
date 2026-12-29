import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/admin-auth";
import { readProject } from "@/lib/admin-fields";
import { prisma } from "@/lib/prisma";
import { currentProject, hasOwnScene, refreshSite } from "@/lib/site-content";

const bad = (error, fields, status = 400) => NextResponse.json({ error, fields }, { status });
const idOf = (request) => new URL(request.url).searchParams.get("id") ?? "";

export const GET = adminRoute(async () => {
  const projects = await prisma.project.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ projects: projects.map(currentProject) });
});

export const POST = adminRoute(
  async (request) => {
    const { data, errors, ok } = readProject(await request.json());
    if (!ok) return bad("Some fields need a fix.", errors);
    const project = await prisma.project.create({ data });
    refreshSite();
    return NextResponse.json({ project: currentProject(project) });
  },
  { edits: true }
);

export const PATCH = adminRoute(
  async (request) => {
    const record = await prisma.project.findUniqueOrThrow({ where: { id: idOf(request) } });
    // Start from what the site shows, so an old record is brought up to date on its first save.
    const { limits, title, shortDesc, description, category, techStack, liveUrl, organization, completedAt } = currentProject(record);
    const { data, errors, ok } = readProject(await request.json(), { limits, partial: true });
    if (!ok) return bad("Some fields need a fix.", errors);

    const project = await prisma.project.update({
      where: { id: record.id },
      data: { title, shortDesc, description, category, techStack, liveUrl, organization, completedAt, ...data },
    });
    refreshSite();
    return NextResponse.json({ project: currentProject(project) });
  },
  { edits: true }
);

export const DELETE = adminRoute(
  async (request) => {
    const record = await prisma.project.findUniqueOrThrow({ where: { id: idOf(request) } });
    if (hasOwnScene(record)) {
      return bad("This project has its own scene on the home page, so it cannot be deleted. Hide it instead.", null, 409);
    }
    await prisma.project.delete({ where: { id: record.id } });
    refreshSite();
    return NextResponse.json({ success: true });
  },
  { edits: true }
);
