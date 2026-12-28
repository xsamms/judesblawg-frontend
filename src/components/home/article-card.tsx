import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CloudinaryMedia } from "@/components/media/cloudinary-media";
import { formatShortDate } from "@/lib/format";
import type { Post } from "@/schemas/post";

interface ArticleCardProps {
  post: Post;
}

export function ArticleCard({ post }: ArticleCardProps) {
  return (
    <article className="editorial-card group flex h-full flex-col overflow-hidden rounded-sm">
      <Link
        href={`/articles/${post.slug}`}
        className="flex h-full flex-col focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="relative h-52 w-full overflow-hidden border-b border-rule bg-surface-container-high">
          {post.coverImageUrl || post.cloudinaryPublicId ? (
            <CloudinaryMedia
              src={post.coverImageUrl}
              publicId={post.cloudinaryPublicId}
              mediaType={post.mediaType}
              variant="card"
              alt={post.coverImageAlt ?? post.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 360px"
              className="transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="editorial-hero-fallback flex h-full w-full flex-col items-center justify-center p-6 text-center">
              <span
                aria-hidden="true"
                className="mb-3 h-2 w-2 rotate-45 bg-gold-bright"
              />
              <span className="font-label-caps text-label-caps text-gold-bright">
                {post.category.name}
              </span>
            </div>
          )}

          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-ink-surface/40 to-transparent opacity-80"
          />

          <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-sm border border-gold/50 bg-surface-bright/95 px-2.5 py-1 shadow-sm backdrop-blur-sm">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-primary-container"
            />
            <span className="font-label-caps text-[10px] tracking-[0.12em] text-primary">
              {post.category.name}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <h3 className="font-headline-md text-[21px] font-semibold leading-[1.3] text-on-surface transition-colors group-hover:text-primary">
            {post.title}
          </h3>

          <div className="mt-auto flex items-center justify-between gap-2 border-t border-surface-container-high pt-3.5">
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              <span className="truncate font-label-caps text-[11px] text-on-surface">
                {post.authorName}
              </span>
              <span aria-hidden="true" className="h-1 w-1 shrink-0 rounded-full bg-gold" />
              <span className="whitespace-nowrap font-label-caps text-[11px] text-on-surface-variant">
                {formatShortDate(post.publishedAt)}
              </span>
            </div>

            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-primary opacity-60 transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
            />
          </div>
        </div>
      </Link>
    </article>
  );
}
