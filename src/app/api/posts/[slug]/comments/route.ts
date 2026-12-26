import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createCommentSchema } from "@/schemas/comment";
import {
  createCommentForPost,
  getCommentsByPostSlug,
} from "@/services/comments.service";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  if (!slug || slug.length > 200) {
    return NextResponse.json(
      { error: "Invalid article slug." },
      { status: 400 }
    );
  }

  try {
    const result = await getCommentsByPostSlug(slug);
    return NextResponse.json(result, { status: 200 });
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
  if (!slug || slug.length > 200) {
    return NextResponse.json(
      { error: "Invalid article slug." },
      { status: 400 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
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

  try {
    const result = await createCommentForPost(slug, parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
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
