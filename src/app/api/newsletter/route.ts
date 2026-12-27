import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { newsletterSubscribeSchema } from "@/schemas/newsletter";
import { subscribeToNewsletter } from "@/services/newsletter.service";

const MAX_BODY_BYTES = 16_384;
const RATE_LIMIT_MAX = 6;
const RATE_LIMIT_WINDOW_MS = 60_000;

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request payload is too large." },
      { status: 413 }
    );
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(
    `newsletter:${ip}`,
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute and try again." },
      {
        status: 429,
        headers: { "Retry-After": String(limit.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Request payload is too large." },
        { status: 413 }
      );
    }
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = newsletterSubscribeSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input.";
    return NextResponse.json(
      {
        error: firstIssue,
        details: z.flattenError(parsed.error),
      },
      { status: 400 }
    );
  }

  // Silently accept honeypot-triggered bot submissions without saving to DB.
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      {
        ok: true,
        mode: "database",
        message:
          "Thank you for joining Judesblawg. Your first Legal Dispatch will arrive according to your selected cadence.",
      },
      { status: 201 }
    );
  }

  try {
    const result = await subscribeToNewsletter(parsed.data);
    revalidatePath("/admin");
    return NextResponse.json(result, {
      status: 201,
      headers: { "X-Content-Type-Options": "nosniff" },
    });
  } catch (err) {
    console.error("POST /api/newsletter error:", err);
    return NextResponse.json(
      { error: "Could not complete subscription. Please try again later." },
      { status: 500 }
    );
  }
}
