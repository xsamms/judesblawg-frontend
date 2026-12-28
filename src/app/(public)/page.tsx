import { Suspense } from "react";
import { EditorialSidebar } from "@/components/home/editorial-sidebar";
import { FeaturedInsight } from "@/components/home/featured-insight";
import { LatestPublications } from "@/components/home/latest-publications";
import { getHomePageData } from "@/services/posts.service";

async function HomeContent() {
  const { featuredPost, latestPosts, topBriefs } = await getHomePageData();

  return (
    <main className="mx-auto grid w-full max-w-container-max flex-grow grid-cols-1 gap-8 px-margin-mobile py-12 md:px-gutter md:py-16 lg:grid-cols-12">
      <div className="flex flex-col gap-12 lg:col-span-8">
        {featuredPost ? (
          <FeaturedInsight post={featuredPost} />
        ) : (
          <section className="editorial-hero-fallback relative overflow-hidden rounded-sm border border-gold/40 p-8 text-white shadow-lg md:p-12">
            <div
              aria-hidden="true"
              className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-primary-container via-gold to-primary-container"
            />
            <p className="mb-3 font-label-caps text-label-caps uppercase text-gold-bright">
              The Modern Advocate
            </p>
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-bold text-white md:font-display-lg md:text-display-lg">
              No Publications Yet
            </h1>
            <p className="mt-4 max-w-2xl font-body-lg text-body-lg text-surface-container-low/85">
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
