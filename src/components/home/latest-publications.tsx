import Link from "next/link";
import { ArticleCard } from "@/components/home/article-card";
import type { Post } from "@/schemas/post";

interface LatestPublicationsProps {
  posts: Post[];
}

export function LatestPublications({ posts }: LatestPublicationsProps) {
  return (
    <section id="latest-publications" className="flex flex-col gap-8">
      <div className="flex items-center justify-between border-b border-on-surface pb-4">
        <h2 className="font-headline-md text-headline-md font-bold text-on-surface">
          Latest Publications
        </h2>
        <Link
          href="/archives"
          className="font-label-caps text-label-caps text-primary hover:underline"
        >
          View Archives
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="border border-on-surface bg-surface-bright p-8 text-center">
          <p className="font-body-md text-body-md text-on-surface-variant">
            No additional publications have been released yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {posts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}
