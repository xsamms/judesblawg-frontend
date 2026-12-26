import type { Metadata } from "next";
import { Suspense } from "react";
import { ArchivesBrowser } from "@/components/archives/archives-browser";
import { postListQuerySchema } from "@/schemas/post";
import { getCategories, getPosts } from "@/services/posts.service";

const ARCHIVE_PAGE_SIZE = 6;

export const metadata: Metadata = {
  title: "Legal Archives",
  description:
    "Comprehensive Nigerian jurisprudence, statutory analyses, and appellate case briefs curated for practitioners, scholars, and corporate counsel.",
};

interface ArchivesPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

async function ArchivesContent({ searchParams }: ArchivesPageProps) {
  const resolvedParams = await searchParams;
  const rawPage =
    typeof resolvedParams.page === "string"
      ? Number.parseInt(resolvedParams.page, 10)
      : 1;
  const currentPage = Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1;

  const parsed = postListQuerySchema.safeParse({
    q: typeof resolvedParams.q === "string" ? resolvedParams.q : undefined,
    category:
      typeof resolvedParams.category === "string"
        ? resolvedParams.category
        : undefined,
    limit: ARCHIVE_PAGE_SIZE,
    offset: (currentPage - 1) * ARCHIVE_PAGE_SIZE,
  });

  const query = parsed.success
    ? parsed.data
    : { limit: ARCHIVE_PAGE_SIZE, offset: 0 };

  const [categories, initialData] = await Promise.all([
    getCategories(),
    getPosts(query),
  ]);

  return (
    <ArchivesBrowser
      categories={categories}
      initialData={initialData}
      initialQuery={query.q ?? ""}
      initialCategory={query.category ?? ""}
      initialPage={currentPage}
    />
  );
}

export default function ArchivesPage({ searchParams }: ArchivesPageProps) {
  return (
    <main className="mx-auto w-full max-w-container-max flex-grow px-margin-mobile py-12 md:px-gutter md:py-16">
      {/* Editorial Page Header */}
      <section className="border-b border-on-surface pb-10">
        <div className="mb-4 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-block h-2 w-2 bg-primary-container"
          />
          <span className="font-label-caps text-label-caps text-primary">
            THE MODERN ADVOCATE REPOSITORY
          </span>
        </div>

        <h1 className="mb-4 font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-display-lg md:text-display-lg">
          Legal Archives
        </h1>

        <p className="max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
          Comprehensive Nigerian jurisprudence, statutory analyses, and
          appellate case briefs curated for practitioners, scholars, and
          corporate counsel.
        </p>
      </section>

      <Suspense
        fallback={
          <div className="mt-8 border border-on-surface bg-surface-container-lowest p-8 font-body-md text-body-md text-on-surface-variant">
            Loading legal archives...
          </div>
        }
      >
        <ArchivesContent searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
