import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CategoriesManager } from "@/components/admin/categories-manager";
import { getCurrentAdmin } from "@/lib/auth/session";
import {
  canAdminManageCategories,
  getAdminCategories,
} from "@/services/categories.service";

export const instant = false;

export const metadata: Metadata = {
  title: "Category Management — Admin",
  description:
    "Organize and maintain the structural taxonomy of legal insights.",
};

async function CategoriesContent() {
  const [admin, initialData] = await Promise.all([
    getCurrentAdmin(),
    getAdminCategories(),
  ]);

  if (!admin) {
    redirect("/admin/login");
  }

  const canManage = await canAdminManageCategories(admin);

  return <CategoriesManager initialData={initialData} canManage={canManage} />;
}

export default function AdminCategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-container-max px-margin-mobile py-12 font-label-caps text-label-caps text-on-surface-variant md:px-gutter">
          Loading categories...
        </div>
      }
    >
      <CategoriesContent />
    </Suspense>
  );
}
