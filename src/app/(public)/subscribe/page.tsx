import type { Metadata } from "next";
import Link from "next/link";
import { ExternalLink, FileText } from "lucide-react";
import { Suspense } from "react";
import { SubscribeForm } from "@/components/newsletter/subscribe-form";
import { formatMonthYear } from "@/lib/format";
import { stripHtmlToText } from "@/lib/sanitize";
import { getRecentPublishedPosts } from "@/services/posts.service";

export const metadata: Metadata = {
  title: "Subscribe to Judesblawg",
  description:
    "Receive curated Nigerian appellate case briefs, statutory analyses, and incisive legal commentary delivered directly to your inbox.",
};

async function RecentDispatchPreview() {
  const [latestPost] = await getRecentPublishedPosts(1);

  if (!latestPost) {
    return null;
  }

  const wordCount = stripHtmlToText(latestPost.content)
    .split(/\s+/)
    .filter(Boolean).length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 220));

  return (
    <div className="border border-on-surface bg-surface-container-lowest p-8">
      <div className="mb-4 flex items-center justify-between">
        <span className="font-label-caps text-label-caps text-primary-container">
          Recent Dispatch Preview
        </span>
        <FileText aria-hidden="true" className="h-5 w-5 text-secondary" />
      </div>

      <div className="mb-4 border-l-2 border-primary-container pl-4">
        <h4 className="font-headline-md text-headline-md text-on-surface">
          {latestPost.title}
        </h4>
      </div>

      <p className="mb-4 font-label-caps text-label-caps text-secondary">
        Published {formatMonthYear(latestPost.publishedAt)} • {readMinutes} min
        read
      </p>

      <p className="mb-6 font-body-md text-body-md text-on-surface-variant">
        {latestPost.excerpt}
      </p>

      <Link
        href={`/articles/${latestPost.slug}`}
        className="inline-flex items-center gap-2 border border-on-surface px-4 py-2.5 font-label-caps text-label-caps text-on-surface transition-colors hover:bg-surface-container-low"
      >
        <span>Read Sample Issue</span>
        <ExternalLink aria-hidden="true" className="h-4 w-4" />
      </Link>
    </div>
  );
}

export default function SubscribePage() {
  return (
    <main className="mx-auto w-full max-w-container-max flex-1 px-margin-mobile py-14 md:px-gutter">
      {/* Page Header */}
      <section className="mb-12 border-b border-on-surface pb-10">
        <p className="mb-3 font-label-caps text-label-caps text-primary-container">
          THE MODERN ADVOCATE • WEEKLY DISPATCH
        </p>
        <h1 className="mb-4 font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-display-lg md:text-display-lg">
          Subscribe to Judesblawg
        </h1>
        <p className="max-w-2xl font-body-lg text-body-lg text-secondary">
          Receive curated Nigerian appellate case briefs, statutory analyses, and
          incisive legal commentary delivered directly to your inbox.
        </p>
      </section>

      {/* Two-Column Editorial Layout */}
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
        <SubscribeForm />

        <aside className="space-y-8 lg:col-span-5">
          {/* Card 1: What You'll Receive */}
          <div className="border border-on-surface bg-surface-container-low p-8">
            <h3 className="mb-6 font-headline-md text-headline-md text-on-surface">
              What You&apos;ll Receive
            </h3>

            <ul className="space-y-6">
              <li className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <div>
                  <p className="font-body-md text-body-md font-bold text-on-surface">
                    Appellate Case Summaries
                  </p>
                  <p className="mt-1 font-body-md text-body-md text-secondary">
                    Supreme Court &amp; Court of Appeal rulings distilled for
                    practice.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <div>
                  <p className="font-body-md text-body-md font-bold text-on-surface">
                    Statutory &amp; Regulatory Updates
                  </p>
                  <p className="mt-1 font-body-md text-body-md text-secondary">
                    Key enactments, CAMA, NDPA, and CBN directives.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1 w-1 shrink-0 bg-primary-container"
                />
                <div>
                  <p className="font-body-md text-body-md font-bold text-on-surface">
                    Scholarly Commentary
                  </p>
                  <p className="mt-1 font-body-md text-body-md text-secondary">
                    Essays from leading Nigerian advocates and academics.
                  </p>
                </div>
              </li>
            </ul>
          </div>

          {/* Editorial Divider */}
          <div aria-hidden="true" className="flex items-center justify-center py-1">
            <div className="h-px flex-1 bg-on-surface" />
            <div className="mx-4 h-2 w-2 rotate-45 bg-primary-container" />
            <div className="h-px flex-1 bg-on-surface" />
          </div>

          {/* Card 2: Live Recent Dispatch Preview */}
          <Suspense
            fallback={
              <div className="border border-on-surface bg-surface-container-lowest p-8 font-body-md text-body-md text-secondary">
                Loading recent dispatch preview...
              </div>
            }
          >
            <RecentDispatchPreview />
          </Suspense>
        </aside>
      </div>
    </main>
  );
}
