import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CreatePostForm } from "@/components/admin/create-post-form";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getCategories } from "@/services/posts.service";

export const metadata: Metadata = {
  title: "Draft Publication — Admin",
  description: "Author an official legal insight or editorial on Judesblawg.",
};

async function CreatePostContent() {
  const [admin, categories] = await Promise.all([
    getCurrentAdmin(),
    getCategories(),
  ]);

  if (!admin) {
    redirect("/admin/login");
  }

  return <CreatePostForm categories={categories} userRole={admin.role} />;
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
