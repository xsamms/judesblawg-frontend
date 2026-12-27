import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { contactMessageSchema } from "@/schemas/contact";
import { saveContactMessage } from "@/services/contact.service";

const MAX_BODY_BYTES = 16_384;
const RATE_LIMIT_MAX = 5;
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
    `contact:${ip}`,
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait a minute and try again." },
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

  const parsed = contactMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Please check your details.",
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
          "Thank you for contacting Judesblawg. Our editorial desk will review your message shortly.",
      },
      { status: 201 }
    );
  }

  try {
    const result = await saveContactMessage(parsed.data);
    return NextResponse.json(result, {
      status: 201,
      headers: { "X-Content-Type-Options": "nosniff" },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "INVALID_MESSAGE_LENGTH") {
      return NextResponse.json(
        { error: "Please write at least 10 plain-text characters." },
        { status: 400 }
      );
    }
    console.error("POST /api/contact error:", err);
    return NextResponse.json(
      { error: "Could not send your message. Please try again later." },
      { status: 500 }
    );
  }
}
