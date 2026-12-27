import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CreatePostForm } from "@/components/admin/create-post-form";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { resolveStaffPermissions } from "@/schemas/permissions";
import { getCategories } from "@/services/posts.service";

export const instant = false;

export const metadata: Metadata = {
  title: "Draft Publication — Admin",
  description: "Author an official legal insight or editorial on Judesblawg.",
};

async function CreatePostContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const prisma = getPrismaClient();
  const [categories, dbUser] = await Promise.all([
    getCategories(),
    prisma
      ? prisma.adminUser.findUnique({
          where: { id: admin.id },
          select: { role: true, permissions: true },
        })
      : Promise.resolve(null),
  ]);

  const permissions = dbUser
    ? resolveStaffPermissions(dbUser.role, dbUser.permissions)
    : resolveStaffPermissions(admin.role, null);

  return (
    <CreatePostForm
      categories={categories}
      defaultAuthorName={admin.fullName}
      canPublishDirectly={permissions.publishArticles}
    />
  );
}

export default function AdminCreatePostPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-container-max p-gutter font-label-caps text-label-caps text-on-surface-variant lg:p-10">
          Loading composer...
        </div>
      }
    >
      <CreatePostContent />
    </Suspense>
  );
}
