import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { adminRoute } from "@/lib/admin-auth";

export const runtime = "nodejs";

const TYPES = { "image/webp": "webp", "image/jpeg": "jpg", "image/png": "png", "image/avif": "avif" };
const MAX_BYTES = 4 * 1024 * 1024;

const bad = (error) => NextResponse.json({ error }, { status: 400 });

export const POST = adminRoute(
  async (request) => {
    const file = (await request.formData()).get("file");
    if (!(file instanceof File)) return bad("Pick an image first.");
    if (!TYPES[file.type]) return bad("Use a JPG, PNG, WebP or AVIF image.");
    if (file.size > MAX_BYTES) return bad("This image is over 4 MB. Use a smaller one.");

    const s3 = new S3Client({
      region: "auto",
      endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
    });
    const key = `adminImage/${crypto.randomUUID()}.${TYPES[file.type]}`;
    try {
      await s3.send(
        new PutObjectCommand({
          Bucket: process.env.R2_BUCKET_NAME,
          Key: key,
          Body: Buffer.from(await file.arrayBuffer()),
          ContentType: file.type,
          CacheControl: "public, max-age=31536000, immutable",
        })
      );
    } catch (error) {
      console.error("[admin] image upload:", error.name, error.message);
      return NextResponse.json({ error: "The image storage refused the upload. Try again in a moment." }, { status: 502 });
    }
    return NextResponse.json({ url: `${process.env.R2_PUBLIC_URL}/${key}` });
  },
  { edits: true }
);
