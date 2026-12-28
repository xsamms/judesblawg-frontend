import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/admin/forgot-password-form";

export const instant = false;

export const metadata: Metadata = {
  title: "Forgot Password — Admin",
  description: "Request a secure password reset link for your Judesblawg admin account.",
};

export default function ForgotPasswordPage() {
  return (
    <main className="editorial-auth-backdrop flex min-h-screen items-center justify-center px-gutter py-section-gap">
      <ForgotPasswordForm />
    </main>
  );
}
