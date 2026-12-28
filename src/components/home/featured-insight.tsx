import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CloudinaryMedia } from "@/components/media/cloudinary-media";
import { formatFullDate } from "@/lib/format";
import type { Post } from "@/schemas/post";

interface FeaturedInsightProps {
  post: Post;
}

export function FeaturedInsight({ post }: FeaturedInsightProps) {
  const eyebrow =
    post.featuredLabel ?? `Featured Insight — ${post.category.name}`;
  const hasMedia = Boolean(post.coverImageUrl || post.cloudinaryPublicId);

  return (
    <section
      id="featured"
      className="group relative overflow-hidden rounded-sm border border-rule bg-oxblood shadow-[0_18px_45px_-20px_rgba(29,24,22,0.45)]"
    >
      {/* Background Cover Image or Rich Oxblood Gradient */}
      {hasMedia ? (
        <div className="relative min-h-[420px] w-full md:min-h-[460px]">
          <CloudinaryMedia
            src={post.coverImageUrl}
            publicId={post.cloudinaryPublicId}
            mediaType={post.mediaType}
            variant="hero"
            alt={post.coverImageAlt ?? post.title}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 760px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#190809]/95 via-[#2a0a0d]/75 to-[#1a0a0a]/25"
          />
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-primary-container via-gold to-primary-container"
          />

          <div className="relative z-10 flex min-h-[420px] flex-col justify-end gap-5 p-7 md:min-h-[460px] md:p-11">
            <div className="inline-flex w-fit items-center gap-2 rounded-sm border border-gold/60 bg-ink-surface/75 px-3 py-1 backdrop-blur-sm">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rotate-45 bg-gold-bright"
              />
              <span className="font-label-caps text-[11px] text-gold-bright">
                {eyebrow}
              </span>
            </div>

            <h1 className="max-w-3xl font-headline-lg-mobile text-[30px] font-bold leading-tight text-white drop-shadow-sm md:font-display-lg md:text-[42px] md:leading-[1.12]">
              <Link
                href={`/articles/${post.slug}`}
                className="transition-colors hover:text-gold-bright"
              >
                {post.title}
              </Link>
            </h1>

            <p className="line-clamp-2 max-w-2xl font-body-lg text-[17px] leading-relaxed text-surface-container-low/90">
              {post.excerpt}
            </p>

            <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-5">
              <div className="flex flex-wrap items-center gap-3 text-surface-container-low/85">
                <span className="font-label-caps text-label-caps text-white">
                  By {post.authorName}
                </span>
                <span aria-hidden="true" className="text-gold-bright">
                  •
                </span>
                <span className="font-label-caps text-label-caps text-surface-container-low/80">
                  {formatFullDate(post.publishedAt)}
                </span>
              </div>

              <Link
                href={`/articles/${post.slug}`}
                className="inline-flex items-center gap-2 rounded-sm bg-gradient-to-r from-primary-container to-primary px-5 py-2.5 font-label-caps text-label-caps text-white shadow-sm transition-all duration-200 hover:gap-3 hover:from-gold hover:to-gold-dark"
              >
                <span>Read Brief</span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="editorial-hero-fallback relative flex flex-col gap-6 p-8 md:p-12">
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 h-1 w-full bg-gradient-to-r from-primary-container via-gold to-primary-container"
          />

          <div className="inline-flex w-fit items-center gap-2 rounded-sm border border-gold/60 bg-white/10 px-3 py-1">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rotate-45 bg-gold-bright"
            />
            <span className="font-label-caps text-[11px] text-gold-bright">
              {eyebrow}
            </span>
          </div>

          <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-bold text-white md:font-display-lg md:text-[44px] md:leading-[1.12]">
            <Link
              href={`/articles/${post.slug}`}
              className="transition-colors hover:text-gold-bright"
            >
              {post.title}
            </Link>
          </h1>

          <p className="max-w-2xl font-body-lg text-body-lg text-surface-container-low/85">
            {post.excerpt}
          </p>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-label-caps text-label-caps text-white">
                By {post.authorName}
              </span>
              <span aria-hidden="true" className="text-gold-bright">
                •
              </span>
              <span className="font-label-caps text-label-caps text-surface-container-low/80">
                {formatFullDate(post.publishedAt)}
              </span>
            </div>

            <Link
              href={`/articles/${post.slug}`}
              className="inline-flex items-center gap-2 rounded-sm bg-gold px-5 py-2.5 font-label-caps text-label-caps text-ink-surface transition-all hover:gap-3 hover:bg-gold-bright"
            >
              <span>Read Brief</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
