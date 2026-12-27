import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArticleCard } from "@/components/home/article-card";
import { FeaturedInsight } from "@/components/home/featured-insight";
import { SectionLabel } from "@/components/ui/section-label";
import { getFeaturedHistoryPosts } from "@/services/posts.service";

export const metadata: Metadata = {
  title: "Featured Insights",
  description:
    "Explore current and previously featured landmark legal insights from Judesblawg.",
};

async function FeaturedContent() {
  const { currentFeatured, previouslyFeatured } =
    await getFeaturedHistoryPosts();

  const hasAny =
    currentFeatured.length > 0 || previouslyFeatured.length > 0;

  if (!hasAny) {
    return (
      <div className="border border-on-surface bg-surface-bright p-10 text-center">
        <p className="font-headline-md text-headline-md text-on-surface">
          No featured insights yet
        </p>
        <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
          Editors have not highlighted any briefs yet. Explore our latest
          publications in the archives.
        </p>
        <Link
          href="/archives"
          className="mt-6 inline-block bg-primary-container px-6 py-3 font-label-caps text-label-caps text-on-primary transition-colors hover:bg-primary"
        >
          Browse Archives
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-14">
      {currentFeatured.length > 0 && (
        <section className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-on-surface pb-3">
            <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
              Currently Featured
            </h2>
            <span className="font-label-caps text-label-caps text-primary">
              {currentFeatured.length}{" "}
              {currentFeatured.length === 1 ? "Insight" : "Insights"}
            </span>
          </div>

          <div className="flex flex-col gap-8">
            {currentFeatured.map((post) => (
              <FeaturedInsight key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}

      {previouslyFeatured.length > 0 && (
        <section className="flex flex-col gap-6">
          <div className="flex items-center justify-between border-b border-on-surface pb-3">
            <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
              Previously Featured
            </h2>
            <span className="font-label-caps text-label-caps text-on-surface-variant">
              {previouslyFeatured.length}{" "}
              {previouslyFeatured.length === 1 ? "Archive" : "Archives"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {previouslyFeatured.map((post) => (
              <ArticleCard key={post.id} post={post} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default function FeaturedPage() {
  return (
    <main className="mx-auto flex w-full max-w-container-max flex-grow flex-col gap-10 px-margin-mobile py-section-gap md:px-gutter">
      <header className="flex flex-col gap-4 border-b border-on-surface pb-8">
        <SectionLabel>Editor&apos;s Selection</SectionLabel>
        <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface md:font-display-lg md:text-display-lg">
          Featured Insights
        </h1>
        <p className="max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
          A curated record of landmark legal briefs currently spotlighted and
          previously featured on the Judesblawg front page.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="border border-on-surface bg-surface-bright p-8 font-body-md text-body-md text-on-surface-variant">
            Loading featured insights...
          </div>
        }
      >
        <FeaturedContent />
      </Suspense>
    </main>
  );
}
