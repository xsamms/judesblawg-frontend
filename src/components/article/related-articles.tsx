import Link from "next/link";
import { CloudinaryMedia } from "@/components/media/cloudinary-media";
import type { Post } from "@/schemas/post";

interface RelatedArticlesProps {
  posts: Post[];
}

export function RelatedArticles({ posts }: RelatedArticlesProps) {
  if (posts.length === 0) return null;

  return (
    <section>
      <h3 className="mb-6 border-b border-on-surface pb-2 font-headline-md text-headline-md text-on-surface">
        Related Articles
      </h3>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
        {posts.map((post, index) => (
          <Link
            key={post.id}
            href={`/articles/${post.slug}`}
            className="group flex min-w-0 flex-col border border-on-surface bg-surface transition-colors duration-300 hover:bg-surface-container-low"
          >
            <div className="relative h-40 w-full overflow-hidden border-b border-on-surface bg-surface-container-high">
              {post.coverImageUrl || post.cloudinaryPublicId ? (
                <CloudinaryMedia
                  src={post.coverImageUrl}
                  publicId={post.cloudinaryPublicId}
                  mediaType={post.mediaType}
                  variant="related"
                  alt={post.coverImageAlt ?? post.title}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 260px"
                  className="transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center p-4">
                  <span className="font-label-caps text-label-caps text-on-surface-variant">
                    {post.category.name}
                  </span>
                </div>
              )}

              {index === 1 && (
                <div
                  aria-hidden="true"
                  className="absolute bottom-0 left-0 top-0 w-1 bg-primary"
                />
              )}
            </div>

            <div className="flex flex-1 flex-col p-4">
              <span className="mb-2 block font-label-caps text-label-caps text-primary">
                {post.category.name}
              </span>
              <h4 className="mb-2 line-clamp-3 font-headline-md text-lg leading-tight text-on-surface transition-colors group-hover:text-primary">
                {post.title}
              </h4>
              <p className="mt-auto line-clamp-2 font-body-md text-sm text-on-surface-variant">
                {post.excerpt}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
