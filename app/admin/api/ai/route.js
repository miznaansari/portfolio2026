import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyToken } from "@/lib/jwt";

const N8N_AI_WEBHOOK_URL =
	process.env.N8N_AI_WEBHOOK_URL ||
	"http://ai.theclevar.com/webhook/fetch";

async function getLoggedAdmin(request) {
	const token = request.cookies.get("adminToken")?.value;
	if (!token) return null;

	const payload = verifyToken(token);
	if (!payload?.id) return null;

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
}

export async function POST(request) {
	try {
		const adminUser = await getLoggedAdmin(request);
		if (!adminUser) {
			return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
		}

		const incoming = await request.formData();
		const rule = String(incoming.get("rule") || "").trim();
		const link = String(incoming.get("link") || "").trim();
		const purpose = String(incoming.get("purpose") || "").trim();
		const imageFile = incoming.get("data");

		if (!link || !purpose) {
			return NextResponse.json(
				{ error: "link and purpose are required." },
				{ status: 400 }
			);
		}

		const body = new FormData();
		body.append("rule", rule);
		body.append("link", link);
		body.append("purpose", purpose);

		if (imageFile instanceof File) {
			body.append("data", imageFile, imageFile.name);
		}

		const upstreamResponse = await fetch(N8N_AI_WEBHOOK_URL, {
			method: "POST",
			body,
			cache: "no-store",
		});

		const contentType = upstreamResponse.headers.get("content-type") || "";
		if (contentType.includes("application/json")) {
			const json = await upstreamResponse.json();
			return NextResponse.json(json, { status: upstreamResponse.status });
		}

		const text = await upstreamResponse.text();
		try {
			const parsed = JSON.parse(text);
			return NextResponse.json(parsed, { status: upstreamResponse.status });
		} catch {
			return NextResponse.json(
				{ raw: text },
				{ status: upstreamResponse.status }
			);
		}
	} catch (error) {
		return NextResponse.json(
			{ error: "Failed to fetch AI response." },
			{ status: 500 }
		);
	}
}