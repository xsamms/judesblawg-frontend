import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import {
  resolveStaffPermissions,
  staffPermissionsSchema,
} from "@/schemas/permissions";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: Request, context: RouteContext) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { id } = await context.params;
  const prisma = getPrismaClient();
  if (!prisma) {
    return NextResponse.json(
      { error: "Database is not configured." },
      { status: 503 }
    );
  }

  const member = await prisma.adminUser.findUnique({
    where: { id },
    select: { id: true, role: true, permissions: true },
  });

  if (!member) {
    return NextResponse.json(
      { error: "Staff member not found." },
      { status: 404 }
    );
  }

  return NextResponse.json(
    { permissions: resolveStaffPermissions(member.role, member.permissions) },
    { status: 200 }
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (admin.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins may modify staff permissions." },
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

  const parsed = staffPermissionsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Invalid permissions payload.",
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

  try {
    const existing = await prisma.adminUser.findUnique({
      where: { id },
      select: { id: true, role: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Staff member not found." },
        { status: 404 }
      );
    }

    // Elevated role enforcement: only Super Admins may hold ban/suspend rights.
    const nextPermissions = {
      ...parsed.data,
      banSuspendUsers:
        existing.role === "SUPER_ADMIN" ? parsed.data.banSuspendUsers : false,
    };

    await prisma.adminUser.update({
      where: { id },
      data: { permissions: nextPermissions },
    });

    revalidatePath("/admin/staff");
    revalidatePath(`/admin/staff/${id}/permissions`);

    return NextResponse.json(
      { ok: true, permissions: nextPermissions },
      { status: 200 }
    );
  } catch (err) {
    console.error("PATCH /api/admin/staff/[id]/permissions error:", err);
    return NextResponse.json(
      { error: "Failed to save permissions." },
      { status: 500 }
    );
  }
}
