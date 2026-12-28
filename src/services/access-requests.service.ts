import "server-only";
import { getPrismaClient } from "@/lib/prisma";
import type { AccessRequestItem } from "@/schemas/auth";

export async function getAccessRequests(): Promise<AccessRequestItem[]> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return [];
  }

  try {
    const rows = await prisma.accessRequest.findMany({
      orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      take: 50,
      include: {
        reviewedBy: {
          select: { fullName: true },
        },
      },
    });

    return rows.map((row) => ({
      id: row.id,
      fullName: row.fullName,
      email: row.email,
      requestedRole: row.requestedRole,
      title: row.title,
      reason: row.reason,
      status: row.status,
      reviewNote: row.reviewNote,
      reviewedByName: row.reviewedBy?.fullName ?? null,
      reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
      createdAt: row.createdAt.toISOString(),
    }));
  } catch (err) {
    console.error("getAccessRequests error:", err);
    return [];
  }
}

export async function getPendingAccessRequestsCount(): Promise<number> {
  const prisma = getPrismaClient();
  if (!prisma) {
    return 0;
  }

  try {
    return await prisma.accessRequest.count({
      where: { status: "pending" },
    });
  } catch (err) {
    console.error("getPendingAccessRequestsCount error:", err);
    return 0;
  }
}
