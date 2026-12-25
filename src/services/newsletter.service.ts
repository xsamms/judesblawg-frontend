import "server-only";
import { getPrismaClient } from "@/lib/prisma";
import type {
  NewsletterSubscribeInput,
  NewsletterSubscribeResponse,
} from "@/schemas/newsletter";

function isUniqueConstraintError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === "P2002"
  );
}

export async function subscribeToNewsletter(
  input: NewsletterSubscribeInput
): Promise<NewsletterSubscribeResponse> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return {
      ok: true,
      mode: "preview",
      message:
        "You are subscribed in preview mode. Set DATABASE_URL to persist subscribers via Prisma.",
    };
  }

  try {
    await prisma.newsletterSubscriber.create({
      data: {
        email: input.email.toLowerCase(),
        fullName: input.fullName || null,
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return {
        ok: true,
        mode: "database",
        message: "This email address is already subscribed to Judesblawg.",
      };
    }
    throw error;
  }

  return {
    ok: true,
    mode: "database",
    message:
      "Thank you for subscribing to Judesblawg. You will receive our latest legal briefs.",
  };
}
