import { z } from "zod";

export const newsletterSubscribeSchema = z.object({
  email: z.email("Please enter a valid email address."),
  fullName: z
    .string()
    .trim()
    .max(100, "Name must be 100 characters or fewer.")
    .optional(),
});

export const newsletterSubscribeResponseSchema = z.object({
  ok: z.boolean(),
  message: z.string(),
  mode: z.enum(["database", "preview"]),
});

export type NewsletterSubscribeInput = z.infer<typeof newsletterSubscribeSchema>;
export type NewsletterSubscribeResponse = z.infer<
  typeof newsletterSubscribeResponseSchema
>;
