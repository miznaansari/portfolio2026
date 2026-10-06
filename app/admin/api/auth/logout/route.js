import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";

export async function POST() {
  const cookieStore = await cookies();
  const token = cookieStore.get("adminToken")?.value;

  if (token) {
    try {
      const payload = verifyToken(token);
      if (payload?.id && prisma.admin_session) {
        await prisma.admin_session.updateMany({
          where: {
            admin_id: payload.id,
            token: token,
            is_expired: false,
          },
          data: {
            is_expired: true,
          },
        });
      }
    } catch {
      // Token expired or invalid, continue deletion
    }
  }

  const response = NextResponse.json({ success: true, message: "Logged out successfully." });

  response.cookies.set("adminToken", "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  return response;
}
