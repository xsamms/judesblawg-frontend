import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { sanitizeRichText, stripHtmlToText } from "@/lib/sanitize";
import { buildExcerptFromContent, slugify } from "@/lib/slug";
import { resolveStaffPermissions } from "@/schemas/permissions";
import { createPostSchema } from "@/schemas/post";
import { dashboardStatusFilterSchema } from "@/schemas/dashboard";
import {
  ADMIN_POSTS_PAGE_SIZE,
  getAdminPostsList,
} from "@/services/admin.service";

export async function GET(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rawStatus = request.nextUrl.searchParams.get("status") ?? "all";
  const parsedStatus = dashboardStatusFilterSchema.safeParse(rawStatus);
  const status = parsedStatus.success ? parsedStatus.data : "all";
  const q = request.nextUrl.searchParams.get("q") ?? undefined;
  const rawLimit = Number.parseInt(
    request.nextUrl.searchParams.get("limit") ?? String(ADMIN_POSTS_PAGE_SIZE),
    10
  );
  const rawOffset = Number.parseInt(
    request.nextUrl.searchParams.get("offset") ?? "0",
    10
  );

  try {
    const data = await getAdminPostsList({
      status,
      q,
      limit: Number.isFinite(rawLimit) ? rawLimit : ADMIN_POSTS_PAGE_SIZE,
      offset: Number.isFinite(rawOffset) ? rawOffset : 0,
    });
    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("GET /api/admin/posts error:", err);
    return NextResponse.json(
      { error: "Failed to load publications." },
      { status: 500 }
    );
  }
}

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
  const hasEmbeddedImage = /<img\b/i.test(sanitizedContent);

  if (plainText.length < 20 && !hasEmbeddedImage) {
    return NextResponse.json(
      { error: "Please write at least 20 characters of brief content." },
      { status: 400 }
    );
  }

  try {
    const [category, dbUser] = await Promise.all([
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

    if (!category) {
      return NextResponse.json(
        { error: "Selected primary category was not found." },
        { status: 400 }
      );
    }

    const customSlug = data.slug ? slugify(data.slug) : "";
    let slug = customSlug || slugify(data.title) || `brief-${Date.now()}`;

    if (customSlug) {
      const conflict = await prisma.post.findUnique({
        where: { slug },
        select: { id: true },
      });
      if (conflict) {
        return NextResponse.json(
          {
            error: `The slug "/articles/${slug}" is already in use. Please edit the SEO URL slug.`,
          },
          { status: 409 }
        );
      }
    } else {
      const baseSlug = slug;
      let suffix = 2;
      while (
        await prisma.post.findUnique({ where: { slug }, select: { id: true } })
      ) {
        slug = `${baseSlug}-${suffix}`;
        suffix += 1;
      }
    }

    // Honor per-staff publishArticles permission when stored in DB.
    const permissions = dbUser
      ? resolveStaffPermissions(dbUser.role, dbUser.permissions)
      : resolveStaffPermissions(admin.role, null);

    const effectiveStatus =
      data.status === "published" && !permissions.publishArticles
        ? "pending_review"
        : data.status;

    const excerpt =
      data.excerpt && data.excerpt.length > 0
        ? data.excerpt
        : buildExcerptFromContent(plainText || data.title);

    const created = await prisma.post.create({
      data: {
        slug,
        title: data.title,
        excerpt,
        content: sanitizedContent,
        authorName: data.authorName || admin.fullName,
        categoryId: category.id,
        tags: data.tags,
        coverImageUrl: data.coverImageUrl || null,
        coverImageAlt: data.coverImageAlt || data.title,
        cloudinaryPublicId: data.cloudinaryPublicId || null,
        mediaType: data.mediaType,
        isFeatured: data.isFeatured,
        wasFeatured: data.isFeatured,
        featuredAt: data.isFeatured ? new Date() : null,
        status: effectiveStatus,
        publishedAt: data.publishedAt ? new Date(data.publishedAt) : new Date(),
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
    revalidatePath(`/category/${category.slug}`);
    revalidatePath(`/articles/${created.slug}`);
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
