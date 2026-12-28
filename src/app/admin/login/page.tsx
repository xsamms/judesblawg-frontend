import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getCurrentAdmin } from "@/lib/auth/session";

export const instant = false;

export const metadata: Metadata = {
  title: "Admin Login",
  description: "Secure editorial access for authorized Judesblawg personnel.",
};

async function RedirectIfAuthenticated() {
  const admin = await getCurrentAdmin();
  if (admin) {
    redirect("/admin");
  }
  return <AdminLoginForm />;
}

export default function AdminLoginPage() {
  return (
    <main className="editorial-auth-backdrop flex min-h-screen items-center justify-center px-gutter py-section-gap">
      <Suspense fallback={<AdminLoginForm />}>
        <RedirectIfAuthenticated />
      </Suspense>
    </main>
  );
}
