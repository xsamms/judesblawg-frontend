import "server-only";
import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import { getAdminEnv, isEnvAdminConfigured } from "@/config/env";
import { getPrismaClient } from "@/lib/prisma";
import type { AdminUser } from "@/schemas/auth";

export const ADMIN_SESSION_COOKIE = "judesblawg_admin_session";

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const THIRTY_DAYS_MS = 30 * ONE_DAY_MS;

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "AD";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function signEnvPayload(payloadB64: string, secret: string): string {
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

function buildCookieOptions(expiresAt: Date, rememberMe: boolean) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    // Persistent cookie for 30 days when "Remember me" is checked;
    // session cookie (clears when browser closes) otherwise, backed by a 24h DB expiry.
    ...(rememberMe ? { expires: expiresAt } : {}),
  };
}

export async function createDatabaseSession(
  userId: string,
  rememberMe: boolean
): Promise<{ token: string; expiresAt: Date }> {
  const prisma = getPrismaClient();
  if (!prisma) {
    throw new Error("DATABASE_NOT_CONFIGURED");
  }

  const token = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(token);
  const now = new Date();
  const expiresAt = new Date(
    now.getTime() + (rememberMe ? THIRTY_DAYS_MS : ONE_DAY_MS)
  );

  await Promise.all([
    prisma.adminSession.deleteMany({
      where: { userId, expiresAt: { lte: now } },
    }),
    prisma.adminSession.create({
      data: {
        tokenHash,
        userId,
        expiresAt,
      },
    }),
  ]);

  const cookieStore = await cookies();
  cookieStore.set(
    ADMIN_SESSION_COOKIE,
    token,
    buildCookieOptions(expiresAt, rememberMe)
  );

  return { token, expiresAt };
}

export async function createEnvSession(
  user: AdminUser,
  rememberMe: boolean
): Promise<void> {
  const env = getAdminEnv();
  if (!env.ADMIN_SESSION_SECRET) {
    throw new Error("ADMIN_SESSION_SECRET_MISSING");
  }

  const expiresAt = new Date(
    Date.now() + (rememberMe ? THIRTY_DAYS_MS : ONE_DAY_MS)
  );
  const payload = JSON.stringify({
    user,
    exp: expiresAt.getTime(),
  });
  const payloadB64 = Buffer.from(payload, "utf8").toString("base64url");
  const signature = signEnvPayload(payloadB64, env.ADMIN_SESSION_SECRET);
  const cookieValue = `env.${payloadB64}.${signature}`;

  const cookieStore = await cookies();
  cookieStore.set(
    ADMIN_SESSION_COOKIE,
    cookieValue,
    buildCookieOptions(expiresAt, rememberMe)
  );
}

function verifyEnvCookie(cookieValue: string): AdminUser | null {
  if (!isEnvAdminConfigured()) return null;
  const parts = cookieValue.split(".");
  if (parts.length !== 3 || parts[0] !== "env") return null;

  const [, payloadB64, signature] = parts;
  const env = getAdminEnv();
  const expectedSig = signEnvPayload(
    payloadB64,
    env.ADMIN_SESSION_SECRET as string
  );

  const sigBuf = Buffer.from(signature);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as { user: AdminUser; exp: number };

    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed.user;
  } catch {
    return null;
  }
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;

  if (token.startsWith("env.")) {
    return verifyEnvCookie(token);
  }

  const prisma = getPrismaClient();
  if (!prisma) return null;

  try {
    const tokenHash = hashToken(token);
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!session) {
      return null;
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      await prisma.adminSession
        .delete({ where: { id: session.id } })
        .catch(() => undefined);
      return null;
    }

    if (!session.user.isActive) {
      return null;
    }

    return {
      id: session.user.id,
      email: session.user.email,
      fullName: session.user.fullName,
      initials: session.user.initials || getInitials(session.user.fullName),
      role: session.user.role,
    };
  } catch (err) {
    console.error("getCurrentAdmin error:", err);
    return null;
  }
}

export async function destroyAdminSession(): Promise<void> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;

  if (token && !token.startsWith("env.")) {
    const prisma = getPrismaClient();
    if (prisma) {
      try {
        await prisma.adminSession.deleteMany({
          where: { tokenHash: hashToken(token) },
        });
      } catch (err) {
        console.error("destroyAdminSession error:", err);
      }
    }
  }

  cookieStore.delete(ADMIN_SESSION_COOKIE);
}

export { getInitials };
