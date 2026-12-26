import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleCard } from "@/components/home/article-card";
import { SectionLabel } from "@/components/ui/section-label";
import { getCategories, getPosts } from "@/services/posts.service";

interface CategoryPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

export async function generateMetadata({
  params,
}: CategoryPageProps): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories.find((item) => item.slug === slug);

  if (!category) {
    return { title: "Practice Area Not Found" };
  }

  return {
    title: `${category.name} Law`,
    description: category.description ?? undefined,
  };
}

async function CategoryContent({ params }: CategoryPageProps) {
  const { slug } = await params;
  const [categories, { posts }] = await Promise.all([
    getCategories(),
    getPosts({ category: slug, limit: 24, offset: 0 }),
  ]);

  const category = categories.find((item) => item.slug === slug);
  if (!category) {
    notFound();
  }

  return (
    <>
      <header className="flex flex-col gap-4 border-b border-on-surface pb-8">
        <SectionLabel>Practice Area</SectionLabel>
        <h1 className="font-headline-lg text-headline-lg font-bold text-on-surface md:font-display-lg md:text-display-lg">
          {category.name}
        </h1>
        {category.description && (
          <p className="max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
            {category.description}
          </p>
        )}
      </header>

      {posts.length === 0 ? (
        <div className="border border-on-surface bg-surface-bright p-10">
          <p className="font-body-md text-body-md text-on-surface-variant">
            No briefs have been published under {category.name} yet.
          </p>
          <Link
            href="/archives"
            className="mt-4 inline-block font-label-caps text-label-caps text-primary hover:underline"
          >
            Browse All Archives
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </>
  );
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-container-max flex-grow flex-col gap-10 px-margin-mobile py-section-gap md:px-gutter">
      <Suspense
        fallback={
          <div className="border border-on-surface bg-surface-bright p-8 font-body-md text-body-md text-on-surface-variant">
            Loading practice area...
          </div>
        }
      >
        <CategoryContent params={params} />
      </Suspense>
    </main>
  );
}
