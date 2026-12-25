import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
});

const serverEnvSchema = publicEnvSchema.extend({
  DATABASE_URL: z.string().min(1).optional(),
  DIRECT_URL: z.string().min(1).optional(),
  CLOUDINARY_API_KEY: z.string().min(1).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).optional(),
  CLOUDINARY_UPLOAD_FOLDER: z.string().min(1).default("judesblawg"),
});

function emptyToUndefined(value: string | undefined): string | undefined {
  if (!value || value.trim() === "") return undefined;
  return value.trim();
}

export function getPublicEnv() {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL: emptyToUndefined(process.env.NEXT_PUBLIC_SITE_URL),
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: emptyToUndefined(
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
    ),
  });
}

export function getServerEnv() {
  return serverEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL: emptyToUndefined(process.env.NEXT_PUBLIC_SITE_URL),
    DATABASE_URL: emptyToUndefined(process.env.DATABASE_URL),
    DIRECT_URL: emptyToUndefined(process.env.DIRECT_URL),
    NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: emptyToUndefined(
      process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
    ),
    CLOUDINARY_API_KEY: emptyToUndefined(process.env.CLOUDINARY_API_KEY),
    CLOUDINARY_API_SECRET: emptyToUndefined(process.env.CLOUDINARY_API_SECRET),
    CLOUDINARY_UPLOAD_FOLDER: emptyToUndefined(
      process.env.CLOUDINARY_UPLOAD_FOLDER
    ),
  });
}

export function isDatabaseConfigured(): boolean {
  return Boolean(emptyToUndefined(process.env.DATABASE_URL));
}

export function isCloudinaryConfigured(): boolean {
  const cloudName = emptyToUndefined(
    process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
  );
  const apiKey = emptyToUndefined(process.env.CLOUDINARY_API_KEY);
  const apiSecret = emptyToUndefined(process.env.CLOUDINARY_API_SECRET);
  return Boolean(cloudName && apiKey && apiSecret);
}
