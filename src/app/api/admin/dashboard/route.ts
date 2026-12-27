import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { dashboardStatusFilterSchema } from "@/schemas/dashboard";
import { getDashboardOverviewData } from "@/services/admin.service";

export async function GET(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rawStatus = request.nextUrl.searchParams.get("status") ?? "all";
  const parsed = dashboardStatusFilterSchema.safeParse(rawStatus);
  const statusFilter = parsed.success ? parsed.data : "all";

  try {
    const data = await getDashboardOverviewData(statusFilter);
    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("GET /api/admin/dashboard error:", err);
    return NextResponse.json(
      { error: "Failed to load dashboard overview from database." },
      { status: 500 }
    );
  }
}
