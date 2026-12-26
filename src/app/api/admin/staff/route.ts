import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { hashPassword } from "@/lib/auth/password";
import { getCurrentAdmin, getInitials } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { createStaffSchema } from "@/schemas/staff";
import { getStaffDirectory, STAFF_PAGE_SIZE } from "@/services/staff.service";

export async function GET(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rawLimit = request.nextUrl.searchParams.get("limit");
  const rawOffset = request.nextUrl.searchParams.get("offset");
  const limit = rawLimit ? Number.parseInt(rawLimit, 10) : STAFF_PAGE_SIZE;
  const offset = rawOffset ? Number.parseInt(rawOffset, 10) : 0;

  try {
    const data = await getStaffDirectory(
      Number.isFinite(limit) ? limit : STAFF_PAGE_SIZE,
      Number.isFinite(offset) ? offset : 0
    );
    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("GET /api/admin/staff error:", err);
    return NextResponse.json(
      { error: "Failed to load staff directory." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (admin.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins may add staff members." },
      { status: 403 }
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

  const parsed = createStaffSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: parsed.error.issues[0]?.message ?? "Please check the form.",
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
          "Database is not configured. Set DATABASE_URL to manage staff accounts.",
      },
      { status: 503 }
    );
  }

  const email = parsed.data.email.toLowerCase();
  const passwordHash = await hashPassword(parsed.data.password);

  try {
    const created = await prisma.adminUser.create({
      data: {
        email,
        passwordHash,
        fullName: parsed.data.fullName,
        initials: getInitials(parsed.data.fullName),
        title: parsed.data.title || null,
        role: parsed.data.role,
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

    revalidatePath("/admin");
    revalidatePath("/admin/staff");

    return NextResponse.json(
      {
        ok: true,
        member: {
          ...created,
          lastLoginAt: created.lastLoginAt
            ? created.lastLoginAt.toISOString()
            : null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      (err as { code?: unknown }).code === "P2002"
    ) {
      return NextResponse.json(
        { error: "A staff account with that email already exists." },
        { status: 409 }
      );
    }
    console.error("POST /api/admin/staff error:", err);
    return NextResponse.json(
      { error: "Failed to create staff member." },
      { status: 500 }
    );
  }
}
