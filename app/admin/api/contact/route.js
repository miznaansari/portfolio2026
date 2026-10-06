import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";

async function getLoggedAdmin(request) {
  const token = request.cookies.get("adminToken")?.value;
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload?.id) return null;

  try {
    const session = await prisma.admin_session.findFirst({
      where: {
        admin_id: payload.id,
        token,
        is_expired: false,
        token_expiry: { gt: new Date() },
      },
      include: {
        admin: true,
      },
    });

    if (!session?.admin?.is_active) return null;
    return session.admin;
  } catch {
    return null;
  }
}

// GET all contact messages for admin
export async function GET(request) {
  try {
    const adminUser = await getLoggedAdmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const messages = await prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({
      messages,
      role: adminUser.role,
      canDelete: adminUser.role === "admin",
    });
  } catch (error) {
    console.error("GET CONTACT ERROR:", error);
    return NextResponse.json({ error: "Failed to fetch contact messages" }, { status: 500 });
  }
}

// DELETE a contact message by id
export async function DELETE(request) {
  try {
    const adminUser = await getLoggedAdmin(request);
    if (!adminUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Message ID is required" }, { status: 400 });
    }

    await prisma.contactMessage.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: "Message deleted" });
  } catch (error) {
    console.error("DELETE CONTACT ERROR:", error);
    return NextResponse.json({ error: "Failed to delete message" }, { status: 500 });
  }
}

// POST: Public endpoint to create new contact message
export async function POST(req) {
  try {
    const body = await req.json();

    const {
      name = "",
      email = "",
      subject = "",
      message = "",
      phone = "",
      countryCode = "+91",
    } = body;

    const trimmedName = String(name).trim();
    const trimmedEmail = String(email).trim();
    const trimmedSubject = String(subject).trim();
    const trimmedMessage = String(message).trim();
    const digitsOnlyPhone = String(phone).replace(/\D/g, "");
    const normalizedCountryCode = String(countryCode).trim();

    if (!trimmedName || trimmedName.length < 2) {
      return NextResponse.json(
        { error: "Name must be at least 2 characters" },
        { status: 400 }
      );
    }

    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      return NextResponse.json(
        { error: "Please provide a valid email address" },
        { status: 400 }
      );
    }

    if (!/^\+\d{1,4}$/.test(normalizedCountryCode)) {
      return NextResponse.json(
        { error: "Please provide a valid country code" },
        { status: 400 }
      );
    }

    if (!/^\d{10}$/.test(digitsOnlyPhone)) {
      return NextResponse.json(
        { error: "Phone number must be exactly 10 digits" },
        { status: 400 }
      );
    }

    if (trimmedSubject.length > 120) {
      return NextResponse.json(
        { error: "Subject should be 120 characters or less" },
        { status: 400 }
      );
    }

    if (!trimmedMessage || trimmedMessage.length < 10) {
      return NextResponse.json(
        { error: "Message must be at least 10 characters" },
        { status: 400 }
      );
    }

    const fullPhone = `${normalizedCountryCode} ${digitsOnlyPhone}`;

    // Save to DB
    await prisma.contactMessage.create({
      data: {
        name: trimmedName,
        email: trimmedEmail,
        phone: fullPhone,
        subject: trimmedSubject || "",
        message: trimmedMessage,
      },
    });

    // Discord Webhook (optional)
    if (process.env.DISCORD_WEBHOOK_URL) {
      try {
        await fetch(process.env.DISCORD_WEBHOOK_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            embeds: [
              {
                title: "New Contact Message",
                color: 0x3b82f6,
                fields: [
                  { name: "Name", value: trimmedName, inline: true },
                  { name: "Email", value: trimmedEmail, inline: true },
                  { name: "Phone", value: fullPhone, inline: true },
                  { name: "Subject", value: trimmedSubject || "N/A" },
                  { name: "Message", value: trimmedMessage },
                ],
                timestamp: new Date().toISOString(),
              },
            ],
          }),
        });
      } catch (webhookError) {
        console.error("DISCORD WEBHOOK ERROR:", webhookError);
      }
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("CONTACT API ERROR:", err);

    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}