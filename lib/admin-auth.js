import { cache } from "react";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { verifyToken } from "./jwt";
import { prisma } from "./prisma";

// The signed-in admin, or null. Pages and routes both ask here.
export const getAdmin = cache(async () => {
  const token = (await cookies()).get("adminToken")?.value;
  const payload = token && verifyToken(token);
  if (!payload?.id) return null;

  const session = await prisma.admin_session.findFirst({
    where: { admin_id: payload.id, token, is_expired: false, token_expiry: { gt: new Date() } },
    select: { id: true, admin: { select: { id: true, name: true, email: true, role: true, is_active: true } } },
  });
  if (!session?.admin?.is_active) return null;
  const { id, name, email, role } = session.admin;
  return { id, name, email, role, sessionId: session.id, canEdit: role === "admin" };
});

const fail = (error, status) => NextResponse.json({ error }, { status });

// Wraps a route: sign-in first, then the edit right if the route changes anything.
export function adminRoute(handler, { edits = false } = {}) {
  return async (request) => {
    try {
      const admin = await getAdmin();
      if (!admin) return fail("You are signed out. Sign in again in a new tab, then come back and retry.", 401);
      if (edits && !admin.canEdit) return fail("The demo account can look around but cannot change anything.", 403);
      return await handler(request, admin);
    } catch (error) {
      if (error?.code === "P2025") return fail("This entry no longer exists. Reload the page.", 404);
      if (error?.code === "P2002") return fail("Another project already uses this web address name. Pick a different one.", 409);
      console.error(`[admin] ${request.method} ${new URL(request.url).pathname}:`, error);
      return fail("The server could not finish this. Try again in a moment.", 500);
    }
  };
}
