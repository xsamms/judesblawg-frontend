import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Suspense } from "react";
import { ArticleCard } from "@/components/home/article-card";
import { SectionLabel } from "@/components/ui/section-label";
import { getRecentPublishedPosts } from "@/services/posts.service";

export const metadata: Metadata = {
  title: "Recent Updates",
  description:
    "Read the most recently published legal briefs, case reviews, and commentary on Judesblawg.",
};

async function RecentUpdatesContent() {
  const posts = await getRecentPublishedPosts(18);

  if (posts.length === 0) {
    return (
      <div className="border border-on-surface bg-surface-bright p-10 text-center">
        <p className="font-headline-md text-headline-md text-on-surface">
          No recent publications yet
        </p>
        <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
          Newly published briefs will appear here as soon as they go live.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <ArticleCard key={post.id} post={post} />
        ))}
      </div>

      <div className="flex justify-center border-t border-on-surface pt-8">
        <Link
          href="/archives"
          className="inline-flex items-center gap-2 border border-on-surface bg-surface-container-lowest px-6 py-3 font-label-caps text-label-caps text-on-surface transition-colors hover:bg-surface-container hover:text-primary"
        >
          <span>Search Full Archives</span>
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

export default function RecentUpdatesPage() {
  return (
    <main className="mx-auto flex w-full max-w-container-max flex-grow flex-col gap-10 px-margin-mobile py-section-gap md:px-gutter">
      <header className="flex flex-col gap-4 border-b border-on-surface pb-8">
        <SectionLabel>Latest Dispatches</SectionLabel>
        <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface md:font-display-lg md:text-display-lg">
          Recent Updates
        </h1>
        <p className="max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
          Chronological stream of the newest published analyses, appellate
          notes, and regulatory commentary from our editorial desk.
        </p>
      </header>

      <Suspense
        fallback={
          <div className="border border-on-surface bg-surface-bright p-8 font-body-md text-body-md text-on-surface-variant">
            Loading recent updates...
          </div>
        }
      >
        <RecentUpdatesContent />
      </Suspense>
    </main>
  );
}
