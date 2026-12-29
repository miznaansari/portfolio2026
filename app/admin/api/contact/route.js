import { NextResponse } from "next/server";
import { adminRoute } from "@/lib/admin-auth";
import { getMessages } from "@/lib/admin-messages";
import { prisma } from "@/lib/prisma";

export const GET = adminRoute(async (request, admin) => NextResponse.json({ messages: await getMessages(admin) }));

export const DELETE = adminRoute(
  async (request) => {
    const id = new URL(request.url).searchParams.get("id") ?? "";
    await prisma.contactMessage.delete({ where: { id } });
    return NextResponse.json({ success: true });
  },
  { edits: true }
);
