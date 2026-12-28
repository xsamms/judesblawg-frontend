import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getAccessRequests } from "@/services/access-requests.service";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (admin.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "Only Super Admins may view access requests." },
      { status: 403 }
    );
  }

  const requests = await getAccessRequests();
  return NextResponse.json({ requests }, { status: 200 });
}
