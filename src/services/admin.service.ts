import "server-only";
import {
  SEED_DASHBOARD_DATA,
  type DashboardOverviewData,
  type DashboardPostStatus,
} from "@/data/seed-admin";
import { formatShortDate } from "@/lib/format";
import { getPrismaClient } from "@/lib/prisma";

function mapPostStatus(
  status: "draft" | "pending_review" | "published" | "archived"
): DashboardPostStatus {
  if (status === "published") return "Published";
  if (status === "pending_review") return "Pending Review";
  return "Draft";
}

export async function getDashboardOverviewData(): Promise<DashboardOverviewData> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return SEED_DASHBOARD_DATA;
  }

  try {
    const [
      publishedCount,
      pendingCount,
      categoriesCount,
      staffCount,
      recentPosts,
    ] = await Promise.all([
      prisma.post.count({ where: { status: "published" } }),
      prisma.post.count({ where: { status: "pending_review" } }),
      prisma.category.count(),
      prisma.adminUser.count({ where: { isActive: true } }),
      prisma.post.findMany({
        include: { category: true },
        orderBy: { updatedAt: "desc" },
        take: 10,
      }),
    ]);

    if (recentPosts.length === 0) {
      return SEED_DASHBOARD_DATA;
    }

    return {
      kpis: {
        publishedBriefs: publishedCount,
        publishedDelta: "Live from database",
        pendingApprovals: pendingCount,
        activeContributors: staffCount || 1,
        practiceAreasCount: categoriesCount,
        monthlyReadership: "24.8k",
        readershipDelta: "Connect analytics to track live",
      },
      publications: recentPosts.map((post) => ({
        id: post.id,
        slug: post.slug,
        title: post.title,
        category: post.category.name,
        author: post.authorName,
        status: mapPostStatus(post.status),
        date: formatShortDate(post.publishedAt.toISOString()),
      })),
      activity: recentPosts.slice(0, 3).map((post, idx) => ({
        id: `act-${post.id}`,
        actor: post.authorName,
        action:
          post.status === "pending_review"
            ? "submitted a brief for review."
            : post.status === "published"
              ? `published ${post.category.name} brief.`
              : `updated ${post.category.name} draft.`,
        timestamp: formatShortDate(post.updatedAt.toISOString()).toUpperCase(),
        highlight: idx === 0,
      })),
      source: "database",
    };
  } catch (err) {
    console.error("Prisma getDashboardOverviewData fallback:", err);
    return SEED_DASHBOARD_DATA;
  }
}
