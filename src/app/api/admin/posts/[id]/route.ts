import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { sanitizeRichText, stripHtmlToText } from "@/lib/sanitize";
import { buildExcerptFromContent, slugify } from "@/lib/slug";
import { resolveStaffPermissions } from "@/schemas/permissions";
import { createPostSchema } from "@/schemas/post";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const uuidSchema = z.uuid();

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid post ID." }, { status: 400 });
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
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Please review the form.",
        details: z.flattenError(parsed.error),
      },
      { status: 400 }
    );
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const data = parsed.data;
  const sanitizedContent = sanitizeRichText(data.content);
  const plainText = stripHtmlToText(sanitizedContent);
  const hasEmbeddedImage = /<img\b/i.test(sanitizedContent);

  if (plainText.length < 20 && !hasEmbeddedImage) {
    return NextResponse.json(
      { error: "Please write at least 20 characters of brief content." },
      { status: 400 }
    );
  }

  try {
    const [existing, category, dbUser] = await Promise.all([
      prisma.post.findUnique({
        where: { id },
        include: { category: { select: { slug: true } } },
      }),
      prisma.category.findFirst({
        where: {
          OR: [{ id: data.categoryId }, { slug: data.categoryId }],
        },
        select: { id: true, slug: true },
      }),
      prisma.adminUser.findUnique({
        where: { id: admin.id },
        select: { role: true, permissions: true },
      }),
    ]);

    if (!existing) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    if (!category) {
      return NextResponse.json(
        { error: "Selected primary category was not found." },
        { status: 400 }
      );
    }

    const permissions = dbUser
      ? resolveStaffPermissions(dbUser.role, dbUser.permissions)
      : resolveStaffPermissions(admin.role, null);

    if (
      !permissions.editAnyDraft &&
      existing.authorName !== admin.fullName
    ) {
      return NextResponse.json(
        { error: "You do not have permission to edit this publication." },
        { status: 403 }
      );
    }

    const nextSlug = data.slug ? slugify(data.slug) : existing.slug;
    if (nextSlug !== existing.slug) {
      const conflict = await prisma.post.findUnique({
        where: { slug: nextSlug },
        select: { id: true },
      });
      if (conflict && conflict.id !== existing.id) {
        return NextResponse.json(
          {
            error: `The slug "/articles/${nextSlug}" is already in use. Please choose another.`,
          },
          { status: 409 }
        );
      }
    }

    const effectiveStatus =
      data.status === "published" && !permissions.publishArticles
        ? "pending_review"
        : data.status;

    const excerpt =
      data.excerpt && data.excerpt.length > 0
        ? data.excerpt
        : buildExcerptFromContent(plainText || data.title);

    const updated = await prisma.post.update({
      where: { id },
      data: {
        slug: nextSlug,
        title: data.title,
        excerpt,
        content: sanitizedContent,
        authorName: data.authorName || existing.authorName,
        categoryId: category.id,
        tags: data.tags,
        coverImageUrl: data.coverImageUrl ?? null,
        coverImageAlt: data.coverImageAlt || data.title,
        cloudinaryPublicId: data.cloudinaryPublicId ?? null,
        mediaType: data.mediaType,
        isFeatured: data.isFeatured,
        wasFeatured: existing.wasFeatured || data.isFeatured,
        featuredAt: data.isFeatured
          ? existing.isFeatured
            ? existing.featuredAt
            : new Date()
          : existing.featuredAt,
        status: effectiveStatus,
        publishedAt: data.publishedAt
          ? new Date(data.publishedAt)
          : effectiveStatus === "published" && existing.status !== "published"
            ? new Date()
            : existing.publishedAt,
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
    revalidatePath("/categories");
    revalidatePath("/featured");
    revalidatePath("/recent");
    revalidatePath(`/category/${existing.category.slug}`);
    revalidatePath(`/category/${category.slug}`);
    revalidatePath(`/articles/${existing.slug}`);
    revalidatePath(`/articles/${updated.slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/approvals");

    return NextResponse.json({ ok: true, post: updated }, { status: 200 });
  } catch (err) {
    console.error("PATCH /api/admin/posts/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update publication." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json({ error: "Invalid post ID." }, { status: 400 });
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  try {
    const [existing, dbUser] = await Promise.all([
      prisma.post.findUnique({
        where: { id },
        include: { category: { select: { slug: true } } },
      }),
      prisma.adminUser.findUnique({
        where: { id: admin.id },
        select: { role: true, permissions: true },
      }),
    ]);

    if (!existing) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    const permissions = dbUser
      ? resolveStaffPermissions(dbUser.role, dbUser.permissions)
      : resolveStaffPermissions(admin.role, null);

    if (!permissions.deleteContent) {
      return NextResponse.json(
        { error: "You do not have permission to delete publications." },
        { status: 403 }
      );
    }

    await prisma.post.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/archives");
    revalidatePath("/categories");
    revalidatePath("/featured");
    revalidatePath("/recent");
    revalidatePath(`/category/${existing.category.slug}`);
    revalidatePath(`/articles/${existing.slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/approvals");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("DELETE /api/admin/posts/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete publication." },
      { status: 500 }
    );
  }
}
