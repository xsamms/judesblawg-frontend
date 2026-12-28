import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth/password";
import { getPrismaClient } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { resetPasswordSchema } from "@/schemas/auth";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 10;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export async function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get("token")?.trim() ?? "";
  if (token.length < 16) {
    return NextResponse.json({ valid: false }, { status: 200 });
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { valid: false, error: "Database is not configured." },
      { status: 503 }
    );
  }

  try {
    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash: hashToken(token) },
      select: {
        expiresAt: true,
        usedAt: true,
        user: { select: { isActive: true } },
      },
    });

    const valid = Boolean(
      record &&
        !record.usedAt &&
        record.expiresAt.getTime() > Date.now() &&
        record.user.isActive
    );

    return NextResponse.json({ valid }, { status: 200 });
  } catch (err) {
    console.error("GET /api/auth/reset-password error:", err);
    return NextResponse.json({ valid: false }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(
    `reset-password:${ip}`,
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please try again later." },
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

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Please review your new password.",
        details: z.flattenError(parsed.error),
      },
      { status: 400 }
    );
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const tokenHash = hashToken(parsed.data.token);
  const now = new Date();

  try {
    const newPasswordHash = await hashPassword(parsed.data.password);

    const outcome = await prisma.$transaction(async (tx) => {
      const record = await tx.passwordResetToken.findUnique({
        where: { tokenHash },
        include: { user: { select: { id: true, isActive: true } } },
      });

      if (
        !record ||
        record.usedAt !== null ||
        record.expiresAt.getTime() <= now.getTime() ||
        !record.user.isActive
      ) {
        return { ok: false as const };
      }

      // Guard against concurrent replay using conditional updateMany.
      const consumed = await tx.passwordResetToken.updateMany({
        where: {
          id: record.id,
          usedAt: null,
          expiresAt: { gt: now },
        },
        data: { usedAt: now },
      });

      if (consumed.count !== 1) {
        return { ok: false as const };
      }

      await tx.adminUser.update({
        where: { id: record.user.id },
        data: { passwordHash: newPasswordHash },
      });

      // Revoke all active sessions so old compromised sessions cannot continue.
      await tx.adminSession.deleteMany({
        where: { userId: record.user.id },
      });

      // Clean up any other unused reset tokens for this user.
      await tx.passwordResetToken.deleteMany({
        where: {
          userId: record.user.id,
          id: { not: record.id },
        },
      });

      return { ok: true as const };
    });

    if (!outcome.ok) {
      return NextResponse.json(
        {
          error:
            "This password reset link is invalid or has expired. Please request a new one.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        message:
          "Your password has been updated and all previous sessions were signed out. You may now log in.",
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("POST /api/auth/reset-password error:", err);
    return NextResponse.json(
      { error: "Failed to reset password. Please try again." },
      { status: 500 }
    );
  }
}
