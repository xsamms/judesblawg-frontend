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
    <main className="flex min-h-screen items-center justify-center bg-surface px-gutter py-section-gap">
      <Suspense
        fallback={
          <div className="w-full max-w-md border border-on-surface bg-surface-container-lowest p-8 text-center font-label-caps text-label-caps text-on-surface-variant">
            Loading reset form...
          </div>
        }
      >
        <ResetPasswordContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
