import "server-only";
import {
  SEED_DASHBOARD_DATA,
  SEED_PENDING_APPROVALS,
  type DashboardOverviewData,
  type DashboardPostStatus,
} from "@/data/seed-admin";
import { formatShortDate } from "@/lib/format";
import { getPrismaClient } from "@/lib/prisma";
import type { PendingApprovalsResponse } from "@/schemas/approvals";

const URGENT_THRESHOLD_MS = 48 * 60 * 60 * 1000;
export const APPROVALS_PAGE_SIZE = 5;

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

export async function getPendingApprovalsData(
  page = 1,
  pageSize = APPROVALS_PAGE_SIZE
): Promise<PendingApprovalsResponse> {
  const safePage = Math.max(1, page);
  const safeSize = Math.min(20, Math.max(1, pageSize));
  const prisma = getPrismaClient();

  if (!prisma) {
    return SEED_PENDING_APPROVALS;
  }

  try {
    const allPending = await prisma.post.findMany({
      where: { status: "pending_review" },
      include: { category: true },
      orderBy: [{ isFeatured: "desc" }, { updatedAt: "desc" }],
    });

    const nowMs = Date.now();
    const totalPending = allPending.length;
    const totalPages = Math.max(1, Math.ceil(totalPending / safeSize));
    const currentPage = Math.min(safePage, totalPages);
    const start = (currentPage - 1) * safeSize;

    const countsByCategory = new Map<string, number>();
    let urgentCount = 0;

    for (const post of allPending) {
      countsByCategory.set(
        post.category.name,
        (countsByCategory.get(post.category.name) ?? 0) + 1
      );
      const isUrgent =
        post.isFeatured ||
        nowMs - post.updatedAt.getTime() <= URGENT_THRESHOLD_MS;
      if (isUrgent) urgentCount += 1;
    }

    const categoryMetrics = Array.from(countsByCategory.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 2);

    // Ensure the 3-column bento row always has 2 category cards.
    if (categoryMetrics.length < 2) {
      const defaults = ["Constitutional", "Corporate"];
      for (const name of defaults) {
        if (
          categoryMetrics.length < 2 &&
          !categoryMetrics.some((item) => item.name === name)
        ) {
          categoryMetrics.push({ name, count: 0 });
        }
      }
    }

    const items = allPending.slice(start, start + safeSize).map((post) => ({
      id: post.id,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      content: post.content,
      categoryName: post.category.name,
      categorySlug: post.category.slug,
      authorName: post.authorName,
      date: formatShortDate(post.updatedAt.toISOString()),
      isUrgent:
        post.isFeatured ||
        nowMs - post.updatedAt.getTime() <= URGENT_THRESHOLD_MS,
    }));

    return {
      items,
      totalPending,
      urgentCount,
      categoryMetrics,
      page: currentPage,
      totalPages,
      source: "database",
    };
  } catch (err) {
    console.error("Prisma getPendingApprovalsData fallback:", err);
    return SEED_PENDING_APPROVALS;
  }
}
