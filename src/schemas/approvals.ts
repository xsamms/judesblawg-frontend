import { z } from "zod";
import { postStatusSchema } from "@/schemas/post";

export const pendingApprovalItemSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  content: z.string(),
  categoryName: z.string(),
  categorySlug: z.string(),
  authorName: z.string(),
  date: z.string(),
  isUrgent: z.boolean(),
});

export const approvalCategoryMetricSchema = z.object({
  name: z.string(),
  count: z.number().int().min(0),
});

export const pendingApprovalsResponseSchema = z.object({
  items: z.array(pendingApprovalItemSchema),
  totalPending: z.number().int().min(0),
  urgentCount: z.number().int().min(0),
  categoryMetrics: z.array(approvalCategoryMetricSchema),
  page: z.number().int().min(1),
  totalPages: z.number().int().min(1),
  source: z.enum(["database", "seed"]),
});

export const updatePostStatusSchema = z.object({
  status: z.enum(["draft", "pending_review", "published", "archived"]),
});

export const updatePostStatusResponseSchema = z.object({
  ok: z.boolean(),
  post: z.object({
    id: z.string(),
    slug: z.string(),
    title: z.string(),
    status: postStatusSchema,
  }),
});

export type PendingApprovalItem = z.infer<typeof pendingApprovalItemSchema>;
export type PendingApprovalsResponse = z.infer<
  typeof pendingApprovalsResponseSchema
>;
export type UpdatePostStatusInput = z.infer<typeof updatePostStatusSchema>;
export type UpdatePostStatusResponse = z.infer<
  typeof updatePostStatusResponseSchema
>;
