import { NextRequest, NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import {
  APPROVALS_PAGE_SIZE,
  getPendingApprovalsData,
} from "@/services/admin.service";

export async function GET(request: NextRequest) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rawPage = request.nextUrl.searchParams.get("page");
  const parsedPage = rawPage ? Number.parseInt(rawPage, 10) : 1;
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1;

  try {
    const data = await getPendingApprovalsData(page, APPROVALS_PAGE_SIZE);
    return NextResponse.json(data, { status: 200 });
  } catch (err) {
    console.error("GET /api/admin/approvals error:", err);
    return NextResponse.json(
      { error: "Failed to load pending approvals." },
      { status: 500 }
    );
  }
}
