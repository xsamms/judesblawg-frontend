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
        <FeaturedInsight post={featuredPost} />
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
