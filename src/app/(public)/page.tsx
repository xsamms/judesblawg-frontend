import { Suspense } from "react";
import { EditorialSidebar } from "@/components/home/editorial-sidebar";
import { FeaturedInsight } from "@/components/home/featured-insight";
import { LatestPublications } from "@/components/home/latest-publications";
import { getHomePageData } from "@/services/posts.service";

async function HomeContent() {
  const { featuredPost, latestPosts, topBriefs } = await getHomePageData();

  return (
    <main className="mx-auto grid w-full max-w-container-max flex-grow grid-cols-1 gap-gutter px-margin-mobile py-section-gap md:px-gutter lg:grid-cols-12">
      <div className="flex flex-col gap-12 lg:col-span-8">
        {featuredPost ? (
          <FeaturedInsight post={featuredPost} />
        ) : (
          <section className="relative border border-on-surface bg-surface-bright p-8 md:p-12">
            <div
              aria-hidden="true"
              className="absolute left-0 top-0 h-full w-1 bg-primary-container"
            />
            <p className="mb-3 font-label-caps text-label-caps uppercase text-primary">
              The Modern Advocate
            </p>
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-bold text-on-surface md:font-display-lg md:text-display-lg">
              No Publications Yet
            </h1>
            <p className="mt-4 max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
              New legal briefs, case reviews, and authoritative commentary will
              appear here as soon as they are published by our editorial desk.
            </p>
          </section>
        )}
        <LatestPublications posts={latestPosts} />
      </div>

      <EditorialSidebar topBriefs={topBriefs} />
    </main>
  );
}

function HomeFallback() {
  return (
    <main className="mx-auto w-full max-w-container-max flex-grow px-margin-mobile py-section-gap md:px-gutter">
      <div className="border border-on-surface bg-surface-bright p-12 font-label-caps text-label-caps text-on-surface-variant">
        Loading publications...
      </div>
    </main>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}
