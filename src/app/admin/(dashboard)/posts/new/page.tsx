import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Create Post — Admin",
};

export default function AdminCreatePostPage() {
  return (
    <div className="mx-auto max-w-container-max px-margin-mobile py-8 md:px-gutter lg:py-12">
      <Link
        href="/admin"
        className="mb-6 inline-flex items-center gap-2 font-label-caps text-label-caps text-on-surface-variant hover:text-primary"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Overview
      </Link>

      <header className="border-b border-on-surface pb-6">
        <p className="mb-2 font-label-caps text-label-caps text-primary">
          EDITORIAL COMPOSER
        </p>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">
          Create New Post
        </h1>
      </header>

      <div className="mt-8 border border-on-surface bg-surface-container-lowest p-8">
        <p className="max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
          This protected workspace is ready for the full post editor with
          Cloudinary signed uploads (via <code>POST /api/media/signature</code>)
          and Prisma persistence. Share your create-post HTML design whenever
          you are ready to wire it in.
        </p>
      </div>
    </div>
  );
}
