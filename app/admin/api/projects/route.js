import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";

async function getLoggedAdmin(request) {
  const token = request.cookies.get("adminToken")?.value;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload?.id) return null;

  const session = await prisma.admin_session.findFirst({
    where: {
      admin_id: payload.id,
      token,
      is_expired: false,
      token_expiry: { gt: new Date() },
    },
    include: {
      admin: true,
    },
  });

  if (!session?.admin?.is_active) return null;
  return session.admin;
}

// GET all projects
export async function GET(request) {
  try {
    const adminUser = await getLoggedAdmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const projects = await prisma.project.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      projects,
      role: adminUser.role,
      canCreate: adminUser.role === "admin",
    });
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

// CREATE project
export async function POST(req) {
  try {
    const adminUser = await getLoggedAdmin(req);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (adminUser.role !== "admin") {
      return NextResponse.json(
        { error: "Only admin role can add projects. Guest access is view-only." },
        { status: 403 }
      );
    }

    const body = await req.json();

    const normalizedTechStack = Array.isArray(body.techStack)
      ? body.techStack
      : String(body.techStack || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

    const normalizedTags = Array.isArray(body.tags)
      ? body.tags
      : String(body.tags || "")
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean);

    if (!body.title || !body.slug || !body.description || !body.thumbnail || !body.category) {
      return NextResponse.json(
        { error: "title, slug, description, thumbnail, and category are required." },
        { status: 400 }
      );
    }

    if (!normalizedTechStack.length) {
      return NextResponse.json({ error: "Add at least one tech stack item." }, { status: 400 });
    }

    const project = await prisma.project.create({
      data: {
        title: body.title,
        slug: body.slug,
        description: body.description,
        shortDesc: body.shortDesc || null,
        thumbnail: body.thumbnail,
        images: Array.isArray(body.images) ? body.images : null,
        githubUrl: body.githubUrl || null,
        liveUrl: body.liveUrl || null,
        linkedinUrl: body.linkedinUrl || null,
        techStack: normalizedTechStack,
        category: body.category,
        tags: normalizedTags.length ? normalizedTags : null,
        startedAt: body.startedAt ? new Date(body.startedAt) : null,
        completedAt: body.completedAt ? new Date(body.completedAt) : null,
        organization: body.organization || null,
        role: body.role || null,
        teamSize: Number.isFinite(Number(body.teamSize)) ? Number(body.teamSize) : null,
        batch: body.batch || null,
        isFeatured: Boolean(body.isFeatured),
        isPublished: body.isPublished !== false,
      },
    });

    return NextResponse.json(project);
  } catch (error) {
    if (error?.code === "P2002") {
      return NextResponse.json({ error: "Slug already exists. Use a unique slug." }, { status: 409 });
    }
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}

// DELETE project
export async function DELETE(req) {
  try {
    const adminUser = await getLoggedAdmin(req);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (adminUser.role !== "admin") {
      return NextResponse.json(
        { error: "Only admin role can delete projects." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const projectId = searchParams.get("id");

    if (!projectId) {
      return NextResponse.json({ error: "Project ID is required." }, { status: 400 });
    }

    await prisma.project.delete({
      where: { id: projectId },
    });

    return NextResponse.json({ success: true, message: "Project deleted successfully." });
  } catch (error) {
    if (error?.code === "P2025") {
      return NextResponse.json({ error: "Project not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to delete project." }, { status: 500 });
  }
}