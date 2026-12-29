import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { signToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";

const MAX_AGE = 60 * 60 * 24 * 30;

const fail = (error, status) => NextResponse.json({ error }, { status });

export async function POST(request) {
  const { email, password } = await request.json().catch(() => ({}));
  if (!email || !password) return fail("Enter your email and password.", 400);

  try {
    const admin = await prisma.admin.findUnique({ where: { email: String(email).trim().toLowerCase() } });
    const hashed = admin?.password.startsWith("$2");
    const matches =
      admin?.is_active && (hashed ? await bcrypt.compare(String(password), admin.password) : String(password) === admin.password);
    if (!matches) return fail("That email and password do not match.", 401);

    const token = signToken({ id: admin.id, email: admin.email, role: admin.role });
    await prisma.$transaction([
      prisma.admin.update({ where: { id: admin.id }, data: { last_login_at: new Date() } }),
      // One device at a time for a real admin. Many visitors share the demo account, so
      // there a new sign-in must not throw the others out.
      ...(admin.role === "admin"
        ? [prisma.admin_session.updateMany({ where: { admin_id: admin.id, is_expired: false }, data: { is_expired: true } })]
        : []),
      prisma.admin_session.create({
        data: { admin_id: admin.id, token, token_expiry: new Date(Date.now() + MAX_AGE * 1000) },
      }),
    ]);

    const response = NextResponse.json({ success: true });
    response.cookies.set("adminToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: MAX_AGE,
    });
    return response;
  } catch (error) {
    console.error("[admin] sign in:", error);
    return fail("The server could not sign you in. Try again in a moment.", 500);
  }
}
