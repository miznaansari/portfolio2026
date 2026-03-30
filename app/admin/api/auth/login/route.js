import { NextResponse } from "next/server";
import { signToken } from "@/lib/jwt";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

export async function POST(request) {
    let body;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ message: "Invalid login payload." }, { status: 400 });
    }

    try {
        const { email, password } = body || {};
        console.log("[Login] Email:", email);

        if (!email || !password) {
            return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
        }

        const normalizedEmail = String(email).trim().toLowerCase();
        const rawPassword = String(password);

        const adminUser = await prisma.admin.findUnique({
            where: { email: normalizedEmail },
        });

        console.log("[Login] Admin user found:", adminUser ? { id: adminUser.id, email: adminUser.email, role: adminUser.role } : null);

        if (!adminUser || !adminUser.is_active) {
            return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
        }

        const adminId = adminUser.id;
        console.log("[Login] Admin ID extracted:", adminId);

        if (!adminId) {
            console.error("[Login] ERROR: adminId is null or undefined");
            return NextResponse.json({ message: "Admin user data is incomplete." }, { status: 500 });
        }

        const isHashedPassword = adminUser.password.startsWith("$2a$") || adminUser.password.startsWith("$2b$") || adminUser.password.startsWith("$2y$");
        const isValid = isHashedPassword
            ? await bcrypt.compare(rawPassword, adminUser.password)
            : rawPassword === adminUser.password;

        console.log("[Login] Password valid:", isValid);

        if (!isValid) {
            return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
        }

        const token = signToken({ id: adminId, email: adminUser.email, role: adminUser.role || "admin" });
        console.log("[Login] Token generated");

        const tokenExpiry = new Date(Date.now() + COOKIE_MAX_AGE * 1000);

        console.log("[Login] Creating/updating session with admin_id:", adminId);

        await prisma.$transaction([
            prisma.admin.update({
                where: { id: adminId },
                data: { last_login_at: new Date() },
            }),
            prisma.admin_session.updateMany({
                where: {
                    admin_id: adminId,
                    is_expired: false,
                },
                data: {
                    is_expired: true,
                },
            }),
            prisma.admin_session.create({
                data: {
                    admin_id: adminId,
                    token,
                    token_expiry: tokenExpiry,
                    is_expired: false,
                },
            }),
        ]);

        console.log("[Login] Session created successfully for admin_id:", adminId);

        const response = NextResponse.json({ success: true, message: "Login successful." });

        response.cookies.set("adminToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            maxAge: COOKIE_MAX_AGE,
        });

        return response;
    } catch (error) {
        console.error("[Login] ERROR:", error.message);
        const message =
            process.env.NODE_ENV === "development"
                ? error?.message || "Login failed due to a server error."
                : "Login failed due to a server error.";

        return NextResponse.json({ message }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({ message: "Use POST for login." }, { status: 405 });
}