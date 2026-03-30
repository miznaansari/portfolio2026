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

// ✅ GET (Latest first)
export async function GET(request) {
  try {
    const adminUser = await getLoggedAdmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const data = await prisma.experience.findMany({
      orderBy: [
        { isCurrent: "desc" },
        { startDate: "desc" }
      ],
    });

    return NextResponse.json({
      experiences: data,
      role: adminUser.role,
      canCreate: adminUser.role === "admin",
    });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

// ✅ POST (Create Experience)
export async function POST(req) {
  try {
    const adminUser = await getLoggedAdmin(req);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (adminUser.role !== "admin") {
      return NextResponse.json(
        { error: "Only admin role can add experiences. Guest access is view-only." },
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

    const normalizedAchievements = Array.isArray(body.achievements)
      ? body.achievements
      : String(body.achievements || "")
          .split("\n")
          .map((item) => item.trim())
          .filter(Boolean);

    if (!body.company || !body.role || !body.startDate) {
      return NextResponse.json(
        { error: "company, role, and startDate are required." },
        { status: 400 }
      );
    }

    const exp = await prisma.experience.create({
      data: {
        company: body.company,
        role: body.role,
        employmentType: body.employmentType || null,

        startDate: new Date(body.startDate),
        endDate: body.endDate ? new Date(body.endDate) : null,
        isCurrent: body.isCurrent === true,

        logo: body.logo || null,
        description: body.description || null,

        techStack: normalizedTechStack.length ? normalizedTechStack : null,
        tags: normalizedTags.length ? normalizedTags : null,

        companyUrl: body.companyUrl || null,
        linkedinUrl: body.linkedinUrl || null,

        location: body.location || null,
        achievements: normalizedAchievements.length ? normalizedAchievements : null,

        isPublished: body.isPublished !== false,
      },
    });

    return NextResponse.json(exp);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create experience." }, { status: 500 });
  }
}

// ✅ DELETE (Delete Experience)
export async function DELETE(req) {
  try {
    const adminUser = await getLoggedAdmin(req);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (adminUser.role !== "admin") {
      return NextResponse.json(
        { error: "Only admin role can delete experiences." },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(req.url);
    const experienceId = searchParams.get("id");

    if (!experienceId) {
      return NextResponse.json({ error: "Experience ID is required." }, { status: 400 });
    }

    await prisma.experience.delete({
      where: { id: experienceId },
    });

    return NextResponse.json({ success: true, message: "Experience deleted successfully." });
  } catch (error) {
    if (error?.code === "P2025") {
      return NextResponse.json({ error: "Experience not found." }, { status: 404 });
    }
    return NextResponse.json({ error: "Failed to delete experience." }, { status: 500 });
  }
}