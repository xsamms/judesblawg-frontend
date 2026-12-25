import { existsSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { SEED_CATEGORIES, SEED_POSTS } from "../src/data/seed-posts";
import { PrismaClient } from "../src/generated/prisma/client";

if (typeof process.loadEnvFile === "function") {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  else if (existsSync(".env")) process.loadEnvFile(".env");
}

const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error(
    "Missing DATABASE_URL (or DIRECT_URL). Set it in .env.local or .env before seeding."
  );
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding categories...");
  const categoryMap = new Map<string, string>();

  for (let i = 0; i < SEED_CATEGORIES.length; i++) {
    const cat = SEED_CATEGORIES[i];
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description ?? null,
        sortOrder: i + 1,
      },
      create: {
        name: cat.name,
        slug: cat.slug,
        description: cat.description ?? null,
        sortOrder: i + 1,
      },
    });
    categoryMap.set(cat.slug, saved.id);
  }

  console.log("Seeding posts...");
  for (const post of SEED_POSTS) {
    const categoryId = categoryMap.get(post.category.slug);
    if (!categoryId) {
      throw new Error(`Category not found for slug: ${post.category.slug}`);
    }

    await prisma.post.upsert({
      where: { slug: post.slug },
      update: {
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        authorName: post.authorName,
        categoryId,
        coverImageUrl: post.coverImageUrl,
        coverImageAlt: post.coverImageAlt,
        cloudinaryPublicId: post.cloudinaryPublicId ?? null,
        mediaType: post.mediaType,
        isFeatured: post.isFeatured,
        isTopBrief: post.isTopBrief,
        topBriefRank: post.topBriefRank ?? null,
        publishedAt: new Date(post.publishedAt),
      },
      create: {
        slug: post.slug,
        title: post.title,
        excerpt: post.excerpt,
        content: post.content,
        authorName: post.authorName,
        categoryId,
        coverImageUrl: post.coverImageUrl,
        coverImageAlt: post.coverImageAlt,
        cloudinaryPublicId: post.cloudinaryPublicId ?? null,
        mediaType: post.mediaType,
        isFeatured: post.isFeatured,
        isTopBrief: post.isTopBrief,
        topBriefRank: post.topBriefRank ?? null,
        publishedAt: new Date(post.publishedAt),
      },
    });
  }

  console.log(
    `Seeded ${SEED_CATEGORIES.length} categories and ${SEED_POSTS.length} posts.`
  );
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
