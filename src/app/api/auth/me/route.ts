import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth/session";

export async function GET() {
  const user = await getCurrentAdmin();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  return NextResponse.json({ user }, { status: 200 });
}
