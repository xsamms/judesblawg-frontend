import { z } from "zod";
import type { AdminRole } from "@/schemas/auth";

export const staffPermissionsSchema = z.object({
  publishArticles: z.boolean(),
  editAnyDraft: z.boolean(),
  deleteContent: z.boolean(),
  manageCategories: z.boolean(),
  viewUserData: z.boolean(),
  banSuspendUsers: z.boolean(),
});

export const updateStaffPermissionsResponseSchema = z.object({
  ok: z.boolean(),
  permissions: staffPermissionsSchema,
});

export type StaffPermissions = z.infer<typeof staffPermissionsSchema>;
export type UpdateStaffPermissionsResponse = z.infer<
  typeof updateStaffPermissionsResponseSchema
>;

export const DEFAULT_ROLE_PERMISSIONS: Record<AdminRole, StaffPermissions> = {
  SUPER_ADMIN: {
    publishArticles: true,
    editAnyDraft: true,
    deleteContent: true,
    manageCategories: true,
    viewUserData: true,
    banSuspendUsers: true,
  },
  EDITOR: {
    publishArticles: true,
    editAnyDraft: true,
    deleteContent: false,
    manageCategories: false,
    viewUserData: true,
    banSuspendUsers: false,
  },
  CONTRIBUTOR: {
    publishArticles: false,
    editAnyDraft: false,
    deleteContent: false,
    manageCategories: false,
    viewUserData: false,
    banSuspendUsers: false,
  },
};

export function resolveStaffPermissions(
  role: AdminRole,
  raw: unknown
): StaffPermissions {
  const defaults = DEFAULT_ROLE_PERMISSIONS[role];
  const parsed = staffPermissionsSchema.partial().safeParse(raw);
  if (!parsed.success) {
    return defaults;
  }

  return {
    publishArticles:
      parsed.data.publishArticles ?? defaults.publishArticles,
    editAnyDraft: parsed.data.editAnyDraft ?? defaults.editAnyDraft,
    deleteContent: parsed.data.deleteContent ?? defaults.deleteContent,
    manageCategories:
      parsed.data.manageCategories ?? defaults.manageCategories,
    viewUserData: parsed.data.viewUserData ?? defaults.viewUserData,
    banSuspendUsers:
      role === "SUPER_ADMIN"
        ? (parsed.data.banSuspendUsers ?? defaults.banSuspendUsers)
        : false,
  };
}
