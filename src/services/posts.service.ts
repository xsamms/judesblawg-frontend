import "server-only";
import { SEED_CATEGORIES, SEED_POSTS } from "@/data/seed-posts";
import type { Prisma } from "@/generated/prisma/client";
import { getPrismaClient } from "@/lib/prisma";
import type {
  Category,
  Post,
  PostListQuery,
  PostListResponse,
} from "@/schemas/post";

type PostWithCategory = Prisma.PostGetPayload<{
  include: { category: true };
}>;

function mapCategory(row: {
  id: string;
  name: string;
  slug: string;
  description: string | null;
}): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    description: row.description,
  };
}

function mapPost(row: PostWithCategory): Post {
  const category = mapCategory(row.category);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    authorName: row.authorName,
    category,
    coverImageUrl: row.coverImageUrl,
    coverImageAlt: row.coverImageAlt,
    cloudinaryPublicId: row.cloudinaryPublicId,
    mediaType: row.mediaType,
    isFeatured: row.isFeatured,
    featuredLabel: row.isFeatured
      ? `Featured Insight — ${category.name} Law`
      : null,
    isTopBrief: row.isTopBrief,
    topBriefRank: row.topBriefRank,
    publishedAt: row.publishedAt.toISOString(),
  };
}

function filterSeedPosts(query: Partial<PostListQuery>): PostListResponse {
  const normalizedQ = query.q?.toLowerCase();
  const normalizedCategory = query.category?.toLowerCase();

  let filtered = [...SEED_POSTS].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  if (normalizedCategory) {
    filtered = filtered.filter(
      (post) => post.category.slug.toLowerCase() === normalizedCategory
    );
  }

  if (normalizedQ) {
    filtered = filtered.filter(
      (post) =>
        post.title.toLowerCase().includes(normalizedQ) ||
        post.excerpt.toLowerCase().includes(normalizedQ) ||
        post.authorName.toLowerCase().includes(normalizedQ) ||
        post.category.name.toLowerCase().includes(normalizedQ)
    );
  }

  const offset = query.offset ?? 0;
  const limit = query.limit ?? 6;

  return {
    posts: filtered.slice(offset, offset + limit),
    total: filtered.length,
    source: "seed",
  };
}

export async function getCategories(): Promise<Category[]> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return SEED_CATEGORIES;
  }

  try {
    const rows = await prisma.category.findMany({
      orderBy: { sortOrder: "asc" },
    });
    if (rows.length === 0) return SEED_CATEGORIES;
    return rows.map(mapCategory);
  } catch (err) {
    console.error("Prisma getCategories fallback to seed:", err);
    return SEED_CATEGORIES;
  }
}

export interface CategoryWithCount extends Category {
  publishedCount: number;
}

export async function getCategoriesWithCounts(): Promise<CategoryWithCount[]> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return SEED_CATEGORIES.map((category) => ({
      ...category,
      publishedCount: SEED_POSTS.filter(
        (post) => post.category.slug === category.slug
      ).length,
    }));
  }

  try {
    const rows = await prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: {
        _count: {
          select: {
            posts: {
              where: { status: "published" },
            },
          },
        },
      },
    });

    return rows.map((row) => ({
      id: row.id,
      name: row.name,
      slug: row.slug,
      description: row.description,
      publishedCount: row._count.posts,
    }));
  } catch (err) {
    console.error("Prisma getCategoriesWithCounts fallback:", err);
    return SEED_CATEGORIES.map((category) => ({
      ...category,
      publishedCount: SEED_POSTS.filter(
        (post) => post.category.slug === category.slug
      ).length,
    }));
  }
}

export interface FeaturedHistoryData {
  currentFeatured: Post[];
  previouslyFeatured: Post[];
}

export async function getFeaturedHistoryPosts(): Promise<FeaturedHistoryData> {
  const prisma = getPrismaClient();
  if (!prisma) {
    const featured = SEED_POSTS.filter((post) => post.isFeatured);
    return { currentFeatured: featured, previouslyFeatured: [] };
  }

  try {
    const rows = await prisma.post.findMany({
      where: {
        status: "published",
        OR: [{ isFeatured: true }, { wasFeatured: true }],
      },
      include: { category: true },
      orderBy: [{ featuredAt: "desc" }, { publishedAt: "desc" }],
    });

    const currentFeatured: Post[] = [];
    const previouslyFeatured: Post[] = [];

    for (const row of rows) {
      const mapped = mapPost(row);
      if (row.isFeatured) {
        currentFeatured.push(mapped);
      } else {
        previouslyFeatured.push(mapped);
      }
    }

    return { currentFeatured, previouslyFeatured };
  } catch (err) {
    console.error("Prisma getFeaturedHistoryPosts fallback:", err);
    const featured = SEED_POSTS.filter((post) => post.isFeatured);
    return { currentFeatured: featured, previouslyFeatured: [] };
  }
}

export async function getRecentPublishedPosts(limit = 18): Promise<Post[]> {
  const { posts } = await getPosts({ limit, offset: 0 });
  return posts;
}

export async function getPosts(
  query: Partial<PostListQuery> = {}
): Promise<PostListResponse> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return filterSeedPosts(query);
  }

  const offset = query.offset ?? 0;
  const limit = query.limit ?? 6;

  const where: Prisma.PostWhereInput = {
    status: "published",
  };

  if (query.category) {
    where.category = { slug: query.category };
  }

  if (query.q) {
    where.OR = [
      { title: { contains: query.q, mode: "insensitive" } },
      { excerpt: { contains: query.q, mode: "insensitive" } },
      { authorName: { contains: query.q, mode: "insensitive" } },
      { category: { name: { contains: query.q, mode: "insensitive" } } },
    ];
  }

  try {
    const [rows, total] = await Promise.all([
      prisma.post.findMany({
        where,
        include: { category: true },
        orderBy: { publishedAt: "desc" },
        skip: offset,
        take: limit,
      }),
      prisma.post.count({ where }),
    ]);

    return {
      posts: rows.map(mapPost),
      total,
      source: "database",
    };
  } catch (err) {
    console.error("Prisma getPosts fallback to seed:", err);
    return filterSeedPosts(query);
  }
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return SEED_POSTS.find((post) => post.slug === slug) ?? null;
  }

  try {
    const row = await prisma.post.findFirst({
      where: { slug, status: "published" },
      include: { category: true },
    });
    if (!row) {
      return SEED_POSTS.find((post) => post.slug === slug) ?? null;
    }
    return mapPost(row);
  } catch (err) {
    console.error("Prisma getPostBySlug fallback to seed:", err);
    return SEED_POSTS.find((post) => post.slug === slug) ?? null;
  }
}

export interface HomePageData {
  featuredPost: Post;
  latestPosts: Post[];
  topBriefs: Post[];
  categories: Category[];
  source: "database" | "seed";
}

export async function getHomePageData(): Promise<HomePageData> {
  const [{ posts, source }, categories] = await Promise.all([
    getPosts({ limit: 30, offset: 0 }),
    getCategories(),
  ]);

  const featuredPost =
    posts.find((post) => post.isFeatured) ?? posts[0] ?? SEED_POSTS[0];

  const latestPosts = posts
    .filter((post) => post.id !== featuredPost.id && !post.isTopBrief)
    .slice(0, 4);

  const topBriefs = posts
    .filter((post) => post.isTopBrief)
    .sort((a, b) => (a.topBriefRank ?? 99) - (b.topBriefRank ?? 99))
    .slice(0, 3);

  return {
    featuredPost,
    latestPosts:
      latestPosts.length > 0
        ? latestPosts
        : SEED_POSTS.filter((p) => !p.isFeatured && !p.isTopBrief).slice(0, 4),
    topBriefs:
      topBriefs.length > 0
        ? topBriefs
        : SEED_POSTS.filter((p) => p.isTopBrief).slice(0, 3),
    categories,
    source,
  };
}

export async function getRelatedPosts(post: Post, limit = 3): Promise<Post[]> {
  const { posts } = await getPosts({ limit: 30, offset: 0 });
  const candidates = posts.filter(
    (item) => item.slug !== post.slug && item.coverImageUrl
  );

  // Prefer articles with images, prioritizing same category first, then newest.
  const sameCategory = candidates.filter(
    (item) => item.category.slug === post.category.slug
  );
  const otherCategories = candidates.filter(
    (item) => item.category.slug !== post.category.slug
  );

  return [...sameCategory, ...otherCategories].slice(0, limit);
}
