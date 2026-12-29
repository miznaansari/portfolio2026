import { NextResponse } from "next/server";
import { verifyToken } from "./lib/jwt";
import { prisma } from "./lib/prisma";
import { cookies } from "next/headers";

export async function middleware(req) {
  const pathname = req.nextUrl.pathname;

  if (pathname.startsWith("/_next") || pathname.startsWith("/favicon") || pathname.includes(".")) {
    return NextResponse.next();
  }

  if (pathname.startsWith("/admin")) {
    if (pathname === "/admin" || pathname === "/admin/api/auth/login") {
      return NextResponse.next();
    }

    const signedOut = () =>
      pathname.startsWith("/admin/api/")
        ? NextResponse.json({ error: "You are signed out. Sign in again in a new tab, then come back and retry." }, { status: 401 })
        : NextResponse.redirect(new URL("/admin", req.url));

    const c = await cookies();
    const token = c.get("adminToken")?.value;

    if (!token) {
      return signedOut();
    }

    const decoded = verifyToken(token);
    if (!decoded?.id) {
      return signedOut();
    }

    try {
      const session = await prisma.admin_session.findFirst({
        where: { admin_id: decoded.id, token, is_expired: false, token_expiry: { gt: new Date() } },
      });

      if (!session) {
        return signedOut();
      }
    } catch {
      return signedOut();
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/((?!_next/static|_next/image|favicon.ico).*)" ],
  runtime: "nodejs",
};