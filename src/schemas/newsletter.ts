import { z } from "zod";

export const PROFESSIONAL_ROLES = [
  "Legal Practitioner",
  "Corporate Counsel",
  "Academic / Researcher",
  "Law Student",
  "General Reader",
] as const;

export const PRACTICE_AREA_OPTIONS = [
  "Constitutional Law",
  "Corporate & Commercial",
  "Litigation & Arbitration",
  "Human Rights",
  "Criminal Law",
] as const;

export const DELIVERY_CADENCES = [
  "Weekly Digest (Every Monday)",
  "Breaking Appellate Alerts",
] as const;

export const newsletterSubscribeSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer.")
    .optional(),
  email: z.email("Please enter a valid email address."),
  professionalRole: z.enum(PROFESSIONAL_ROLES).default("Legal Practitioner"),
  practiceAreas: z
    .array(z.enum(PRACTICE_AREA_OPTIONS))
    .max(PRACTICE_AREA_OPTIONS.length)
    .default([]),
  cadence: z.enum(DELIVERY_CADENCES).default("Weekly Digest (Every Monday)"),
  // Honeypot field for bot filtering
  website: z.string().max(200).optional(),
});

export const newsletterSubscribeResponseSchema = z.object({
  ok: z.boolean(),
  message: z.string(),
  updated: z.boolean().optional(),
  mode: z.enum(["database", "preview"]),
});

export type NewsletterSubscribeInput = z.infer<typeof newsletterSubscribeSchema>;
export type NewsletterSubscribeResponse = z.infer<
  typeof newsletterSubscribeResponseSchema
>;
