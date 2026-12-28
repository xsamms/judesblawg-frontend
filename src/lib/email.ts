import "server-only";
import { getEmailEnv, isEmailConfigured } from "@/config/env";

interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export interface SendEmailResult {
  sent: boolean;
  reason?: "not_configured" | "provider_error";
}

/**
 * Sends transactional email via Resend REST API when RESEND_API_KEY and
 * EMAIL_FROM are configured. Gracefully reports when email is not set up.
 */
export async function sendTransactionalEmail(
  input: SendEmailInput
): Promise<SendEmailResult> {
  if (!isEmailConfigured()) {
    return { sent: false, reason: "not_configured" };
  }

  const { RESEND_API_KEY, EMAIL_FROM } = getEmailEnv();

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: EMAIL_FROM,
        to: [input.to],
        subject: input.subject,
        html: input.html,
        text: input.text,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      console.error(
        `Email delivery failed (${response.status}):`,
        errorText.slice(0, 300)
      );
      return { sent: false, reason: "provider_error" };
    }

    return { sent: true };
  } catch (err) {
    console.error("Email delivery network error:", err);
    return { sent: false, reason: "provider_error" };
  }
}

export function escapeEmailHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
