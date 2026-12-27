import "server-only";
import { getPrismaClient } from "@/lib/prisma";
import { stripHtmlToText } from "@/lib/sanitize";
import type {
  NewsletterSubscribeInput,
  NewsletterSubscribeResponse,
} from "@/schemas/newsletter";

export async function subscribeToNewsletter(
  input: NewsletterSubscribeInput
): Promise<NewsletterSubscribeResponse> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return {
      ok: true,
      mode: "preview",
      message:
        "Thank you for joining Judesblawg. (Preview mode — set DATABASE_URL to persist subscribers.)",
    };
  }

  const email = input.email.trim().toLowerCase();
  const safeName = input.fullName
    ? stripHtmlToText(input.fullName).slice(0, 100) || null
    : null;

  const existing = await prisma.newsletterSubscriber.findUnique({
    where: { email },
    select: { id: true },
  });

  await prisma.newsletterSubscriber.upsert({
    where: { email },
    update: {
      fullName: safeName,
      professionalRole: input.professionalRole,
      practiceAreas: input.practiceAreas,
      cadence: input.cadence,
      status: "active",
    },
    create: {
      email,
      fullName: safeName,
      professionalRole: input.professionalRole,
      practiceAreas: input.practiceAreas,
      cadence: input.cadence,
      status: "active",
    },
  });

  if (existing) {
    return {
      ok: true,
      updated: true,
      mode: "database",
      message:
        "Your Legal Dispatch preferences have been updated. You are already subscribed to Judesblawg.",
    };
  }

  return {
    ok: true,
    updated: false,
    mode: "database",
    message:
      "Thank you for joining Judesblawg. Your first Legal Dispatch will arrive according to your selected cadence.",
  };
}
