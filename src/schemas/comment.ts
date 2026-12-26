import { z } from "zod";

export const commentSchema = z.object({
  id: z.string(),
  postSlug: z.string(),
  parentId: z.string().nullable(),
  authorName: z.string().min(1),
  content: z.string().min(1),
  createdAt: z.string(),
});

export const commentListResponseSchema = z.object({
  comments: z.array(commentSchema),
  source: z.enum(["database", "seed"]),
});

export const createCommentSchema = z.object({
  authorName: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(80, "Name must be 80 characters or fewer.")
    .optional(),
  content: z
    .string()
    .trim()
    .min(5, "Please write at least 5 characters for your response.")
    .max(2000, "Response must be 2,000 characters or fewer."),
  parentId: z.string().min(1).nullable().optional(),
});

export const createCommentResponseSchema = z.object({
  comment: commentSchema,
  mode: z.enum(["database", "preview"]),
});

export type Comment = z.infer<typeof commentSchema>;
export type CommentListResponse = z.infer<typeof commentListResponseSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type CreateCommentResponse = z.infer<typeof createCommentResponseSchema>;
