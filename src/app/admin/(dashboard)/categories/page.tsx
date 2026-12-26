import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCategories } from "@/services/posts.service";

export const metadata: Metadata = {
  title: "Manage Categories — Admin",
};

export default async function AdminCategoriesPage() {
  const categories = await getCategories();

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
          TAXONOMY
        </p>
        <h1 className="font-headline-lg text-headline-lg text-on-surface">
          Practice Areas &amp; Categories
        </h1>
      </header>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((category) => (
          <div
            key={category.id}
            className="border border-on-surface bg-surface-container-lowest p-6"
          >
            <p className="font-label-caps text-label-caps text-primary">
              /{category.slug}
            </p>
            <h2 className="mt-2 font-headline-md text-headline-md text-on-surface">
              {category.name}
            </h2>
            {category.description && (
              <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
                {category.description}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
