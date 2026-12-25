import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { postListQuerySchema } from "@/schemas/post";
import { getPosts } from "@/services/posts.service";

export async function GET(request: NextRequest) {
  const rawParams = Object.fromEntries(request.nextUrl.searchParams.entries());
  const parsed = postListQuerySchema.safeParse(rawParams);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Invalid query parameters.",
        details: z.flattenError(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const result = await getPosts(parsed.data);
    return NextResponse.json(result, {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    });
  } catch (err) {
    console.error("GET /api/posts error:", err);
    return NextResponse.json(
      { error: "Failed to load publications." },
      { status: 500 }
    );
  }
}
