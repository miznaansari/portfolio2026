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

    const c = await cookies();
    const token = c.get("adminToken")?.value;

    if (!token) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }

    const decoded = verifyToken(token);
    if (!decoded?.id) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }

    try {
      const session = await prisma.admin_session.findFirst({
        where: { admin_id: decoded.id, token, is_expired: false, token_expiry: { gt: new Date() } },
      });

      if (!session) {
        return NextResponse.redirect(new URL("/admin", req.url));
      }
    } catch {
      return NextResponse.redirect(new URL("/admin", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/((?!_next/static|_next/image|favicon.ico).*)" ],
  runtime: "nodejs",
};