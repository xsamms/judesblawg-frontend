import { z } from "zod";

export const mediaTypeSchema = z.enum(["image", "video"]);

export const categorySchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().nullable().optional(),
});

export const postSchema = z.object({
  id: z.string(),
  slug: z.string().min(1),
  title: z.string().min(1),
  excerpt: z.string().min(1),
  content: z.string().min(1),
  authorName: z.string().min(1),
  category: categorySchema,
  coverImageUrl: z.string().nullable(),
  coverImageAlt: z.string().nullable(),
  cloudinaryPublicId: z.string().nullable().optional(),
  mediaType: mediaTypeSchema.default("image"),
  isFeatured: z.boolean().default(false),
  featuredLabel: z.string().nullable().optional(),
  isTopBrief: z.boolean().default(false),
  topBriefRank: z.number().int().positive().nullable().optional(),
  publishedAt: z.string(),
});

export const postListQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(64).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(6),
  offset: z.coerce.number().int().min(0).default(0),
});

export const postListResponseSchema = z.object({
  posts: z.array(postSchema),
  total: z.number().int().min(0),
  source: z.enum(["database", "seed"]),
});

export const postStatusSchema = z.enum([
  "draft",
  "pending_review",
  "published",
  "archived",
]);

export const createPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(5, "Headline must be at least 5 characters.")
    .max(200, "Headline must be 200 characters or fewer."),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Slug may only contain lowercase letters, numbers, and single hyphens."
    )
    .max(140, "Slug must be 140 characters or fewer.")
    .optional(),
  authorName: z
    .string()
    .trim()
    .min(2, "Author name must be at least 2 characters.")
    .max(100, "Author name must be 100 characters or fewer.")
    .optional(),
  excerpt: z.string().trim().max(500).optional(),
  content: z
    .string()
    .trim()
    .min(20, "Draft content must be at least 20 characters."),
  categoryId: z.string().min(1, "Please select a primary category."),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).default([]),
  coverImageUrl: z.string().trim().nullable().optional(),
  coverImageAlt: z.string().trim().max(240).nullable().optional(),
  cloudinaryPublicId: z.string().trim().max(240).nullable().optional(),
  mediaType: mediaTypeSchema.default("image"),
  isFeatured: z.boolean().default(false),
  status: z.enum(["draft", "pending_review", "published"]).default("draft"),
  publishedAt: z
    .string()
    .trim()
    .refine(
      (val) => !Number.isNaN(Date.parse(val)),
      "Please enter a valid publication date and time."
    )
    .optional(),
});

export const createPostResponseSchema = z.object({
  ok: z.boolean(),
  post: z.object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    status: postStatusSchema,
  }),
});

export type Category = z.infer<typeof categorySchema>;
export type Post = z.infer<typeof postSchema>;
export type MediaType = z.infer<typeof mediaTypeSchema>;
export type PostStatus = z.infer<typeof postStatusSchema>;
export type PostListQuery = z.infer<typeof postListQuerySchema>;
export type PostListResponse = z.infer<typeof postListResponseSchema>;
export type CreatePostInput = z.infer<typeof createPostSchema>;
export type CreatePostResponse = z.infer<typeof createPostResponseSchema>;
