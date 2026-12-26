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

export type AdminRole = z.infer<typeof adminRoleSchema>;
export type AdminLoginInput = z.infer<typeof adminLoginSchema>;
export type AdminUser = z.infer<typeof adminUserSchema>;
export type AdminLoginResponse = z.infer<typeof adminLoginResponseSchema>;
