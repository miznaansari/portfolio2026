import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

// ✅ GET (Latest first)
export async function GET() {
  try {
    const data = await prisma.experience.findMany({
      where: { isPublished: true },
      orderBy: [
        { isCurrent: "desc" },  // current first
        { startDate: "desc" }   // latest first
      ],
    });

    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch" }, { status: 500 });
  }
}

// ✅ POST (Create Experience)
export async function POST(req) {
  try {
    const body = await req.json();

    const exp = await prisma.experience.create({
      data: {
        company: body.company,
        role: body.role,
        employmentType: body.employmentType,

        startDate: new Date(body.startDate),
        endDate: body.endDate ? new Date(body.endDate) : null,
        isCurrent: body.isCurrent || false,

        logo: body.logo,
        description: body.description,

        techStack: body.techStack,
        tags: body.tags,

        companyUrl: body.companyUrl,
        linkedinUrl: body.linkedinUrl,

        location: body.location,
        achievements: body.achievements,

        isPublished: true,
      },
    });

    return NextResponse.json(exp);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create" }, { status: 500 });
  }
}