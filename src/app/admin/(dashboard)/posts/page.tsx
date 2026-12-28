import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AdminPostsManager } from "@/components/admin/admin-posts-manager";
import { getCurrentAdmin } from "@/lib/auth/session";
import {
  ADMIN_POSTS_PAGE_SIZE,
  getAdminPostsList,
} from "@/services/admin.service";

export const instant = false;

export const metadata: Metadata = {
  title: "All Posts — Admin",
  description: "Browse, search, and edit all Judesblawg publications and drafts.",
};

async function AdminPostsContent() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const data = await getAdminPostsList({
    status: "all",
    limit: ADMIN_POSTS_PAGE_SIZE,
    offset: 0,
  });

  return (
    <AdminPostsManager
      initialPosts={data.posts}
      initialTotal={data.total}
      initialHasMore={data.hasMore}
      pageSize={ADMIN_POSTS_PAGE_SIZE}
    />
  );
}

export default function AdminPostsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-container-max px-margin-mobile py-8 font-label-caps text-label-caps text-on-surface-variant md:px-gutter lg:py-12">
          Loading publications...
        </div>
      }
    >
      <AdminPostsContent />
    </Suspense>
  );
}
