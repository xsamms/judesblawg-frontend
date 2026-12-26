import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth/password";
import { getCurrentAdmin, getInitials } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { updateStaffSchema } from "@/schemas/staff";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (admin.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins may update staff permissions." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  if (!id || id.length > 100) {
    return NextResponse.json({ error: "Invalid staff ID." }, { status: 400 });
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

  const parsed = updateStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid staff update.",
        details: z.flattenError(parsed.error),
      },
      { status: 400 }
    );
  }

  if (parsed.data.isActive === false && id === admin.id) {
    return NextResponse.json(
      { error: "You cannot deactivate your own active account." },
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

  try {
    const existing = await prisma.adminUser.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Staff member not found." },
        { status: 404 }
      );
    }

    const updateData: {
      fullName?: string;
      initials?: string;
      role?: "SUPER_ADMIN" | "EDITOR" | "CONTRIBUTOR";
      title?: string | null;
      isActive?: boolean;
      passwordHash?: string;
    } = {};

    if (parsed.data.fullName !== undefined) {
      updateData.fullName = parsed.data.fullName;
      updateData.initials = getInitials(parsed.data.fullName);
    }
    if (parsed.data.role !== undefined) updateData.role = parsed.data.role;
    if (parsed.data.title !== undefined) updateData.title = parsed.data.title;
    if (parsed.data.isActive !== undefined) {
      updateData.isActive = parsed.data.isActive;
    }
    if (parsed.data.newPassword) {
      updateData.passwordHash = await hashPassword(parsed.data.newPassword);
    }

    const updated = await prisma.adminUser.update({
      where: { id },
      data: updateData,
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

    // Immediately revoke sessions if the staff member is deactivated.
    if (parsed.data.isActive === false) {
      await prisma.adminSession.deleteMany({ where: { userId: id } });
    }

    revalidatePath("/admin");
    revalidatePath("/admin/staff");

    return NextResponse.json(
      {
        ok: true,
        member: {
          ...updated,
          lastLoginAt: updated.lastLoginAt
            ? updated.lastLoginAt.toISOString()
            : null,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("PATCH /api/admin/staff/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update staff member." },
      { status: 500 }
    );
  }
}
