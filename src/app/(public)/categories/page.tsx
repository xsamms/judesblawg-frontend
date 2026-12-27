import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Suspense } from "react";
import { SectionLabel } from "@/components/ui/section-label";
import { getCategoriesWithCounts } from "@/services/posts.service";

export const metadata: Metadata = {
  title: "Practice Areas & Categories",
  description:
    "Explore all legal practice areas and editorial categories published on Judesblawg.",
};

async function CategoriesDirectoryContent() {
  const categories = await getCategoriesWithCounts();

  if (categories.length === 0) {
    return (
      <div className="border border-on-surface bg-surface-bright p-10 text-center">
        <p className="font-headline-md text-headline-md text-on-surface">
          No categories published yet
        </p>
        <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
          Check back soon as new practice areas are added.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {categories.map((category, index) => (
        <Link
          key={category.id}
          href={`/category/${category.slug}`}
          className="group relative flex flex-col justify-between border border-on-surface bg-surface-container-lowest p-8 transition-colors duration-200 hover:bg-surface-container-low"
        >
          {index === 0 && (
            <div
              aria-hidden="true"
              className="absolute bottom-0 left-0 top-0 w-1 bg-primary-container"
            />
          )}

          <div>
            <div className="mb-4 flex items-center justify-between gap-3">
              <span className="font-label-caps text-label-caps text-primary">
                /{category.slug}
              </span>
              <span className="border border-on-surface bg-surface-container px-2.5 py-0.5 font-label-caps text-label-caps text-on-surface-variant">
                {category.publishedCount}{" "}
                {category.publishedCount === 1 ? "Brief" : "Briefs"}
              </span>
            </div>

            <h2 className="mb-3 font-headline-md text-headline-md font-bold text-on-surface transition-colors group-hover:text-primary">
              {category.name}
            </h2>

            <p className="font-body-md text-body-md text-on-surface-variant">
              {category.description ??
                `Authoritative commentary and case analysis in ${category.name} law.`}
            </p>
          </div>

          <div className="mt-6 flex items-center gap-1.5 border-t border-surface-dim pt-4 font-label-caps text-label-caps text-primary transition-all group-hover:gap-2.5">
            <span>Explore Briefs</span>
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function CategoriesDirectoryPage() {
  return (
    <main className="mx-auto flex w-full max-w-container-max flex-grow flex-col gap-10 px-margin-mobile py-section-gap md:px-gutter">
      <header className="flex flex-col gap-4 border-b border-on-surface pb-8">
        <SectionLabel>Practice Area Directory</SectionLabel>
        <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface md:font-display-lg md:text-display-lg">
          Categories
        </h1>
        <p className="max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
          Browse every area of Nigerian law covered by Judesblawg, from
          constitutional and corporate governance to litigation, criminal
          justice, human rights, and intellectual property.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="border border-on-surface bg-surface-bright p-8 font-body-md text-body-md text-on-surface-variant">
            Loading practice areas...
          </div>
        }
      >
        <CategoriesDirectoryContent />
      </Suspense>
    </main>
  );
}
