import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { sanitizeRichText, stripHtmlToText } from "@/lib/sanitize";
import { buildExcerptFromContent, slugify } from "@/lib/slug";
import { createPostSchema } from "@/schemas/post";

export async function POST(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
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

  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue =
      parsed.error.issues[0]?.message ?? "Please review the form fields.";
    return NextResponse.json(
      { error: firstIssue, details: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      {
        error:
          "Database is not configured. Set DATABASE_URL in .env.local to save publications.",
      },
      { status: 503 }
    );
  }

  const data = parsed.data;
  const sanitizedContent = sanitizeRichText(data.content);
  const plainText = stripHtmlToText(sanitizedContent);

  if (plainText.length < 20) {
    return NextResponse.json(
      { error: "Please write at least 20 characters of brief content." },
      { status: 400 }
    );
  }

  try {
    const category = await prisma.category.findFirst({
      where: {
        OR: [{ id: data.categoryId }, { slug: data.categoryId }],
      },
      select: { id: true, slug: true },
    });

    if (!category) {
      return NextResponse.json(
        { error: "Selected primary category was not found." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(data.title) || `brief-${Date.now()}`;
    let slug = baseSlug;
    let suffix = 2;
    while (await prisma.post.findUnique({ where: { slug }, select: { id: true } })) {
      slug = `${baseSlug}-${suffix}`;
      suffix += 1;
    }

    // Contributors cannot publish directly; route them to the review queue.
    const effectiveStatus =
      data.status === "published" && admin.role === "CONTRIBUTOR"
        ? "pending_review"
        : data.status;

    const excerpt =
      data.excerpt && data.excerpt.length > 0
        ? data.excerpt
        : buildExcerptFromContent(plainText);

    const created = await prisma.post.create({
      data: {
        slug,
        title: data.title,
        excerpt,
        content: sanitizedContent,
        authorName: admin.fullName,
        categoryId: category.id,
        tags: data.tags,
        coverImageUrl: data.coverImageUrl || null,
        coverImageAlt: data.coverImageAlt || data.title,
        cloudinaryPublicId: data.cloudinaryPublicId || null,
        mediaType: data.mediaType,
        status: effectiveStatus,
        publishedAt: new Date(),
      },
      select: {
        id: true,
        slug: true,
        title: true,
        status: true,
      },
    });

    revalidatePath("/");
    revalidatePath("/archives");
    revalidatePath(`/category/${category.slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/approvals");

    return NextResponse.json({ ok: true, post: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/posts error:", err);
    return NextResponse.json(
      { error: "Failed to save publication. Please try again." },
      { status: 500 }
    );
  }
}
