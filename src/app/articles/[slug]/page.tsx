import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { EditorialSidebar } from "@/components/home/editorial-sidebar";
import { CloudinaryMedia } from "@/components/media/cloudinary-media";
import { SectionLabel } from "@/components/ui/section-label";
import { formatFullDate } from "@/lib/format";
import { getHomePageData, getPostBySlug, getPosts } from "@/services/posts.service";

interface ArticlePageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { posts } = await getPosts({ limit: 50, offset: 0 });
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: ArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) {
    return { title: "Article Not Found" };
  }
  return {
    title: post.title,
    description: post.excerpt,
  };
}

async function ArticleContent({ params }: ArticlePageProps) {
  const { slug } = await params;
  const [post, { topBriefs }] = await Promise.all([
    getPostBySlug(slug),
    getHomePageData(),
  ]);

  if (!post) {
    notFound();
  }

  const paragraphs = post.content.split(/\n{2,}/).filter(Boolean);

  return (
    <main className="mx-auto grid w-full max-w-container-max flex-grow grid-cols-1 gap-gutter px-margin-mobile py-section-gap md:px-gutter lg:grid-cols-12">
      <article className="flex flex-col gap-8 lg:col-span-8">
        <Link
          href="/"
          className="inline-flex w-fit items-center gap-2 font-label-caps text-label-caps text-on-surface-variant transition-colors hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Home
        </Link>

        <header className="relative border border-on-surface bg-surface-bright p-8 md:p-12">
          <div
            aria-hidden="true"
            className="absolute left-0 top-0 h-full w-1 bg-primary-container"
          />
          <div className="flex flex-col gap-5">
            <SectionLabel>{post.category.name}</SectionLabel>
            <h1 className="font-headline-lg-mobile text-headline-lg-mobile font-bold text-on-surface md:font-display-lg md:text-display-lg">
              {post.title}
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant">
              {post.excerpt}
            </p>
            <div className="flex flex-wrap items-center gap-4 border-t border-surface-dim pt-5">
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
          </div>
        </header>

        {(post.coverImageUrl || post.cloudinaryPublicId) && (
          <div className="relative aspect-[16/9] w-full overflow-hidden border border-on-surface bg-surface-container-high">
            <CloudinaryMedia
              src={post.coverImageUrl}
              publicId={post.cloudinaryPublicId}
              mediaType={post.mediaType}
              alt={post.coverImageAlt ?? post.title}
              fill
              sizes="(max-width: 1024px) 100vw, 760px"
              priority
            />
          </div>
        )}

        <div className="flex flex-col gap-6 font-body-lg text-body-lg text-on-surface">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>
      </article>

      <EditorialSidebar topBriefs={topBriefs} />
    </main>
  );
}

export default function ArticlePage({ params }: ArticlePageProps) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-container-max flex-grow px-margin-mobile py-section-gap md:px-gutter">
          <div className="border border-on-surface bg-surface-bright p-8 font-body-md text-body-md text-on-surface-variant">
            Loading brief...
          </div>
        </main>
      }
    >
      <ArticleContent params={params} />
    </Suspense>
  );
}
