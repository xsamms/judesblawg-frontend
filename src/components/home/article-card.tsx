import Link from "next/link";
import { CloudinaryMedia } from "@/components/media/cloudinary-media";
import { formatShortDate } from "@/lib/format";
import type { Post } from "@/schemas/post";

interface ArticleCardProps {
  post: Post;
}

export function ArticleCard({ post }: ArticleCardProps) {
  return (
    <article className="group flex flex-col gap-4">
      <Link
        href={`/articles/${post.slug}`}
        className="flex flex-col gap-4 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        <div className="relative h-48 w-full overflow-hidden border border-on-surface bg-surface-container-high">
          {post.coverImageUrl || post.cloudinaryPublicId ? (
            <CloudinaryMedia
              src={post.coverImageUrl}
              publicId={post.cloudinaryPublicId}
              mediaType={post.mediaType}
              variant="card"
              alt={post.coverImageAlt ?? post.title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 360px"
              className="transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-surface-container p-6 text-center">
              <span className="font-label-caps text-label-caps text-on-surface-variant">
                {post.category.name}
              </span>
            </div>
          )}

          <div className="absolute left-4 top-4 border border-on-surface bg-surface px-2 py-1">
            <span className="font-label-caps text-label-caps text-on-surface">
              {post.category.name}
            </span>
          </div>
        </div>

        <h3 className="font-headline-md text-headline-md font-semibold text-on-surface transition-colors group-hover:text-primary">
          {post.title}
        </h3>

        <div className="flex items-center gap-2">
          <span className="font-label-caps text-label-caps text-on-surface-variant">
            By {post.authorName}
          </span>
          <span aria-hidden="true" className="h-1 w-1 bg-surface-dim" />
          <span className="font-label-caps text-label-caps text-on-surface-variant">
            {formatShortDate(post.publishedAt)}
          </span>
        </div>
      </Link>
    </article>
  );
}
