import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleBody } from "@/components/article/article-body";
import { ArticleSidebar } from "@/components/article/article-sidebar";
import { CommentsSection } from "@/components/article/comments-section";
import { RelatedArticles } from "@/components/article/related-articles";
import { ShareInsight } from "@/components/article/share-insight";
import { CloudinaryMedia } from "@/components/media/cloudinary-media";
import { siteConfig } from "@/config/site";
import { buildOgImageUrl } from "@/lib/cloudinary/client";
import { formatFullDate } from "@/lib/format";
import { getCommentsByPostSlug } from "@/services/comments.service";
import {
  getPostBySlug,
  getPosts,
  getRelatedPosts,
} from "@/services/posts.service";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { posts } = await getPosts({ limit: 50, offset: 0 });
  if (posts.length === 0) {
    return [{ slug: "__placeholder__" }];
  }
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "__placeholder__") {
    return { title: "Article Not Found" };
  }
  const post = await getPostBySlug(slug);
  if (!post) {
    return { title: "Article Not Found" };
  }
  const ogImageUrl = buildOgImageUrl({
    src: post.coverImageUrl,
    publicId: post.cloudinaryPublicId,
    mediaType: post.mediaType,
  });

  const hasFeaturedMedia = Boolean(ogImageUrl);
  const resolvedImageUrl = ogImageUrl ?? siteConfig.logoPath;
  const isJpeg =
    hasFeaturedMedia &&
    (resolvedImageUrl.includes("f_jpg") || /\.jpe?g(\?|$)/i.test(resolvedImageUrl));
  const isPng = /\.png(\?|$)/i.test(resolvedImageUrl);
  const imageAlt = post.coverImageAlt ?? post.title;
  const articlePath = `/articles/${post.slug}`;

  const ogImage = {
    url: resolvedImageUrl,
    ...(resolvedImageUrl.startsWith("https://")
      ? { secureUrl: resolvedImageUrl }
      : {}),
    width: hasFeaturedMedia ? 1200 : 512,
    height: hasFeaturedMedia ? 630 : 512,
    alt: imageAlt,
    ...(isJpeg ? { type: "image/jpeg" } : isPng ? { type: "image/png" } : {}),
  };

  return {
    title: post.title,
    description: post.excerpt,
    alternates: {
      canonical: articlePath,
    },
    openGraph: {
      type: "article",
      url: articlePath,
      siteName: siteConfig.name,
      title: post.title,
      description: post.excerpt,
      publishedTime: post.publishedAt,
      authors: [post.authorName],
      section: post.category.name,
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [resolvedImageUrl],
    },
  };
}

async function ArticleContent({ params }: ArticlePageProps) {
  const { slug } = await params;
  if (slug === "__placeholder__") {
    notFound();
  }
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  const [relatedPosts, initialComments] = await Promise.all([
    getRelatedPosts(post, 3),
    getCommentsByPostSlug(post.slug),
  ]);

  return (
    <div className="mx-auto mt-8 flex w-full max-w-container-max flex-grow flex-col px-margin-mobile md:px-gutter lg:flex-row">
      <ArticleSidebar />

      <main className="min-w-0 flex-grow pb-section-gap lg:w-3/4">
        <article className="mb-12">
          {/* Article Header */}
          <header className="mb-8 border-b border-on-surface pb-6">
            <h1 className="mb-4 font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-display-lg md:text-display-lg">
              {post.title}
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-4 font-label-caps text-label-caps text-on-surface-variant">
              <div className="flex items-center gap-2">
                <span className="font-bold">By {post.authorName}</span>
                <span
                  aria-hidden="true"
                  className="h-1 w-1 rounded-full bg-primary"
                />
                <span>{formatFullDate(post.publishedAt)}</span>
              </div>
              <Link
                href={`/category/${post.category.slug}`}
                className="border border-on-surface bg-surface-container px-2 py-1 transition-colors hover:text-primary"
              >
                {post.category.name}
              </Link>
            </div>
          </header>

          {/* Featured Media (Cloudinary image or video) */}
          {(post.coverImageUrl || post.cloudinaryPublicId) && (
            <div className="relative mb-10 aspect-[16/9] w-full overflow-hidden border border-on-surface bg-surface-container-high">
              <CloudinaryMedia
                src={post.coverImageUrl}
                publicId={post.cloudinaryPublicId}
                mediaType={post.mediaType}
                variant="hero"
                alt={post.coverImageAlt ?? post.title}
                fill
                sizes="(max-width: 1024px) 100vw, 760px"
                priority
              />
            </div>
          )}

          {/* Article Body with editorial drop cap & structured blocks */}
          <ArticleBody content={post.content} />
        </article>

        <ShareInsight title={post.title} slug={post.slug} />

        <CommentsSection postSlug={post.slug} initialData={initialComments} />

        <RelatedArticles posts={relatedPosts} />
      </main>
    </div>
  );
}

export default function ArticlePage({ params }: ArticlePageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-container-max flex-grow px-margin-mobile py-section-gap md:px-gutter">
          <div className="border border-on-surface bg-surface-bright p-8 font-body-md text-body-md text-on-surface-variant">
            Loading article...
          </div>
        </main>
      }
    >
      <ArticleContent params={params} />
    </Suspense>
  );
}
