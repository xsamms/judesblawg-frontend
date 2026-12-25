import { NextResponse } from "next/server";
import { getPostBySlug } from "@/services/posts.service";

interface RouteContext {
  params: Promise<{ slug: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const { slug } = await context.params;
  if (!slug || slug.length > 200) {
    return NextResponse.json({ error: "Invalid article slug." }, { status: 400 });
  }

  try {
    const post = await getPostBySlug(slug);
    if (!post) {
      return NextResponse.json({ error: "Article not found." }, { status: 404 });
    }
    return NextResponse.json({ post }, { status: 200 });
  } catch (err) {
    console.error("GET /api/posts/[slug] error:", err);
    return NextResponse.json(
      { error: "Failed to load article." },
      { status: 500 }
    );
  }
}
