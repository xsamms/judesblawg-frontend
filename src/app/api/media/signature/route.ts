import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/session";
import { createSignedUploadParams } from "@/lib/cloudinary/server";
import { cloudinarySignatureRequestSchema } from "@/schemas/media";

/**
 * Generates signed upload parameters so authorized editorial clients can upload
 * images or videos directly to Cloudinary without exposing API secrets.
 */
export async function POST(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    // Allow empty JSON body to use defaults.
  }

  const parsed = cloudinarySignatureRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid upload signature request.",
        details: z.flattenError(parsed.error),
      },
      { status: 400 }
    );
  }

  const signed = createSignedUploadParams(parsed.data);
  if (!signed) {
    return NextResponse.json(
      {
        error:
          "Cloudinary is not configured. Set NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      },
      { status: 503 }
    );
  }

  return NextResponse.json(signed, { status: 200 });
}
