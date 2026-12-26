import "server-only";
import { SEED_CATEGORIES, SEED_POSTS } from "@/data/seed-posts";
import { getPrismaClient } from "@/lib/prisma";
import type { AdminCategoriesResponse } from "@/schemas/category";

function getSeedAdminCategories(): AdminCategoriesResponse {
  return {
    source: "seed",
    categories: SEED_CATEGORIES.map((category, index) => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description ?? null,
      sortOrder: index + 1,
      postCount: SEED_POSTS.filter(
        (post) => post.category.slug === category.slug
      ).length,
    })),
  };
}

export async function getAdminCategories(): Promise<AdminCategoriesResponse> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return getSeedAdminCategories();
  }

  try {
    const rows = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: { posts: true },
        },
      },
    });

    return {
      source: "database",
      categories: rows.map((row) => ({
        id: row.id,
        name: row.name,
        slug: row.slug,
        description: row.description,
        sortOrder: row.sortOrder,
        postCount: row._count.posts,
      })),
    };
  } catch (err) {
    console.error("Prisma getAdminCategories fallback:", err);
    return getSeedAdminCategories();
  }
}

export async function canAdminManageCategories(admin: {
  id: string;
  role: "SUPER_ADMIN" | "EDITOR" | "CONTRIBUTOR";
}): Promise<boolean> {
  if (admin.role === "SUPER_ADMIN") return true;

  const prisma = getPrismaClient();
  if (!prisma) return false;

  const row = await prisma.adminUser.findUnique({
    where: { id: admin.id },
    select: { permissions: true },
  });

  if (
    row?.permissions &&
    typeof row.permissions === "object" &&
    !Array.isArray(row.permissions) &&
    "manageCategories" in row.permissions
  ) {
    return Boolean(
      (row.permissions as { manageCategories?: unknown }).manageCategories
    );
  }

  return false;
}
