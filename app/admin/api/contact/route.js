import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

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

    // ✅ Save to DB
    await prisma.contactMessage.create({
      data: {
        name: trimmedName,
        email: trimmedEmail,
        phone: fullPhone,
        subject: trimmedSubject || "",
        message: trimmedMessage,
      },
    });

    // ✅ Discord Webhook (optional)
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
                color: 0xff4d6d,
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