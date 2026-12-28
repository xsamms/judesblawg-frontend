import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getPublicEnv } from "@/config/env";
import { escapeEmailHtml, sendTransactionalEmail } from "@/lib/email";
import { getPrismaClient } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { forgotPasswordSchema } from "@/schemas/auth";

const ONE_HOUR_MS = 60 * 60 * 1000;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

const GENERIC_SUCCESS_MESSAGE =
  "If an active account matches that email address, a password reset link has been generated. It will expire in 1 hour.";

function getBaseUrl(request: NextRequest): string {
  const configured = getPublicEnv().NEXT_PUBLIC_SITE_URL;
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  return request.nextUrl.origin.replace(/\/+$/, "");
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(
    `forgot-password:${ip}`,
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many reset requests. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = forgotPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Please enter a valid email address.",
        details: z.flattenError(parsed.error),
      },
      { status: 400 }
    );
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      {
        error:
          "Database is not configured. Password resets require a connected database.",
      },
      { status: 503 }
    );
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const user = await prisma.adminUser.findUnique({
      where: { email },
      select: { id: true, email: true, fullName: true, isActive: true },
    });

    // Always return the same generic success message to prevent email enumeration.
    if (!user || !user.isActive) {
      return NextResponse.json(
        { ok: true, message: GENERIC_SUCCESS_MESSAGE },
        { status: 200 }
      );
    }

    const token = randomBytes(32).toString("base64url");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const expiresAt = new Date(Date.now() + ONE_HOUR_MS);

    await prisma.$transaction([
      // Invalidate any prior unused reset tokens for this account.
      prisma.passwordResetToken.deleteMany({
        where: {
          userId: user.id,
          usedAt: null,
        },
      }),
      prisma.passwordResetToken.create({
        data: {
          tokenHash,
          userId: user.id,
          expiresAt,
        },
      }),
    ]);

    const resetUrl = `${getBaseUrl(request)}/admin/reset-password?token=${encodeURIComponent(token)}`;
    const safeName = escapeEmailHtml(user.fullName);
    const safeUrl = escapeEmailHtml(resetUrl);

    const emailResult = await sendTransactionalEmail({
      to: user.email,
      subject: "Reset Your Judesblawg Admin Password",
      text: `Hello ${user.fullName},\n\nWe received a request to reset your Judesblawg admin password. Use the link below within 1 hour to choose a new password:\n\n${resetUrl}\n\nIf you did not request this, you can safely ignore this email.`,
      html: `
        <div style="font-family: Georgia, serif; color: #1a1c1c; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #1a1c1c;">
          <h1 style="color: #880004; font-size: 24px; margin: 0 0 16px;">Judesblawg</h1>
          <p style="font-family: sans-serif; font-size: 15px; line-height: 1.6;">Hello ${safeName},</p>
          <p style="font-family: sans-serif; font-size: 15px; line-height: 1.6;">We received a request to reset your admin password. Click the button below within <strong>1 hour</strong> to set a new password:</p>
          <p style="margin: 24px 0;">
            <a href="${safeUrl}" style="display: inline-block; background: #b20d0d; color: #ffffff; text-decoration: none; font-family: sans-serif; font-size: 13px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; padding: 12px 24px;">Reset Password</a>
          </p>
          <p style="font-family: sans-serif; font-size: 13px; color: #5f5e5e; line-height: 1.5;">If the button doesn't work, copy and paste this link into your browser:<br />${safeUrl}</p>
          <p style="font-family: sans-serif; font-size: 13px; color: #5f5e5e;">If you did not request this reset, you can safely ignore this message.</p>
        </div>
      `,
    });

    if (!emailResult.sent && process.env.NODE_ENV !== "production") {
      console.info(
        `[Password Reset — Email not configured] Reset link for ${user.email}: ${resetUrl}`
      );
      return NextResponse.json(
        {
          ok: true,
          message:
            "Password reset link generated. Because email delivery is not configured in this environment, use the link below to reset your password.",
          devResetUrl: resetUrl,
          emailSent: false,
        },
        { status: 200 }
      );
    }

    if (!emailResult.sent) {
      console.warn(
        `Password reset token created for ${user.email}, but email delivery failed or is not configured (${emailResult.reason}).`
      );
    }

    return NextResponse.json(
      {
        ok: true,
        message: GENERIC_SUCCESS_MESSAGE,
        emailSent: emailResult.sent,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("POST /api/auth/forgot-password error:", err);
    return NextResponse.json(
      { error: "Unable to process password reset request. Please try again." },
      { status: 500 }
    );
  }
}
