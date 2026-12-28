import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { StaffDirectory } from "@/components/admin/staff-directory";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getAccessRequests } from "@/services/access-requests.service";
import { getStaffDirectory, STAFF_PAGE_SIZE } from "@/services/staff.service";

export const instant = false;

export const metadata: Metadata = {
  title: "Manage Staff — Admin",
  description:
    "Manage administrative and editorial personnel access levels and permissions.",
};

async function StaffContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const [initialData, accessRequests] = await Promise.all([
    getStaffDirectory(STAFF_PAGE_SIZE, 0),
    admin.role === "SUPER_ADMIN" ? getAccessRequests() : Promise.resolve([]),
  ]);

  return (
    <StaffDirectory
      initialData={initialData}
      initialAccessRequests={accessRequests}
      currentUserId={admin.id}
      currentUserRole={admin.role}
      pageSize={STAFF_PAGE_SIZE}
    />
  );
}

export default function AdminStaffPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-container-max px-gutter py-12 font-label-caps text-label-caps text-on-surface-variant">
          Loading staff directory...
        </div>
      }
    >
      <StaffContent />
    </Suspense>
  );
}
