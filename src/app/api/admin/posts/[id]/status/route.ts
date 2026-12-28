import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { updatePostStatusSchema } from "@/schemas/approvals";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (admin.role === "CONTRIBUTOR") {
    return NextResponse.json(
      { error: "Only Editors or Super Admins may approve or change status." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!id || id.length > 100) {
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

  const parsed = updatePostStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid status.",
        details: z.flattenError(parsed.error),
      },
      { status: 400 }
    );
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      {
        error:
          "Database is not configured. Set DATABASE_URL to update publication statuses.",
      },
      { status: 503 }
    );
  }

  try {
    const existing = await prisma.post.findUnique({
      where: { id },
      include: { category: { select: { slug: true } } },
    });

    if (!existing) {
      return NextResponse.json({ error: "Post not found." }, { status: 404 });
    }

    const hasCustomDate =
      existing.publishedAt.getTime() < existing.createdAt.getTime() - 5_000;

    const updated = await prisma.post.update({
      where: { id },
      data: {
        status: parsed.data.status,
        publishedAt:
          parsed.data.status === "published" && !hasCustomDate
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
    revalidatePath(`/articles/${existing.slug}`);
    revalidatePath("/admin");
    revalidatePath("/admin/approvals");

    return NextResponse.json({ ok: true, post: updated }, { status: 200 });
  } catch (err) {
    console.error("PATCH /api/admin/posts/[id]/status error:", err);
    return NextResponse.json(
      { error: "Failed to update publication status." },
      { status: 500 }
    );
  }
}
