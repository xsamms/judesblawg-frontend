import { z } from "zod";

export const adminCategorySchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  slug: z.string().min(1),
  description: z.string().nullable(),
  sortOrder: z.number().int(),
  postCount: z.number().int().min(0),
});

export const adminCategoriesResponseSchema = z.object({
  categories: z.array(adminCategorySchema),
  source: z.enum(["database", "seed"]),
});

export const createCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Classification label must be at least 2 characters.")
    .max(60, "Classification label must be 60 characters or fewer."),
  description: z.string().trim().max(240).optional(),
});

export const updateCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Classification label must be at least 2 characters.")
    .max(60, "Classification label must be 60 characters or fewer."),
  description: z.string().trim().max(240).nullable().optional(),
});

export const categoryMutationResponseSchema = z.object({
  ok: z.boolean(),
  category: adminCategorySchema,
});

export type AdminCategory = z.infer<typeof adminCategorySchema>;
export type AdminCategoriesResponse = z.infer<
  typeof adminCategoriesResponseSchema
>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CategoryMutationResponse = z.infer<
  typeof categoryMutationResponseSchema
>;
