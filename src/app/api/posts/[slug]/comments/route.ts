import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { commentSlugSchema, createCommentSchema } from "@/schemas/comment";
import {
  createCommentForPost,
  getCommentsByPostSlug,
} from "@/services/comments.service";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

const MAX_BODY_BYTES = 16_384; // 16 KB cap
const RATE_LIMIT_MAX = 5;
const RATE_LIMIT_WINDOW_MS = 60_000; // 5 comments / min / IP

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  const parsedSlug = commentSlugSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return NextResponse.json(
      { error: "Invalid article slug." },
      { status: 400 }
    );
  }

  try {
    const result = await getCommentsByPostSlug(parsedSlug.data);
    return NextResponse.json(result, {
      status: 200,
      headers: { "X-Content-Type-Options": "nosniff" },
    });
  } catch (err) {
    console.error("GET /api/posts/[slug]/comments error:", err);
    return NextResponse.json(
      { error: "Failed to load comments." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { slug } = await context.params;
  const parsedSlug = commentSlugSchema.safeParse(slug);
  if (!parsedSlug.success) {
    return NextResponse.json(
      { error: "Invalid article slug." },
      { status: 400 }
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return NextResponse.json(
      { error: "Request payload is too large." },
      { status: 413 }
    );
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(
    `comment:${ip}:${parsedSlug.data}`,
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS
  );
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a moment and try again." },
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

  const parsed = createCommentSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid comment.";
    return NextResponse.json(
      {
        error: firstIssue,
        details: z.flattenError(parsed.error),
      },
      { status: 400 }
    );
  }

  // Silently discard spam submissions that populate the hidden honeypot field.
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json(
      {
        mode: "database",
        comment: {
          id: randomUUID(),
          postSlug: parsedSlug.data,
          parentId: null,
          authorName: "Reader",
          content: "Thank you for your contribution.",
          createdAt: new Date().toISOString(),
        },
      },
      { status: 201 }
    );
  }

  try {
    const result = await createCommentForPost(parsedSlug.data, parsed.data);
    revalidatePath(`/articles/${parsedSlug.data}`);
    revalidatePath("/admin");
    return NextResponse.json(result, {
      status: 201,
      headers: { "X-Content-Type-Options": "nosniff" },
    });
  } catch (err) {
    if (err instanceof Error && err.message === "INVALID_CONTENT_LENGTH") {
      return NextResponse.json(
        { error: "Please write at least 5 plain-text characters." },
        { status: 400 }
      );
    }
    if (err instanceof Error && err.message === "POST_NOT_FOUND") {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }
    if (err instanceof Error && err.message === "PARENT_COMMENT_NOT_FOUND") {
      return NextResponse.json(
        { error: "Parent comment not found." },
        { status: 404 }
      );
    }
    console.error("POST /api/posts/[slug]/comments error:", err);
    return NextResponse.json(
      { error: "Failed to submit response. Please try again." },
      { status: 500 }
    );
  }
}
