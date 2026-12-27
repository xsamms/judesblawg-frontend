import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { updateCategorySchema } from "@/schemas/category";
import { canAdminManageCategories } from "@/services/categories.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const allowed = await canAdminManageCategories(admin);
  if (!allowed) {
    return NextResponse.json(
      { error: "You do not have permission to manage categories." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = updateCategorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid category data.",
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

  const nextSlug = slugify(parsed.data.name);
  if (!nextSlug) {
    return NextResponse.json(
      { error: "Classification label must contain letters or numbers." },
      { status: 400 }
    );
  }

  try {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: parsed.data.name,
        slug: nextSlug,
        description:
          parsed.data.description !== undefined
            ? parsed.data.description
            : existing.description,
      },
      include: {
        _count: { select: { posts: true } },
      },
    });

    revalidatePath("/");
    revalidatePath("/archives");
    revalidatePath("/categories");
    revalidatePath(`/category/${existing.slug}`);
    revalidatePath(`/category/${updated.slug}`);
    revalidatePath("/admin/categories");
    revalidatePath("/admin/posts/new");

    return NextResponse.json(
      {
        ok: true,
        category: {
          id: updated.id,
          name: updated.name,
          slug: updated.slug,
          description: updated.description,
          sortOrder: updated.sortOrder,
          postCount: updated._count.posts,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: unknown }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Another classification already uses that name." },
        { status: 409 }
      );
    }
    console.error("PATCH /api/admin/categories/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update category." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const allowed = await canAdminManageCategories(admin);
  if (!allowed) {
    return NextResponse.json(
      { error: "You do not have permission to manage categories." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  try {
    const existing = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { posts: true } } },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Category not found." },
        { status: 404 }
      );
    }

    if (existing._count.posts > 0) {
      return NextResponse.json(
        {
          error: `Cannot delete "${existing.name}" because ${existing._count.posts} ${existing._count.posts === 1 ? "post is" : "posts are"} assigned to it.`,
        },
        { status: 409 }
      );
    }

    await prisma.category.delete({ where: { id } });

    revalidatePath("/");
    revalidatePath("/archives");
    revalidatePath("/categories");
    revalidatePath(`/category/${existing.slug}`);
    revalidatePath("/admin/categories");
    revalidatePath("/admin/posts/new");

    return NextResponse.json({ ok: true }, { status: 200 });
  } catch (err) {
    console.error("DELETE /api/admin/categories/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete category." },
      { status: 500 }
    );
  }
}
