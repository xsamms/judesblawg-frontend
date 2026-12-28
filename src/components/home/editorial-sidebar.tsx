import Link from "next/link";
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
    <aside className="flex flex-col gap-10 lg:col-span-4">
      <ArchiveSearchBox defaultQuery={defaultSearchQuery} />

      <div className="flex flex-col gap-4 border border-on-surface bg-surface-bright p-6">
        <h3 className="border-b border-surface-dim pb-4 font-headline-md text-headline-md font-bold text-on-surface">
          Practice Areas
        </h3>
        <ul className="flex flex-col gap-3">
          {siteConfig.sidebarCategories.map((category) => (
            <li key={category.slug}>
              <Link
                href={category.href}
                className="flex items-center gap-3 font-label-caps text-label-caps text-on-surface transition-colors hover:text-primary"
              >
                <span
                  aria-hidden="true"
                  className="h-1 w-1 shrink-0 bg-primary-container"
                />
                {category.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-6">
        <h3 className="border-b border-on-surface pb-4 font-headline-md text-headline-md font-bold text-on-surface">
          Top Briefs
        </h3>
        {topBriefs.length === 0 ? (
          <p className="font-body-md text-body-md text-on-surface-variant">
            Top briefs will appear here once articles are published.
          </p>
        ) : (
          <div className="flex flex-col gap-6">
            {topBriefs.map((brief, index) => {
              const rank = String(brief.topBriefRank ?? index + 1).padStart(2, "0");
              const isFirst = index === 0;
              return (
                <Link
                  key={brief.id}
                  href={`/articles/${brief.slug}`}
                  className="group flex items-start gap-4"
                >
                  <span
                    className={cn(
                      "-mt-1 font-headline-md text-headline-md font-bold",
                      isFirst ? "text-primary-container" : "text-surface-dim"
                    )}
                  >
                    {rank}
                  </span>
                  <div className="flex flex-col gap-1">
                    <h4 className="font-body-md text-body-md font-bold text-on-surface transition-colors group-hover:text-primary">
                      {brief.title}
                    </h4>
                    <span className="font-label-caps text-label-caps text-on-surface-variant">
                      {brief.category.name} — {formatMonthYear(brief.publishedAt)}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}
