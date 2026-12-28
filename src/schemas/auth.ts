import { z } from "zod";

export const adminRoleSchema = z.enum(["SUPER_ADMIN", "EDITOR", "CONTRIBUTOR"]);

export const adminLoginSchema = z.object({
  email: z.email("Please enter a valid email address."),
  password: z.string().min(1, "Please enter your password."),
  rememberMe: z.boolean().default(false),
});

export const adminUserSchema = z.object({
  id: z.string(),
  email: z.email(),
  fullName: z.string(),
  initials: z.string(),
  role: adminRoleSchema,
});

export const adminLoginResponseSchema = z.object({
  ok: z.boolean(),
  user: adminUserSchema,
  mode: z.enum(["database", "env"]),
});

export const forgotPasswordSchema = z.object({
  email: z.email("Please enter a valid email address."),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().trim().min(16, "Reset token is missing or invalid."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long.")
      .max(128, "Password must be 128 characters or fewer."),
    confirmPassword: z.string().min(1, "Please confirm your new password."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const requestAccessRoleSchema = z.enum(["CONTRIBUTOR", "EDITOR"]);

export const requestAccessSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name must be 120 characters or fewer."),
  email: z.email("Please enter a valid email address."),
  requestedRole: requestAccessRoleSchema.default("CONTRIBUTOR"),
  title: z
    .string()
    .trim()
    .max(120, "Title or affiliation must be 120 characters or fewer.")
    .optional(),
  reason: z
    .string()
    .trim()
    .min(15, "Please briefly explain your editorial role or reason (at least 15 characters).")
    .max(1000, "Statement must be 1,000 characters or fewer."),
  // Honeypot field — must stay empty for real submissions.
  website: z.string().max(0).optional().default(""),
});

export const accessRequestStatusSchema = z.enum([
  "pending",
  "approved",
  "rejected",
]);

export const accessRequestItemSchema = z.object({
  id: z.string(),
  fullName: z.string(),
  email: z.string(),
  requestedRole: adminRoleSchema,
  title: z.string().nullable(),
  reason: z.string(),
  status: accessRequestStatusSchema,
  reviewNote: z.string().nullable(),
  reviewedByName: z.string().nullable(),
  reviewedAt: z.string().nullable(),
  createdAt: z.string(),
});

export const reviewAccessRequestSchema = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("approve"),
    role: adminRoleSchema.default("CONTRIBUTOR"),
    temporaryPassword: z
      .string()
      .min(8, "Temporary password must be at least 8 characters.")
      .max(128, "Temporary password must be 128 characters or fewer."),
    reviewNote: z.string().trim().max(400).optional(),
  }),
  z.object({
    action: z.literal("reject"),
    reviewNote: z.string().trim().max(400).optional(),
  }),
]);

export type AdminRole = z.infer<typeof adminRoleSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type AdminUser = z.infer<typeof adminUserSchema>;
export type AdminLoginResponse = z.infer<typeof adminLoginResponseSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type RequestAccessInput = z.infer<typeof requestAccessSchema>;
export type AccessRequestStatus = z.infer<typeof accessRequestStatusSchema>;
export type AccessRequestItem = z.infer<typeof accessRequestItemSchema>;
export type ReviewAccessRequestInput = z.infer<typeof reviewAccessRequestSchema>;
