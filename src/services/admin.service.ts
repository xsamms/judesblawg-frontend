import "server-only";
import { SEED_PENDING_APPROVALS } from "@/data/seed-admin";
import { formatRelativeTime, formatShortDate } from "@/lib/format";
import { getPrismaClient } from "@/lib/prisma";
import type { PendingApprovalsResponse } from "@/schemas/approvals";
import type {
  DashboardOverviewData,
  DashboardPublication,
  DashboardStatusFilter,
  EditorialActivityItem,
} from "@/schemas/dashboard";

const URGENT_THRESHOLD_MS = 48 * 60 * 60 * 1000;
export const APPROVALS_PAGE_SIZE = 5;
export const ADMIN_POSTS_PAGE_SIZE = 20;

export interface AdminPostsListResult {
  posts: DashboardPublication[];
  total: number;
  hasMore: boolean;
  databaseConfigured: boolean;
}

export async function getAdminPostsList(options: {
  status?: DashboardStatusFilter;
  q?: string;
  limit?: number;
  offset?: number;
}): Promise<AdminPostsListResult> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return { posts: [], total: 0, hasMore: false, databaseConfigured: false };
  }

  const status = options.status ?? "all";
  const q = options.q?.trim();
  const limit = Math.min(50, Math.max(1, options.limit ?? ADMIN_POSTS_PAGE_SIZE));
  const offset = Math.max(0, options.offset ?? 0);

  const where: Record<string, unknown> = {};
  if (status !== "all") {
    where.status = status;
  }
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { authorName: { contains: q, mode: "insensitive" } },
      { slug: { contains: q, mode: "insensitive" } },
      { category: { name: { contains: q, mode: "insensitive" } } },
    ];
  }

  const [rows, total] = await Promise.all([
    prisma.post.findMany({
      where,
      include: { category: { select: { name: true } } },
      orderBy: [{ updatedAt: "desc" }, { publishedAt: "desc" }],
      skip: offset,
      take: limit,
    }),
    prisma.post.count({ where }),
  ]);

  return {
    posts: rows.map((post) => ({
      id: post.id,
      slug: post.slug,
      title: post.title,
      category: post.category.name,
      author: post.authorName,
      status: post.status,
      date: formatShortDate(post.publishedAt.toISOString()),
    })),
    total,
    hasMore: offset + rows.length < total,
    databaseConfigured: true,
  };
}

export async function getPendingApprovalsCount(): Promise<number> {
  const prisma = getPrismaClient();
  if (!prisma) return 0;

  try {
    return await prisma.post.count({ where: { status: "pending_review" } });
  } catch (err) {
    console.error("getPendingApprovalsCount error:", err);
    return 0;
  }
}

function getStartOfCurrentMonth(): Date {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export async function getDashboardOverviewData(
  statusFilter: DashboardStatusFilter = "all"
): Promise<DashboardOverviewData> {
  const prisma = getPrismaClient();

  if (!prisma) {
    return {
      kpis: {
        publishedBriefs: 0,
        publishedThisMonth: 0,
        pendingApprovals: 0,
        activeStaff: 0,
        practiceAreasCount: 0,
        newsletterSubscribers: 0,
        subscribersThisMonth: 0,
        commentsCount: 0,
      },
      publications: [],
      activity: [],
      statusFilter,
      databaseConfigured: false,
    };
  }

  const startOfMonth = getStartOfCurrentMonth();
  const publicationsWhere =
    statusFilter === "all" ? undefined : { status: statusFilter };

  const [
    publishedBriefs,
    publishedThisMonth,
    pendingApprovals,
    activeStaff,
    practiceAreasCount,
    newsletterSubscribers,
    subscribersThisMonth,
    commentsCount,
    recentPosts,
    activityPosts,
    recentComments,
    recentSubscribers,
  ] = await Promise.all([
    prisma.post.count({ where: { status: "published" } }),
    prisma.post.count({
      where: { status: "published", publishedAt: { gte: startOfMonth } },
    }),
    prisma.post.count({ where: { status: "pending_review" } }),
    prisma.adminUser.count({ where: { isActive: true } }),
    prisma.category.count(),
    prisma.newsletterSubscriber.count({ where: { status: "active" } }),
    prisma.newsletterSubscriber.count({
      where: { status: "active", subscribedAt: { gte: startOfMonth } },
    }),
    prisma.comment.count(),
    prisma.post.findMany({
      where: publicationsWhere,
      include: { category: { select: { name: true } } },
      orderBy: [{ updatedAt: "desc" }, { publishedAt: "desc" }],
      take: 15,
    }),
    prisma.post.findMany({
      include: { category: { select: { name: true } } },
      orderBy: { updatedAt: "desc" },
      take: 5,
    }),
    prisma.comment.findMany({
      include: { post: { select: { title: true } } },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    prisma.newsletterSubscriber.findMany({
      where: { status: "active" },
      orderBy: { subscribedAt: "desc" },
      take: 3,
    }),
  ]);

  const nowMs = Date.now();
  const combinedActivity: EditorialActivityItem[] = [
    ...activityPosts.map((post) => ({
      id: `post-${post.id}`,
      actor: post.authorName,
      action:
        post.status === "pending_review"
          ? `submitted "${post.title}" for review.`
          : post.status === "published"
            ? `published "${post.title}".`
            : post.status === "archived"
              ? `archived "${post.title}".`
              : `updated draft "${post.title}".`,
      occurredAt: post.updatedAt.toISOString(),
      timestamp: formatRelativeTime(
        post.updatedAt.toISOString(),
        nowMs
      ).toUpperCase(),
      highlight: post.status === "pending_review",
    })),
    ...recentComments.map((comment) => ({
      id: `comment-${comment.id}`,
      actor: comment.authorName,
      action: `commented on "${comment.post.title}".`,
      occurredAt: comment.createdAt.toISOString(),
      timestamp: formatRelativeTime(
        comment.createdAt.toISOString(),
        nowMs
      ).toUpperCase(),
      highlight: false,
    })),
    ...recentSubscribers.map((sub) => ({
      id: `sub-${sub.id}`,
      actor: sub.fullName || sub.email,
      action: "subscribed to newsletter briefings.",
      occurredAt: sub.subscribedAt.toISOString(),
      timestamp: formatRelativeTime(
        sub.subscribedAt.toISOString(),
        nowMs
      ).toUpperCase(),
      highlight: false,
    })),
  ]
    .sort(
      (a, b) =>
        new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
    )
    .slice(0, 5);

  return {
    kpis: {
      publishedBriefs,
      publishedThisMonth,
      pendingApprovals,
      activeStaff,
      practiceAreasCount,
      newsletterSubscribers,
      subscribersThisMonth,
      commentsCount,
    },
    publications: recentPosts.map((post) => ({
      id: post.id,
      slug: post.slug,
      title: post.title,
      category: post.category.name,
      author: post.authorName,
      status: post.status,
      date: formatShortDate(post.publishedAt.toISOString()),
    })),
    activity: combinedActivity,
    statusFilter,
    databaseConfigured: true,
  };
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
}
