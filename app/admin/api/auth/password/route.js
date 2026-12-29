import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { adminRoute } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";

const bad = (field, message) => NextResponse.json({ error: message, fields: { [field]: message } }, { status: 400 });

export const POST = adminRoute(
  async (request, admin) => {
    const { current = "", next = "" } = await request.json();
    if (String(next).length < 10) return bad("next", "Use at least 10 characters");

    const { password } = await prisma.admin.findUniqueOrThrow({ where: { id: admin.id }, select: { password: true } });
    const matches = password.startsWith("$2") ? await bcrypt.compare(String(current), password) : current === password;
    if (!matches) return bad("current", "This is not your current password");
    if (current === next) return bad("next", "Pick a password you are not using now");

    // Changing the password signs every other device out.
    await prisma.$transaction([
      prisma.admin.update({ where: { id: admin.id }, data: { password: await bcrypt.hash(String(next), 12) } }),
      prisma.admin_session.updateMany({
        where: { admin_id: admin.id, is_expired: false, id: { not: admin.sessionId } },
        data: { is_expired: true },
      }),
    ]);
    return NextResponse.json({ success: true });
  },
  { edits: true }
);
