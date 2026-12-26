import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SectionLabel } from "@/components/ui/section-label";
import { formatFullDate } from "@/lib/format";
import type { Post } from "@/schemas/post";

interface FeaturedInsightProps {
  post: Post;
}

export function FeaturedInsight({ post }: FeaturedInsightProps) {
  const eyebrow =
    post.featuredLabel ?? `Featured Insight — ${post.category.name} Law`;

  return (
    <section
      id="featured"
      className="group relative border border-on-surface bg-surface-bright"
    >
      <div
        aria-hidden="true"
        className="absolute left-0 top-0 h-full w-1 bg-primary-container"
      />
      <div className="flex flex-col gap-6 p-8 md:p-12">
        <SectionLabel>{eyebrow}</SectionLabel>

        <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-bold text-on-surface md:font-display-lg md:text-display-lg">
          <Link
            href={`/articles/${post.slug}`}
            className="transition-colors hover:text-primary"
          >
            {post.title}
          </Link>
        </h1>

        <p className="max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
          {post.excerpt}
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-surface-dim pt-6">
          <div className="flex items-center gap-4">
            <span className="font-label-caps text-label-caps text-on-surface">
              By {post.authorName}
            </span>
            <span aria-hidden="true" className="text-surface-dim">
              |
            </span>
            <span className="font-label-caps text-label-caps text-on-surface-variant">
              {formatFullDate(post.publishedAt)}
            </span>
          </div>

          <Link
            href={`/articles/${post.slug}`}
            className="flex items-center gap-1 font-label-caps text-label-caps text-primary transition-all hover:underline group-hover:gap-2"
          >
            Read Brief <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
