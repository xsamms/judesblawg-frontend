"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, RefreshCw, Search, Star } from "lucide-react";

const SIDEBAR_ITEMS = [
  {
    label: "Categories",
    href: "/categories",
    icon: LayoutGrid,
  },
  {
    label: "Featured",
    href: "/featured",
    icon: Star,
  },
  {
    label: "Recent Updates",
    href: "/recent",
    icon: RefreshCw,
  },
  {
    label: "Search",
    href: "/archives",
    icon: Search,
  },
] as const;

export function ArticleSidebar() {
  const pathname = usePathname();

  return (
    <aside className="mr-8 hidden w-64 shrink-0 flex-col gap-6 self-start border-r border-on-surface bg-surface-container-low px-4 py-8 lg:sticky lg:top-24 lg:flex xl:w-72">
      <div className="mb-6">
        <h2 className="font-headline-md text-headline-md font-bold text-primary">
          Legal Insights
        </h2>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Insight and Impact
        </p>
      </div>

      <nav aria-label="Article sections" className="flex flex-col gap-2">
        {SIDEBAR_ITEMS.map(({ label, href, icon: Icon }) => {
          const isActive =
            pathname === href ||
            (href === "/categories" && pathname.startsWith("/category/")) ||
            (href === "/categories" && pathname.startsWith("/articles/"));

          return (
            <Link
              key={label}
              href={href}
              className={
                isActive
                  ? "flex items-center gap-3 border-l-4 border-primary py-2 pl-4 font-bold text-primary transition-all hover:bg-surface-container"
                  : "flex items-center gap-3 py-2 pl-4 text-on-surface-variant transition-all hover:bg-surface-container"
              }
            >
              <Icon aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span className="font-label-caps text-label-caps">{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
