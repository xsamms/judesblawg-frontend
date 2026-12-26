import "server-only";
import { SEED_STAFF_MEMBERS } from "@/data/seed-admin";
import { getPrismaClient } from "@/lib/prisma";
import type { StaffListResponse, StaffMember } from "@/schemas/staff";

export const STAFF_PAGE_SIZE = 10;

const ROLE_DISPLAY_TITLE: Record<StaffMember["role"], string> = {
  SUPER_ADMIN: "Chief Editor",
  EDITOR: "Senior Editor",
  CONTRIBUTOR: "Contributor",
};

export function formatLastLogin(isoDate: string | null): string {
  if (!isoDate) return "Never logged in";
  const date = new Date(isoDate);
  const datePart = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    year: "numeric",
  }).format(date);
  const timePart = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
  return `${datePart} - ${timePart}`;
}

export function getDisplayTitle(member: Pick<StaffMember, "title" | "role">): string {
  return member.title?.trim() || ROLE_DISPLAY_TITLE[member.role];
}

export async function getStaffDirectory(
  limit = STAFF_PAGE_SIZE,
  offset = 0
): Promise<StaffListResponse> {
  const safeLimit = Math.min(50, Math.max(1, limit));
  const safeOffset = Math.max(0, offset);
  const prisma = getPrismaClient();

  if (!prisma) {
    return {
      staff: SEED_STAFF_MEMBERS.slice(safeOffset, safeOffset + safeLimit),
      total: SEED_STAFF_MEMBERS.length,
      hasMore: safeOffset + safeLimit < SEED_STAFF_MEMBERS.length,
      source: "seed",
    };
  }

  try {
    const [rows, total] = await Promise.all([
      prisma.adminUser.findMany({
        orderBy: [{ isActive: "desc" }, { createdAt: "desc" }],
        skip: safeOffset,
        take: safeLimit,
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
      }),
      prisma.adminUser.count(),
    ]);

    return {
      staff: rows.map((row) => ({
        id: row.id,
        email: row.email,
        fullName: row.fullName,
        initials: row.initials,
        title: row.title,
        avatarUrl: row.avatarUrl,
        role: row.role,
        isActive: row.isActive,
        lastLoginAt: row.lastLoginAt ? row.lastLoginAt.toISOString() : null,
      })),
      total,
      hasMore: safeOffset + rows.length < total,
      source: "database",
    };
  } catch (err) {
    console.error("Prisma getStaffDirectory fallback:", err);
    return {
      staff: SEED_STAFF_MEMBERS,
      total: SEED_STAFF_MEMBERS.length,
      hasMore: false,
      source: "seed",
    };
  }
}
