import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { StaffPermissionsForm } from "@/components/admin/staff-permissions-form";
import { SEED_STAFF_MEMBERS } from "@/data/seed-admin";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { resolveStaffPermissions } from "@/schemas/permissions";

export const instant = false;

export const metadata: Metadata = {
  title: "Staff Permissions — Admin",
  description: "Configure granular editorial and user permissions for staff.",
};

interface PermissionsPageProps {
  params: Promise<{ id: string }>;
}

const ROLE_DISPLAY_TITLE = {
  SUPER_ADMIN: "Chief Editor",
  EDITOR: "Senior Editor",
  CONTRIBUTOR: "Contributor",
} as const;

const uuidSchema = z.uuid();

async function PermissionsContent({ params }: PermissionsPageProps) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const { id } = await params;

  const prisma = getPrismaClient();
  let target: {
    id: string;
    fullName: string;
    initials: string;
    title: string;
    avatarUrl: string | null;
    role: "SUPER_ADMIN" | "EDITOR" | "CONTRIBUTOR";
    permissions: ReturnType<typeof resolveStaffPermissions>;
  } | null = null;

  if (prisma) {
    if (!uuidSchema.safeParse(id).success) {
      notFound();
    }

    const row = await prisma.adminUser.findUnique({
      where: { id },
      select: {
        id: true,
        fullName: true,
        initials: true,
        title: true,
        avatarUrl: true,
        role: true,
        permissions: true,
      },
    });
    if (row) {
      target = {
        id: row.id,
        fullName: row.fullName,
        initials: row.initials,
        title: row.title?.trim() || ROLE_DISPLAY_TITLE[row.role],
        avatarUrl: row.avatarUrl,
        role: row.role,
        permissions: resolveStaffPermissions(row.role, row.permissions),
      };
    }
  } else {
    const seed = SEED_STAFF_MEMBERS.find((member) => member.id === id);
    if (seed) {
      target = {
        id: seed.id,
        fullName: seed.fullName,
        initials: seed.initials,
        title: seed.title,
        avatarUrl: seed.avatarUrl,
        role: seed.role,
        permissions: resolveStaffPermissions(seed.role, null),
      };
    }
  }

  if (!target) {
    notFound();
  }

  return (
    <StaffPermissionsForm
      member={target}
      canEdit={admin.role === "SUPER_ADMIN"}
    />
  );
}

export default function StaffPermissionsPage({ params }: PermissionsPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-container-max px-gutter py-12 font-label-caps text-label-caps text-on-surface-variant">
          Loading staff permissions...
        </div>
      }
    >
      <PermissionsContent params={params} />
    </Suspense>
  );
}
