import { z } from "zod";

export const commentSlugSchema = z
  .string()
  .trim()
  .min(1)
  .max(200)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/i, "Invalid article slug.");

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

/**
 * Strips control characters (preserving newlines/tabs) and null bytes to prevent
 * storage anomalies or unexpected rendering behavior.
 */
function stripUnsafeControlChars(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
}

export const createCommentSchema = z.object({
  authorName: z
    .string()
    .transform((value) => stripUnsafeControlChars(value).trim())
    .refine(
      (value) => value.length === 0 || (value.length >= 2 && value.length <= 80),
      "Name must be between 2 and 80 characters."
    )
    .optional(),
  content: z
    .string()
    .transform((value) => stripUnsafeControlChars(value).trim())
    .refine(
      (value) => value.length >= 5,
      "Please write at least 5 characters for your response."
    )
    .refine(
      (value) => value.length <= 2000,
      "Response must be 2,000 characters or fewer."
    ),
  parentId: z.uuid("Invalid parent comment reference.").nullable().optional(),
  // Honeypot field: real users never fill this; bots that do are silently dropped.
  website: z.string().max(200).optional(),
});

export const createCommentResponseSchema = z.object({
  comment: commentSchema,
  mode: z.enum(["database", "preview"]),
});

export type Comment = z.infer<typeof commentSchema>;
export type CommentListResponse = z.infer<typeof commentListResponseSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
export type CreateCommentResponse = z.infer<typeof createCommentResponseSchema>;
