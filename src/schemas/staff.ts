import { z } from "zod";
import { adminRoleSchema } from "@/schemas/auth";

export const staffMemberSchema = z.object({
  id: z.string(),
  email: z.email(),
  fullName: z.string().min(1),
  initials: z.string().min(1),
  title: z.string().nullable(),
  avatarUrl: z.string().nullable(),
  role: adminRoleSchema,
  isActive: z.boolean(),
  lastLoginAt: z.string().nullable(),
});

export const staffListResponseSchema = z.object({
  staff: z.array(staffMemberSchema),
  total: z.number().int().min(0),
  hasMore: z.boolean(),
  source: z.enum(["database", "seed"]),
});

export const createStaffSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name must be 100 characters or fewer."),
  email: z.email("Please enter a valid email address."),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(128),
  role: adminRoleSchema.default("EDITOR"),
  title: z.string().trim().max(80).optional(),
});

export const updateStaffSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(100, "Full name must be 100 characters or fewer.")
    .optional(),
  role: adminRoleSchema.optional(),
  title: z.string().trim().max(80).nullable().optional(),
  isActive: z.boolean().optional(),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters.")
    .max(128)
    .optional(),
});

export const staffMutationResponseSchema = z.object({
  ok: z.boolean(),
  member: staffMemberSchema,
});

export type StaffMember = z.infer<typeof staffMemberSchema>;
export type StaffListResponse = z.infer<typeof staffListResponseSchema>;
export type CreateStaffInput = z.infer<typeof createStaffSchema>;
export type UpdateStaffInput = z.infer<typeof updateStaffSchema>;
export type StaffMutationResponse = z.infer<typeof staffMutationResponseSchema>;
