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

export type Category = z.infer<typeof categorySchema>;
export type Post = z.infer<typeof postSchema>;
export type MediaType = z.infer<typeof mediaTypeSchema>;
export type PostListQuery = z.infer<typeof postListQuerySchema>;
export type PostListResponse = z.infer<typeof postListResponseSchema>;
