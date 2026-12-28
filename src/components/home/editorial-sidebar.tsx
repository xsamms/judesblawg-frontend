import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { ArchiveSearchBox } from "@/components/search/archive-search-box";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/cn";
import { formatMonthYear } from "@/lib/format";
import type { Post } from "@/schemas/post";

interface EditorialSidebarProps {
  topBriefs: Post[];
  defaultSearchQuery?: string;
}

export function EditorialSidebar({
  topBriefs,
  defaultSearchQuery,
}: EditorialSidebarProps) {
  return (
    <aside className="flex flex-col gap-8 lg:col-span-4">
      <div className="rounded-sm border border-rule bg-surface-container-lowest p-6 shadow-[0_2px_12px_-6px_rgba(29,24,22,0.1)]">
        <ArchiveSearchBox defaultQuery={defaultSearchQuery} />
      </div>

      <div className="overflow-hidden rounded-sm border border-rule bg-surface-container-lowest shadow-[0_2px_12px_-6px_rgba(29,24,22,0.1)]">
        <div className="h-1 w-full bg-gradient-to-r from-primary-container to-gold" />
        <div className="flex flex-col gap-4 p-6">
          <h3 className="border-b border-surface-container-high pb-3 font-headline-md text-[22px] font-bold text-on-surface">
            Practice Areas
          </h3>
          <ul className="flex flex-col gap-2">
            {siteConfig.sidebarCategories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={category.href}
                  className="group flex items-center justify-between rounded-sm border border-transparent bg-surface-container-low/70 px-3.5 py-2.5 font-label-caps text-label-caps text-on-surface transition-all hover:border-primary/30 hover:bg-primary-fixed/40 hover:text-primary"
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="h-1.5 w-1.5 shrink-0 rotate-45 bg-gold transition-colors group-hover:bg-primary"
                    />
                    {category.label}
                  </span>
                  <ChevronRight
                    aria-hidden="true"
                    className="h-4 w-4 text-on-surface-variant transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="overflow-hidden rounded-sm border border-rule bg-surface-container-lowest shadow-[0_2px_12px_-6px_rgba(29,24,22,0.1)]">
        <div className="h-1 w-full bg-ink-surface" />
        <div className="flex flex-col gap-5 p-6">
          <h3 className="border-b border-surface-container-high pb-3 font-headline-md text-[22px] font-bold text-on-surface">
            Top Briefs
          </h3>
          {topBriefs.length === 0 ? (
            <p className="font-body-md text-body-md text-on-surface-variant">
              Top briefs will appear here once articles are published.
            </p>
          ) : (
            <div className="flex flex-col divide-y divide-surface-container-high">
              {topBriefs.map((brief, index) => {
                const rank = String(brief.topBriefRank ?? index + 1).padStart(
                  2,
                  "0"
                );
                const isFirst = index === 0;
                return (
                  <Link
                    key={brief.id}
                    href={`/articles/${brief.slug}`}
                    className="group flex items-start gap-4 py-4 first:pt-1 last:pb-1"
                  >
                    <span
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-sm font-headline-md text-base font-bold",
                        isFirst
                          ? "bg-gradient-to-br from-primary-container to-crimson-deep text-gold-bright shadow-sm"
                          : "border border-rule bg-surface-container-low text-primary"
                      )}
                    >
                      {rank}
                    </span>
                    <div className="flex flex-col gap-1">
                      <h4 className="font-body-md text-[15px] font-bold leading-snug text-on-surface transition-colors group-hover:text-primary">
                        {brief.title}
                      </h4>
                      <span className="font-label-caps text-[10px] tracking-[0.12em] text-on-surface-variant">
                        {brief.category.name} —{" "}
                        {formatMonthYear(brief.publishedAt)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sidebar Newsletter Card */}
      <div className="editorial-hero-fallback overflow-hidden rounded-sm border border-gold/40 p-6 text-white shadow-md">
        <span className="inline-block font-label-caps text-[10px] tracking-[0.18em] text-gold-bright">
          Weekly Dispatch
        </span>
        <h3 className="mt-2 font-headline-md text-[22px] font-bold leading-snug text-white">
          Stay Ahead of the Docket
        </h3>
        <p className="mt-2 font-body-md text-sm leading-relaxed text-surface-container-low/80">
          Curated appellate rulings, statutory analyses, and legal briefs sent
          straight to your inbox.
        </p>
        <Link
          href="/subscribe"
          className="mt-5 inline-flex w-full items-center justify-center rounded-sm bg-gold px-4 py-2.5 font-label-caps text-label-caps text-ink-surface transition-colors hover:bg-gold-bright"
        >
          Subscribe Free
        </Link>
      </div>
    </aside>
  );
}
