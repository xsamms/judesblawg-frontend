import type { Metadata } from "next";
import { DashboardOverview } from "@/components/admin/dashboard-overview";
import { getDashboardOverviewData } from "@/services/admin.service";

export const metadata: Metadata = {
  title: "Editorial Overview — Admin",
  description: "Manage Judesblawg publications, approvals, and staff workflows.",
};

export default async function AdminDashboardPage() {
  const data = await getDashboardOverviewData();
  return <DashboardOverview data={data} />;
}
