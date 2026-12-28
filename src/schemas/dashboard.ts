import { z } from "zod";
import { postStatusSchema } from "@/schemas/post";

export const dashboardStatusFilterSchema = z.enum([
  "all",
  "published",
  "pending_review",
  "draft",
  "archived",
]);

export const dashboardPublicationSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  category: z.string(),
  author: z.string(),
  status: postStatusSchema,
  date: z.string(),
});

export const editorialActivityItemSchema = z.object({
  id: z.string(),
  actor: z.string(),
  action: z.string(),
  occurredAt: z.string(),
  timestamp: z.string(),
  highlight: z.boolean(),
});

export const dashboardKpisSchema = z.object({
  publishedBriefs: z.number().int().min(0),
  publishedThisMonth: z.number().int().min(0),
  pendingApprovals: z.number().int().min(0),
  activeStaff: z.number().int().min(0),
  practiceAreasCount: z.number().int().min(0),
  newsletterSubscribers: z.number().int().min(0),
  subscribersThisMonth: z.number().int().min(0),
  commentsCount: z.number().int().min(0),
});

export const dashboardOverviewSchema = z.object({
  kpis: dashboardKpisSchema,
  publications: z.array(dashboardPublicationSchema),
  activity: z.array(editorialActivityItemSchema),
  statusFilter: dashboardStatusFilterSchema,
  databaseConfigured: z.boolean(),
});

export const adminPostsListSchema = z.object({
  posts: z.array(dashboardPublicationSchema),
  total: z.number().int().min(0),
  hasMore: z.boolean(),
  databaseConfigured: z.boolean(),
});

export type DashboardStatusFilter = z.infer<typeof dashboardStatusFilterSchema>;
export type DashboardPublication = z.infer<typeof dashboardPublicationSchema>;
export type EditorialActivityItem = z.infer<typeof editorialActivityItemSchema>;
export type DashboardKpis = z.infer<typeof dashboardKpisSchema>;
export type DashboardOverviewData = z.infer<typeof dashboardOverviewSchema>;
export type AdminPostsListData = z.infer<typeof adminPostsListSchema>;
