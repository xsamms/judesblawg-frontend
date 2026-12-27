import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { DashboardOverview } from "@/components/admin/dashboard-overview";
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
    <Suspense
      fallback={
        <div className="mx-auto max-w-container-max px-margin-mobile py-8 font-label-caps text-label-caps text-on-surface-variant md:px-gutter lg:py-12">
          Loading editorial overview...
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
