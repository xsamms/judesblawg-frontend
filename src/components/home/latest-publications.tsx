import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ArticleCard } from "@/components/home/article-card";
import type { Post } from "@/schemas/post";

interface LatestPublicationsProps {
  posts: Post[];
}

export function LatestPublications({ posts }: LatestPublicationsProps) {
  return (
    <section id="latest-publications" className="flex flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-ink-surface pb-4">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="h-6 w-1.5 rounded-xs bg-gradient-to-b from-primary-container to-gold"
          />
          <h2 className="font-headline-md text-[26px] font-bold text-on-surface">
            Latest Publications
          </h2>
        </div>

        <Link
          href="/archives"
          className="inline-flex items-center gap-1.5 rounded-sm border border-primary/30 bg-primary-fixed/40 px-4 py-2 font-label-caps text-label-caps text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white"
        >
          <span>View Archives</span>
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </Link>
      </div>

      {posts.length === 0 ? (
        <div className="rounded-sm border border-rule bg-surface-container-lowest p-10 text-center shadow-sm">
          <p className="font-body-md text-body-md text-on-surface-variant">
            No additional publications have been released yet.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
          {posts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </section>
  );
}
