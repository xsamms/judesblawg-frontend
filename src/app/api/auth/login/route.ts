import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdminEnv, isEnvAdminConfigured } from "@/config/env";
import { safeCompareStrings, verifyPassword } from "@/lib/auth/password";
import {
  createDatabaseSession,
  createEnvSession,
  getInitials,
} from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { adminLoginSchema } from "@/schemas/auth";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = adminLoginSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue =
      parsed.error.issues[0]?.message ?? "Please check your credentials.";
    return NextResponse.json(
      { error: firstIssue, details: z.flattenError(parsed.error) },
      { status: 400 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const { password, rememberMe } = parsed.data;

  const prisma = getPrismaClient();
  if (prisma) {
    try {
      const user = await prisma.adminUser.findUnique({
        where: { email },
      });

      if (!user || !user.isActive) {
        return NextResponse.json(
          { error: "Invalid email address or password." },
          { status: 401 }
        );
      }

      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        return NextResponse.json(
          { error: "Invalid email address or password." },
          { status: 401 }
        );
      }

      await Promise.all([
        createDatabaseSession(user.id, rememberMe),
        prisma.adminUser.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        }),
      ]);

      return NextResponse.json(
        {
          ok: true,
          mode: "database",
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
            initials: user.initials || getInitials(user.fullName),
            role: user.role,
          },
        },
        { status: 200 }
      );
    } catch (err) {
      console.error("POST /api/auth/login DB error:", err);
      return NextResponse.json(
        { error: "Authentication service unavailable. Please try again." },
        { status: 500 }
      );
    }
  }

  // Optional env-only authentication before DATABASE_URL is provisioned.
  if (!isEnvAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Admin auth is not configured. Set DATABASE_URL (and seed an AdminUser) or set ADMIN_EMAIL, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET in .env.local.",
      },
      { status: 503 }
    );
  }

  const env = getAdminEnv();
  const emailMatches = safeCompareStrings(
    email,
    (env.ADMIN_EMAIL as string).toLowerCase()
  );
  const passwordMatches = safeCompareStrings(
    password,
    env.ADMIN_PASSWORD as string
  );

  if (!emailMatches || !passwordMatches) {
    return NextResponse.json(
      { error: "Invalid email address or password." },
      { status: 401 }
    );
  }

  const user = {
    id: "env-admin",
    email: (env.ADMIN_EMAIL as string).toLowerCase(),
    fullName: env.ADMIN_NAME,
    initials: getInitials(env.ADMIN_NAME),
    role: "SUPER_ADMIN" as const,
  };

  await createEnvSession(user, rememberMe);

  return NextResponse.json({ ok: true, mode: "env", user }, { status: 200 });
}
