import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { getDatabaseEnv, isDatabaseConfigured } from "@/config/env";
import { Prisma, PrismaClient } from "@/generated/prisma/client";

const SCHEMA_STAMP = [
  ...Object.keys(Prisma.CategoryScalarFieldEnum),
  ...Object.keys(Prisma.PostScalarFieldEnum),
  ...Object.keys(Prisma.CommentScalarFieldEnum),
  ...Object.keys(Prisma.AdminUserScalarFieldEnum),
  ...Object.keys(Prisma.AdminSessionScalarFieldEnum),
  ...Object.keys(Prisma.PasswordResetTokenScalarFieldEnum),
  ...Object.keys(Prisma.AccessRequestScalarFieldEnum),
  ...Object.keys(Prisma.NewsletterSubscriberScalarFieldEnum),
  ...Object.keys(Prisma.ContactMessageScalarFieldEnum),
]
  .sort()
  .join(",");

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaSchemaStamp?: string;
  pgPool?: Pool;
};

/**
 * Returns a singleton PrismaClient configured with the PostgreSQL driver adapter
 * for Supabase, or null when DATABASE_URL is not yet configured.
 */
export function getPrismaClient(): PrismaClient | null {
  if (!isDatabaseConfigured()) {
    return null;
  }

  // Recreate the cached client if Prisma was regenerated after schema changes during dev.
  if (
    globalForPrisma.prisma &&
    globalForPrisma.prismaSchemaStamp === SCHEMA_STAMP
  ) {
    return globalForPrisma.prisma;
  }

  const env = getDatabaseEnv();
  const connectionString = env.DATABASE_URL as string;

  const pool =
    globalForPrisma.pgPool ??
    new Pool({
      connectionString,
      max: process.env.NODE_ENV === "production" ? 2 : 5,
      idleTimeoutMillis: 10_000,
    });

  const adapter = new PrismaPg(pool);
  const client = new PrismaClient({ adapter });

  // Cache on globalThis in all environments to avoid leaking pools during builds/serverless reuse.
  globalForPrisma.pgPool = pool;
  globalForPrisma.prisma = client;
  globalForPrisma.prismaSchemaStamp = SCHEMA_STAMP;

  return client;
}
