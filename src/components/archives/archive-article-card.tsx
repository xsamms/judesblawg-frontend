import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CloudinaryMedia } from "@/components/media/cloudinary-media";
import { cn } from "@/lib/cn";
import { formatShortDate } from "@/lib/format";
import type { Post } from "@/schemas/post";

export type ArchiveViewMode = "grid" | "list";

interface ArchiveArticleCardProps {
  post: Post;
  viewMode: ArchiveViewMode;
}

export function ArchiveArticleCard({
  post,
  viewMode,
}: ArchiveArticleCardProps) {
  const isList = viewMode === "list";

  return (
    <article
      className={cn(
        "group flex justify-between border border-on-surface bg-surface-container-lowest transition-colors hover:bg-surface-container-low",
        isList ? "flex-col md:flex-row" : "flex-col"
      )}
    >
      <div
        className={cn(
          "relative overflow-hidden border-on-surface bg-surface-container",
          isList
            ? "aspect-[16/10] border-b md:aspect-auto md:min-h-[220px] md:w-72 md:shrink-0 md:border-b-0 md:border-r"
            : "aspect-[16/10] border-b"
        )}
      >
        {post.coverImageUrl || post.cloudinaryPublicId ? (
          <CloudinaryMedia
            src={post.coverImageUrl}
            publicId={post.cloudinaryPublicId}
            mediaType={post.mediaType}
            variant={isList ? "archiveList" : "archiveGrid"}
            alt={post.coverImageAlt ?? post.title}
            fill
            sizes={
              isList
                ? "(max-width: 768px) 100vw, 288px"
                : "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 360px"
            }
            className="transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-6 text-center">
            <span className="font-label-caps text-label-caps text-on-surface-variant">
              {post.category.name}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-6">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 bg-primary-container"
            />
            <span className="font-label-caps text-label-caps text-primary-container">
              {post.category.name}
            </span>
          </div>

          <h2 className="mb-3 font-headline-md text-headline-md text-on-surface transition-colors group-hover:text-primary">
            <Link href={`/articles/${post.slug}`}>{post.title}</Link>
          </h2>

          <p className="mb-6 line-clamp-3 font-body-md text-body-md text-on-surface-variant">
            {post.excerpt}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-surface-container-highest pt-4">
          <div className="font-label-caps text-label-caps uppercase text-secondary">
            <span>{post.authorName}</span>
            <span className="mx-1.5">•</span>
            <span>{formatShortDate(post.publishedAt)}</span>
          </div>

          <Link
            href={`/articles/${post.slug}`}
            className="inline-flex shrink-0 items-center gap-1.5 font-label-caps text-label-caps text-primary-container transition-colors hover:text-primary"
          >
            <span>Read Brief</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
