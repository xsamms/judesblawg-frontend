import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { slugify } from "@/lib/slug";
import { createCategorySchema } from "@/schemas/category";
import {
  canAdminManageCategories,
  getAdminCategories,
} from "@/services/categories.service";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const data = await getAdminCategories();
  return NextResponse.json(data, { status: 200 });
}

export async function POST(request: NextRequest) {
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = createCategorySchema.safeParse(body);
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

  const slug = slugify(parsed.data.name);
  if (!slug) {
    return NextResponse.json(
      { error: "Classification label must contain letters or numbers." },
      { status: 400 }
    );
  }

  try {
    const maxSort = await prisma.category.aggregate({
      _max: { sortOrder: true },
    });

    const created = await prisma.category.create({
      data: {
        name: parsed.data.name,
        slug,
        description: parsed.data.description || null,
        sortOrder: (maxSort._max.sortOrder ?? 0) + 1,
      },
    });

    revalidatePath("/");
    revalidatePath("/archives");
    revalidatePath("/categories");
    revalidatePath("/admin/categories");
    revalidatePath("/admin/posts/new");

    return NextResponse.json(
      {
        ok: true,
        category: {
          id: created.id,
          name: created.name,
          slug: created.slug,
          description: created.description,
          sortOrder: created.sortOrder,
          postCount: 0,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: unknown }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A classification with that name already exists." },
        { status: 409 }
      );
    }
    console.error("POST /api/admin/categories error:", err);
    return NextResponse.json(
      { error: "Failed to create category." },
      { status: 500 }
    );
  }
}
