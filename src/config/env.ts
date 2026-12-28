import { z } from "zod";

const publicEnvSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
});

const databaseEnvSchema = z.object({
  DATABASE_URL: z.string().min(1).optional(),
  DIRECT_URL: z.string().min(1).optional(),
});

const cloudinaryEnvSchema = z.object({
  NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME: z.string().min(1).optional(),
  CLOUDINARY_API_KEY: z.string().min(1).optional(),
  CLOUDINARY_API_SECRET: z.string().min(1).optional(),
  CLOUDINARY_UPLOAD_FOLDER: z.string().min(1).default("judesblawg"),
});

const adminEnvSchema = z.object({
  ADMIN_EMAIL: z.email().optional(),
  ADMIN_PASSWORD: z.string().min(1).optional(),
  ADMIN_NAME: z.string().min(1).default("Chief Editor"),
  ADMIN_SESSION_SECRET: z.string().min(16).optional(),
});

const emailEnvSchema = z.object({
  RESEND_API_KEY: z.string().min(1).optional(),
  EMAIL_FROM: z.string().min(1).optional(),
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

export function getDatabaseEnv() {
  return databaseEnvSchema.parse({
    DATABASE_URL: emptyToUndefined(process.env.DATABASE_URL),
    DIRECT_URL: emptyToUndefined(process.env.DIRECT_URL),
  });
}

export function getCloudinaryEnv() {
  return cloudinaryEnvSchema.parse({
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

export function getAdminEnv() {
  return adminEnvSchema.parse({
    ADMIN_EMAIL: emptyToUndefined(process.env.ADMIN_EMAIL),
    ADMIN_PASSWORD: emptyToUndefined(process.env.ADMIN_PASSWORD),
    ADMIN_NAME: emptyToUndefined(process.env.ADMIN_NAME),
    ADMIN_SESSION_SECRET: emptyToUndefined(process.env.ADMIN_SESSION_SECRET),
  });
}

export function getEmailEnv() {
  return emailEnvSchema.parse({
    RESEND_API_KEY: emptyToUndefined(process.env.RESEND_API_KEY),
    EMAIL_FROM: emptyToUndefined(process.env.EMAIL_FROM),
  });
}

export function isEmailConfigured(): boolean {
  const env = getEmailEnv();
  return Boolean(env.RESEND_API_KEY && env.EMAIL_FROM);
}

export function getServerEnv() {
  return {
    ...getPublicEnv(),
    ...getDatabaseEnv(),
    ...getCloudinaryEnv(),
    ...getAdminEnv(),
  };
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

export function isEnvAdminConfigured(): boolean {
  const email = emptyToUndefined(process.env.ADMIN_EMAIL);
  const password = emptyToUndefined(process.env.ADMIN_PASSWORD);
  const secret = emptyToUndefined(process.env.ADMIN_SESSION_SECRET);
  return Boolean(email && password && secret && secret.length >= 16);
}
