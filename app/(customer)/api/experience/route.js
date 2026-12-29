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
