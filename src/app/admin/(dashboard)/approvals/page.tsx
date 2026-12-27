import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { ApprovalsQueue } from "@/components/admin/approvals-queue";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPendingApprovalsData } from "@/services/admin.service";

export const instant = false;

export const metadata: Metadata = {
  title: "Pending Approvals — Admin",
  description: "Review and authorize draft submissions for publication.",
};

async function ApprovalsContent() {
  const [admin, initialData] = await Promise.all([
    getCurrentAdmin(),
    getPendingApprovalsData(1),
  ]);

  if (!admin) {
    redirect("/admin/login");
  }

  return <ApprovalsQueue initialData={initialData} userRole={admin.role} />;
}

export default function AdminApprovalsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-container-max p-gutter font-label-caps text-label-caps text-on-surface-variant lg:p-[48px]">
          Loading review queue...
        </div>
      }
    >
      <ApprovalsContent />
    </Suspense>
  );
}
