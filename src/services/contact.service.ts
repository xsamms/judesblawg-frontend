import "server-only";
import { getPrismaClient } from "@/lib/prisma";
import { stripHtmlToText } from "@/lib/sanitize";
import type {
  ContactMessageInput,
  ContactMessageResponse,
} from "@/schemas/contact";

function sanitizeMultilineText(input: string): string {
  return input
    .replace(/\r\n/g, "\n")
    .split("\n")
    .map((line) => stripHtmlToText(line))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function saveContactMessage(
  input: ContactMessageInput
): Promise<ContactMessageResponse> {
  const safeName = stripHtmlToText(input.fullName).slice(0, 100);
  const safeMessage = sanitizeMultilineText(input.message).slice(0, 4000);

  if (safeMessage.length < 10) {
    throw new Error("INVALID_MESSAGE_LENGTH");
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return {
      ok: true,
      mode: "preview",
      message:
        "Thank you for contacting Judesblawg. (Preview mode — set DATABASE_URL to persist messages.)",
    };
  }

  await prisma.contactMessage.create({
    data: {
      fullName: safeName,
      email: input.email.trim().toLowerCase(),
      inquiryType: input.inquiryType,
      message: safeMessage,
    },
  });

  return {
    ok: true,
    mode: "database",
    message:
      "Thank you for contacting Judesblawg. Our editorial desk will review your message shortly.",
  };
}
