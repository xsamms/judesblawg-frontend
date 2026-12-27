import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPendingApprovalsCount } from "@/services/admin.service";

export const instant = false;

async function AuthenticatedAdminShell({
  children,
}: {
  children: ReactNode;
}) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const pendingApprovalsCount = await getPendingApprovalsCount();

  return (
    <AdminShell
      user={admin}
      pendingApprovalsCount={pendingApprovalsCount}
    >
      {children}
    </AdminShell>
  );
}

export default function AdminDashboardLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-surface font-label-caps text-label-caps text-on-surface-variant">
          Verifying admin session...
        </div>
      }
    >
      <AuthenticatedAdminShell>{children}</AuthenticatedAdminShell>
    </Suspense>
  );
}
