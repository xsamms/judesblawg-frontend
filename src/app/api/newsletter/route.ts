import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { newsletterSubscribeSchema } from "@/schemas/newsletter";
import { subscribeToNewsletter } from "@/services/newsletter.service";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsed = newsletterSubscribeSchema.safeParse(body);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message ?? "Invalid input.";
    return NextResponse.json(
      {
        error: firstIssue,
        details: z.flattenError(parsed.error),
      },
      { status: 400 }
    );
  }

  try {
    const result = await subscribeToNewsletter(parsed.data);
    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    console.error("POST /api/newsletter error:", err);
    return NextResponse.json(
      { error: "Could not complete subscription. Please try again later." },
      { status: 500 }
    );
  }
}
