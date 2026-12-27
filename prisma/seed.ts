import { randomBytes, scryptSync } from "node:crypto";
import { existsSync } from "node:fs";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { SEED_COMMENTS } from "../src/data/seed-comments";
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
  const postIdBySlug = new Map<string, string>();
  for (const post of SEED_POSTS) {
    const categoryId = categoryMap.get(post.category.slug);
    if (!categoryId) {
      throw new Error(`Category not found for slug: ${post.category.slug}`);
    }

    const savedPost = await prisma.post.upsert({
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
        wasFeatured: post.isFeatured,
        featuredAt: post.isFeatured ? new Date(post.publishedAt) : null,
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
        wasFeatured: post.isFeatured,
        featuredAt: post.isFeatured ? new Date(post.publishedAt) : null,
        isTopBrief: post.isTopBrief,
        topBriefRank: post.topBriefRank ?? null,
        publishedAt: new Date(post.publishedAt),
      },
    });
    postIdBySlug.set(post.slug, savedPost.id);
  }

  console.log("Seeding comments...");
  for (const comment of SEED_COMMENTS) {
    const postId = postIdBySlug.get(comment.postSlug);
    if (!postId) continue;

    const existing = await prisma.comment.findFirst({
      where: {
        postId,
        authorName: comment.authorName,
        content: comment.content,
      },
    });

    if (!existing) {
      await prisma.comment.create({
        data: {
          postId,
          authorName: comment.authorName,
          content: comment.content,
          createdAt: new Date(comment.createdAt),
        },
      });
    }
  }

  console.log(
    `Seeded ${SEED_CATEGORIES.length} categories, ${SEED_POSTS.length} posts, and ${SEED_COMMENTS.length} comments.`
  );

  // Optionally seed the initial Super Admin when ADMIN_EMAIL and ADMIN_PASSWORD are provided.
  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD?.trim();
  const adminName = process.env.ADMIN_NAME?.trim() || "Chief Editor";

  if (adminEmail && adminPassword) {
    const salt = randomBytes(16).toString("hex");
    const derived = scryptSync(adminPassword, salt, 64).toString("hex");
    const passwordHash = `scrypt:${salt}:${derived}`;
    const parts = adminName.split(/\s+/).filter(Boolean);
    const initials =
      parts.length > 1
        ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
        : adminName.slice(0, 2).toUpperCase();

    await prisma.adminUser.upsert({
      where: { email: adminEmail },
      update: {
        passwordHash,
        fullName: adminName,
        initials,
        role: "SUPER_ADMIN",
        isActive: true,
      },
      create: {
        email: adminEmail,
        passwordHash,
        fullName: adminName,
        initials,
        role: "SUPER_ADMIN",
        isActive: true,
      },
    });
    console.log(`Seeded admin user: ${adminEmail}`);
  } else {
    console.log(
      "Skipping admin user seed (set ADMIN_EMAIL and ADMIN_PASSWORD to seed an admin)."
    );
  }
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
