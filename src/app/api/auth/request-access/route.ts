import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { escapeEmailHtml, sendTransactionalEmail } from "@/lib/email";
import { getPrismaClient } from "@/lib/prisma";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { requestAccessSchema } from "@/schemas/auth";

const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rate = checkRateLimit(
    `request-access:${ip}`,
    RATE_LIMIT_MAX,
    RATE_LIMIT_WINDOW_MS
  );
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many access requests. Please try again later." },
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

  const parsed = requestAccessSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ?? "Please complete all required fields.",
        details: z.flattenError(parsed.error),
      },
      { status: 400 }
    );
  }

  // Silently accept bot submissions caught by the honeypot field.
  if (parsed.data.website && parsed.data.website.length > 0) {
    return NextResponse.json(
      {
        ok: true,
        message: "Your access request has been submitted for editorial review.",
      },
      { status: 201 }
    );
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      {
        error:
          "Database is not configured. Access requests require a connected database.",
      },
      { status: 503 }
    );
  }

  const email = parsed.data.email.toLowerCase();

  try {
    const [existingUser, existingPending] = await Promise.all([
      prisma.adminUser.findUnique({
        where: { email },
        select: { id: true, isActive: true },
      }),
      prisma.accessRequest.findFirst({
        where: { email, status: "pending" },
        select: { id: true },
      }),
    ]);

    if (existingUser) {
      return NextResponse.json(
        {
          error:
            "An editorial account with this email already exists. Please sign in or reset your password.",
        },
        { status: 409 }
      );
    }

    if (existingPending) {
      return NextResponse.json(
        {
          error:
            "An access request for this email address is already pending review.",
        },
        { status: 409 }
      );
    }

    const created = await prisma.accessRequest.create({
      data: {
        fullName: parsed.data.fullName,
        email,
        requestedRole: parsed.data.requestedRole,
        title: parsed.data.title || null,
        reason: parsed.data.reason,
        status: "pending",
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        requestedRole: true,
        status: true,
        createdAt: true,
      },
    });

    // Best-effort notification to active Super Admins when email is configured.
    const superAdmins = await prisma.adminUser.findMany({
      where: { role: "SUPER_ADMIN", isActive: true },
      select: { email: true },
    });

    for (const superAdmin of superAdmins) {
      await sendTransactionalEmail({
        to: superAdmin.email,
        subject: `New Admin Access Request: ${created.fullName}`,
        text: `${created.fullName} (${created.email}) requested ${created.requestedRole} access on Judesblawg.\n\nReason:\n${parsed.data.reason}\n\nReview this request under Manage Staff in the admin dashboard.`,
        html: `
          <div style="font-family: Georgia, serif; color: #1a1c1c; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #1a1c1c;">
            <h1 style="color: #880004; font-size: 22px; margin: 0 0 12px;">New Access Request</h1>
            <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6;">
              <strong>${escapeEmailHtml(created.fullName)}</strong> (${escapeEmailHtml(created.email)}) requested
              <strong>${escapeEmailHtml(created.requestedRole)}</strong> access.
            </p>
            <blockquote style="font-family: sans-serif; font-size: 14px; border-left: 3px solid #880004; margin: 16px 0; padding: 8px 12px; background: #f3f3f4;">
              ${escapeEmailHtml(parsed.data.reason)}
            </blockquote>
            <p style="font-family: sans-serif; font-size: 13px; color: #5f5e5e;">
              Sign in to the admin dashboard and open <strong>Manage Staff</strong> to approve or reject this request.
            </p>
          </div>
        `,
      });
    }

    revalidatePath("/admin/staff");

    return NextResponse.json(
      {
        ok: true,
        message:
          "Your access request has been submitted. A Super Admin will review it shortly.",
        request: {
          ...created,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/auth/request-access error:", err);
    return NextResponse.json(
      { error: "Unable to submit access request. Please try again." },
      { status: 500 }
    );
  }
}
