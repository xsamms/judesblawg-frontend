import { z } from "zod";

export const INQUIRY_TYPES = [
  "Editorial Inquiry",
  "Guest Submission",
  "Press & Media",
  "General",
] as const;

function stripUnsafeControlChars(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
}

export const contactMessageSchema = z.object({
  fullName: z
    .string()
    .transform((value) => stripUnsafeControlChars(value).trim())
    .refine(
      (value) => value.length >= 2,
      "Please enter your full name (at least 2 characters)."
    )
    .refine(
      (value) => value.length <= 100,
      "Full name must be 100 characters or fewer."
    ),
  email: z.email("Please enter a valid email address."),
  inquiryType: z.enum(INQUIRY_TYPES).default("Editorial Inquiry"),
  message: z
    .string()
    .transform((value) => stripUnsafeControlChars(value).trim())
    .refine(
      (value) => value.length >= 10,
      "Please provide at least 10 characters in your message."
    )
    .refine(
      (value) => value.length <= 4000,
      "Message must be 4,000 characters or fewer."
    ),
  // Honeypot field for bot filtering
  website: z.string().max(200).optional(),
});

export const contactMessageResponseSchema = z.object({
  ok: z.boolean(),
  message: z.string(),
  mode: z.enum(["database", "preview"]),
});

export type ContactMessageInput = z.infer<typeof contactMessageSchema>;
export type ContactMessageResponse = z.infer<
  typeof contactMessageResponseSchema
>;
