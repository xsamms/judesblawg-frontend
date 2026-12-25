import { z } from "zod";

export const cloudinarySignatureRequestSchema = z.object({
  folder: z
    .string()
    .trim()
    .regex(/^[a-zA-Z0-9/_-]+$/, "Invalid folder path.")
    .max(80)
    .optional(),
  resourceType: z.enum(["image", "video"]).default("image"),
});

export type CloudinarySignatureRequest = z.infer<
  typeof cloudinarySignatureRequestSchema
>;
