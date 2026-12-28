import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { z } from "zod";
import { CreatePostForm } from "@/components/admin/create-post-form";
import { getCurrentAdmin } from "@/lib/auth/session";
import { getPrismaClient } from "@/lib/prisma";
import { resolveStaffPermissions } from "@/schemas/permissions";
import { getCategories } from "@/services/posts.service";

export const instant = false;

export const metadata: Metadata = {
  title: "Edit Publication — Admin",
  description: "Edit an existing legal insight or draft on Judesblawg.",
};

interface EditPostPageProps {
  params: Promise<{ id: string }>;
}

const uuidSchema = z.uuid();

async function EditPostContent({ params }: EditPostPageProps) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const { id } = await params;
  if (!uuidSchema.safeParse(id).success) {
    notFound();
  }

  const prisma = getPrismaClient();
  if (!prisma) {
    notFound();
  }

  const [post, categories, dbUser] = await Promise.all([
    prisma.post.findUnique({ where: { id } }),
    getCategories(),
    prisma.adminUser.findUnique({
      where: { id: admin.id },
      select: { role: true, permissions: true },
    }),
  ]);

  if (!post) {
    notFound();
  }

  const permissions = dbUser
    ? resolveStaffPermissions(dbUser.role, dbUser.permissions)
    : resolveStaffPermissions(admin.role, null);

  return (
    <CreatePostForm
      categories={categories}
      defaultAuthorName={admin.fullName}
      canPublishDirectly={permissions.publishArticles}
      canDelete={permissions.deleteContent}
      initialPost={{
        id: post.id,
        title: post.title,
        slug: post.slug,
        authorName: post.authorName,
        excerpt: post.excerpt,
        content: post.content,
        categoryId: post.categoryId,
        tags: post.tags,
        coverImageUrl: post.coverImageUrl,
        coverImageAlt: post.coverImageAlt,
        cloudinaryPublicId: post.cloudinaryPublicId,
        mediaType: post.mediaType,
        isFeatured: post.isFeatured,
        publishedAt: post.publishedAt.toISOString(),
      }}
    />
  );
}

export default function AdminEditPostPage({ params }: EditPostPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-container-max p-gutter font-label-caps text-label-caps text-on-surface-variant lg:p-10">
          Loading publication...
        </div>
      }
    >
      <EditPostContent params={params} />
    </Suspense>
  );
}
