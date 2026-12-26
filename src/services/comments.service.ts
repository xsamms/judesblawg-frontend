import "server-only";
import { randomUUID } from "node:crypto";
import { SEED_COMMENTS } from "@/data/seed-comments";
import { getPrismaClient } from "@/lib/prisma";
import type {
  Comment,
  CommentListResponse,
  CreateCommentInput,
  CreateCommentResponse,
} from "@/schemas/comment";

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

  try {
    const post = await prisma.post.findFirst({
      where: { slug, status: "published" },
      select: { id: true },
    });

    if (!post) {
      return {
        comments: SEED_COMMENTS.filter((comment) => comment.postSlug === slug),
        source: "seed",
      };
    }

    const rows = await prisma.comment.findMany({
      where: { postId: post.id },
      orderBy: { createdAt: "desc" },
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
  } catch (err) {
    console.error("Prisma getCommentsByPostSlug fallback to seed:", err);
    return {
      comments: SEED_COMMENTS.filter((comment) => comment.postSlug === slug),
      source: "seed",
    };
  }
}

export async function createCommentForPost(
  slug: string,
  input: CreateCommentInput
): Promise<CreateCommentResponse> {
  const authorName = input.authorName?.trim() || "Reader";
  const prisma = getPrismaClient();

  if (!prisma) {
    const previewComment: Comment = {
      id: `preview-${randomUUID()}`,
      postSlug: slug,
      parentId: input.parentId ?? null,
      authorName,
      content: input.content,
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

  if (input.parentId) {
    const parent = await prisma.comment.findFirst({
      where: { id: input.parentId, postId: post.id },
      select: { id: true },
    });
    if (!parent) {
      throw new Error("PARENT_COMMENT_NOT_FOUND");
    }
  }

  const saved = await prisma.comment.create({
    data: {
      postId: post.id,
      parentId: input.parentId ?? null,
      authorName,
      content: input.content,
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
