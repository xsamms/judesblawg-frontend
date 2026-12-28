import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/admin/reset-password-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Reset Password — Admin",
  description: "Set a new password for your Judesblawg admin account.",
};

interface ResetPasswordPageProps {
  searchParams: Promise<{ token?: string }>;
}

async function ResetPasswordContent({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams;
  return <ResetPasswordForm token={token?.trim() ?? ""} />;
}

export default function ResetPasswordPage({
  searchParams,
}: ResetPasswordPageProps) {
  return (
    <main className="editorial-auth-backdrop flex min-h-screen items-center justify-center px-gutter py-section-gap">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-sm border border-gold/40 bg-surface-bright p-8 text-center font-label-caps text-label-caps text-on-surface-variant shadow-2xl">
            Loading reset form...
          </div>
        }
      >
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
