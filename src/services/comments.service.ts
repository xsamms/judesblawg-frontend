import "server-only";
import { randomUUID } from "node:crypto";
import { SEED_COMMENTS } from "@/data/seed-comments";
import { getPrismaClient } from "@/lib/prisma";
import { stripHtmlToText } from "@/lib/sanitize";
import type {
  Comment,
  CommentListResponse,
  CreateCommentInput,
  CreateCommentResponse,
} from "@/schemas/comment";

/**
 * Normalizes plain-text user comments by stripping any HTML tags while
 * preserving deliberate paragraph breaks.
 */
function sanitizePlainText(input: string, preserveNewlines: boolean): string {
  const withoutTags = stripHtmlToText(input.replace(/\r\n/g, "\n"));
  if (!preserveNewlines) {
    return withoutTags.replace(/\s+/g, " ").trim();
  }
  return input
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => stripHtmlToText(line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function getCommentsByPostSlug(
  slug: string
): Promise<CommentListResponse> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return {
      comments: SEED_COMMENTS.filter((comment) => comment.postSlug === slug),
      source: "seed",
    };
  }

  // All Prisma queries are strictly parameterized — immune to SQL injection.
  const post = await prisma.post.findFirst({
    where: { slug, status: "published" },
    select: { id: true },
  });

  if (!post) {
    return { comments: [], source: "database" };
  }

  const rows = await prisma.comment.findMany({
    where: { postId: post.id },
    orderBy: { createdAt: "desc" },
    take: 200,
    select: {
      id: true,
      parentId: true,
      authorName: true,
      content: true,
      createdAt: true,
    },
  });

  return {
    comments: rows.map((row) => ({
      id: row.id,
      postSlug: slug,
      parentId: row.parentId,
      authorName: row.authorName,
      content: row.content,
      createdAt: row.createdAt.toISOString(),
    })),
    source: "database",
  };
}

export async function createCommentForPost(
  slug: string,
  input: CreateCommentInput
): Promise<CreateCommentResponse> {
  const safeAuthor = sanitizePlainText(input.authorName || "", false) || "Reader";
  const safeContent = sanitizePlainText(input.content, true);

  if (safeContent.length < 5) {
    throw new Error("INVALID_CONTENT_LENGTH");
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    const previewComment: Comment = {
      id: `preview-${randomUUID()}`,
      postSlug: slug,
      parentId: input.parentId ?? null,
      authorName: safeAuthor,
      content: safeContent,
      createdAt: new Date().toISOString(),
    };

    return {
      comment: previewComment,
      mode: "preview",
    };
  }

  const post = await prisma.post.findFirst({
    where: { slug, status: "published" },
    select: { id: true },
  });

  if (!post) {
    throw new Error("POST_NOT_FOUND");
  }

  // Enforce max 1 level of nesting by attaching replies to the root comment.
  let resolvedParentId: string | null = null;
  if (input.parentId) {
    const parent = await prisma.comment.findFirst({
      where: { id: input.parentId, postId: post.id },
      select: { id: true, parentId: true },
    });
    if (!parent) {
      throw new Error("PARENT_COMMENT_NOT_FOUND");
    }
    resolvedParentId = parent.parentId ?? parent.id;
  }

  const saved = await prisma.comment.create({
    data: {
      postId: post.id,
      parentId: resolvedParentId,
      authorName: safeAuthor.slice(0, 80),
      content: safeContent.slice(0, 2000),
    },
    select: {
      id: true,
      parentId: true,
      authorName: true,
      content: true,
      createdAt: true,
    },
  });

  return {
    comment: {
      id: saved.id,
      postSlug: slug,
      parentId: saved.parentId,
      authorName: saved.authorName,
      content: saved.content,
      createdAt: saved.createdAt.toISOString(),
    },
    mode: "database",
  };
}
