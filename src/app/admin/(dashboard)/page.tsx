import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardOverview } from "@/components/admin/dashboard-overview";
import { AdminDashboardSkeleton } from "@/components/ui/skeletons";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getDashboardOverviewData } from "@/services/admin.service";

export const instant = false;

export const metadata: Metadata = {
  title: "Editorial Overview — Admin",
  description: "Manage Judesblawg publications, approvals, and staff workflows.",
};

async function DashboardContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const data = await getDashboardOverviewData("all");
  return <DashboardOverview initialData={data} />;
}

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminDashboardSkeleton />}>
      <DashboardContent />
    </Suspense>
  );
}
