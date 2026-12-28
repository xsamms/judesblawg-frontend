import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth/password";
import { getCurrentAdmin, getInitials } from "@/lib/auth/session";
import { escapeEmailHtml, sendTransactionalEmail } from "@/lib/email";
import { getPrismaClient } from "@/lib/prisma";
import { reviewAccessRequestSchema } from "@/schemas/auth";

interface RouteContext {
  params: Promise<{ id: string }>;
}

const uuidSchema = z.uuid();

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (admin.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins may review access requests." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!uuidSchema.safeParse(id).success) {
    return NextResponse.json(
      { error: "Invalid access request ID." },
      { status: 400 }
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

  const parsed = reviewAccessRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Please review the form.",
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

  const data = parsed.data;
  const reviewerExists = uuidSchema.safeParse(admin.id).success
    ? await prisma.adminUser.findUnique({
        where: { id: admin.id },
        select: { id: true },
      })
    : null;

  try {
    const existing = await prisma.accessRequest.findUnique({
      where: { id },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Access request not found." },
        { status: 404 }
      );
    }

    if (existing.status !== "pending") {
      return NextResponse.json(
        { error: "This access request has already been reviewed." },
        { status: 409 }
      );
    }

    if (data.action === "reject") {
      const updated = await prisma.accessRequest.update({
        where: { id },
        data: {
          status: "rejected",
          reviewNote: data.reviewNote || null,
          reviewedById: reviewerExists?.id ?? null,
          reviewedAt: new Date(),
        },
        select: {
          id: true,
          status: true,
          reviewedAt: true,
        },
      });

      revalidatePath("/admin");
      revalidatePath("/admin/staff");

      return NextResponse.json(
        {
          ok: true,
          request: {
            ...updated,
            reviewedAt: updated.reviewedAt?.toISOString() ?? null,
          },
          message: `Rejected access request from ${existing.fullName}.`,
        },
        { status: 200 }
      );
    }

    const emailConflict = await prisma.adminUser.findUnique({
      where: { email: existing.email.toLowerCase() },
      select: { id: true },
    });

    if (emailConflict) {
      return NextResponse.json(
        {
          error:
            "A staff account with this email already exists. Reject this request or edit the existing staff record.",
        },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(data.temporaryPassword);

    const { updatedRequest, createdUser } = await prisma.$transaction(
      async (tx) => {
        const user = await tx.adminUser.create({
          data: {
            email: existing.email.toLowerCase(),
            passwordHash,
            fullName: existing.fullName,
            initials: getInitials(existing.fullName),
            title: existing.title || null,
            role: data.role,
            isActive: true,
          },
          select: {
            id: true,
            email: true,
            fullName: true,
            initials: true,
            title: true,
            avatarUrl: true,
            role: true,
            isActive: true,
            lastLoginAt: true,
          },
        });

        const req = await tx.accessRequest.update({
          where: { id },
          data: {
            status: "approved",
            reviewNote: data.reviewNote || null,
            reviewedById: reviewerExists?.id ?? null,
            reviewedAt: new Date(),
          },
          select: {
            id: true,
            status: true,
            reviewedAt: true,
          },
        });

        return { updatedRequest: req, createdUser: user };
      }
    );

    const emailResult = await sendTransactionalEmail({
      to: createdUser.email,
      subject: "Your Judesblawg Editorial Account Is Ready",
      text: `Hello ${createdUser.fullName},\n\nYour request for editorial access on Judesblawg has been approved with role ${createdUser.role}.\n\nPlease contact the Chief Editor to obtain your temporary sign-in credentials if they were not provided separately.`,
      html: `
        <div style="font-family: Georgia, serif; color: #1a1c1c; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #1a1c1c;">
          <h1 style="color: #880004; font-size: 22px; margin: 0 0 12px;">Access Approved</h1>
          <p style="font-family: sans-serif; font-size: 14px; line-height: 1.6;">
            Hello ${escapeEmailHtml(createdUser.fullName)}, your request for editorial access on Judesblawg has been approved as <strong>${escapeEmailHtml(createdUser.role)}</strong>.
          </p>
          <p style="font-family: sans-serif; font-size: 13px; color: #5f5e5e;">
            For security, temporary passwords are not sent by email. Please contact the Chief Editor for your temporary password and change it after signing in via Forgot Password.
          </p>
        </div>
      `,
    });

    revalidatePath("/admin");
    revalidatePath("/admin/staff");

    return NextResponse.json(
      {
        ok: true,
        request: {
          ...updatedRequest,
          reviewedAt: updatedRequest.reviewedAt?.toISOString() ?? null,
        },
        member: {
          ...createdUser,
          lastLoginAt: createdUser.lastLoginAt?.toISOString() ?? null,
        },
        emailSent: emailResult.sent,
        message: `Approved ${createdUser.fullName} and created their ${createdUser.role} account. Share the temporary password with them securely.`,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("PATCH /api/admin/access-requests/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to review access request." },
      { status: 500 }
    );
  }
}
