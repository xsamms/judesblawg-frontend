"use client";

import { Gavel, LayoutGrid, List, Search } from "lucide-react";
import { useEffect, useState } from "react";
import {
  ArchiveArticleCard,
  type ArchiveViewMode,
} from "@/components/archives/archive-article-card";
import { ArchivePagination } from "@/components/archives/archive-pagination";
import { usePosts } from "@/hooks/use-posts";
import { cn } from "@/lib/cn";
import type { Category, PostListResponse } from "@/schemas/post";

const PAGE_SIZE = 6;

interface ArchivesBrowserProps {
  categories: Category[];
  initialData: PostListResponse;
  initialQuery?: string;
  initialCategory?: string;
  initialPage?: number;
}

export function ArchivesBrowser({
  categories,
  initialData,
  initialQuery = "",
  initialCategory = "",
  initialPage = 1,
}: ArchivesBrowserProps) {
  const [searchInput, setSearchInput] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [viewMode, setViewMode] = useState<ArchiveViewMode>("grid");

  // Debounce live typing so search stays responsive without hammering the API.
  useEffect(() => {
    const trimmed = searchInput.trim();
    const timer = setTimeout(() => {
      if (trimmed !== activeQuery) {
        setActiveQuery(trimmed);
        setCurrentPage(1);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [searchInput, activeQuery]);

  const isInitialState =
    activeQuery === initialQuery &&
    activeCategory === initialCategory &&
    currentPage === initialPage;

  const { data, isFetching, isError } = usePosts(
    {
      q: activeQuery || undefined,
      category: activeCategory || undefined,
      limit: PAGE_SIZE,
      offset: (currentPage - 1) * PAGE_SIZE,
    },
    {
      initialData: isInitialState ? initialData : undefined,
    }
  );

  const posts = data?.posts ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleResetFilters = () => {
    setSearchInput("");
    setActiveQuery("");
    setActiveCategory("");
    setCurrentPage(1);
  };

  const handleCategoryChange = (slug: string) => {
    setActiveCategory(slug);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Search, Category Filter Pills & Grid/List Toggle */}
      <section className="space-y-6 border-b border-surface-container-highest py-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="w-full md:max-w-md">
            <label
              htmlFor="archive-search"
              className="mb-2 block font-label-caps text-label-caps text-on-surface"
            >
              SEARCH KEYWORDS OR CASE CITATIONS
            </label>
            <div className="relative">
              <input
                id="archive-search"
                type="text"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="e.g., CAMA 2020, [2024] NWLR, Fundamental Rights..."
                className="w-full border border-on-surface bg-surface-container-lowest px-4 py-3 pr-10 font-body-md text-body-md text-on-surface transition-colors placeholder:text-secondary focus:border-2 focus:border-primary-container focus:outline-none"
              />
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-secondary"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 md:justify-end">
            <span
              aria-live="polite"
              className="font-label-caps text-label-caps uppercase text-secondary"
            >
              {isFetching && !data
                ? "LOADING BRIEFS..."
                : `SHOWING ${posts.length} OF ${total} ${total === 1 ? "BRIEF" : "BRIEFS"}`}
            </span>

            <div
              role="group"
              aria-label="View layout toggle"
              className="inline-flex border border-on-surface bg-surface-container-lowest"
            >
              <button
                type="button"
                aria-pressed={viewMode === "grid"}
                onClick={() => setViewMode("grid")}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 px-3.5 py-2 font-label-caps text-label-caps transition-colors",
                  viewMode === "grid"
                    ? "bg-on-surface text-on-primary"
                    : "text-on-surface hover:bg-surface-container"
                )}
              >
                <LayoutGrid className="h-[18px] w-[18px]" />
                <span>Grid</span>
              </button>
              <button
                type="button"
                aria-pressed={viewMode === "list"}
                onClick={() => setViewMode("list")}
                className={cn(
                  "flex cursor-pointer items-center gap-1.5 px-3.5 py-2 font-label-caps text-label-caps transition-colors",
                  viewMode === "list"
                    ? "bg-on-surface text-on-primary"
                    : "text-on-surface hover:bg-surface-container"
                )}
              >
                <List className="h-[18px] w-[18px]" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Filter by legal category"
          className="flex flex-wrap items-center gap-2.5 pt-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === ""}
            onClick={() => handleCategoryChange("")}
            className={cn(
              "cursor-pointer border border-on-surface px-4 py-2 font-label-caps text-label-caps transition-colors",
              activeCategory === ""
                ? "bg-primary-container text-on-primary"
                : "bg-surface-container-lowest text-on-surface hover:bg-surface-container"
            )}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category.slug}
              type="button"
              role="tab"
              aria-selected={activeCategory === category.slug}
              onClick={() => handleCategoryChange(category.slug)}
              className={cn(
                "cursor-pointer border border-on-surface px-4 py-2 font-label-caps text-label-caps transition-colors",
                activeCategory === category.slug
                  ? "bg-primary-container text-on-primary"
                  : "bg-surface-container-lowest text-on-surface hover:bg-surface-container"
              )}
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      {/* Articles Grid / List */}
      <section className="py-12">
        {isError ? (
          <div className="border border-error bg-error-container p-10 text-center">
            <h3 className="mb-2 font-headline-md text-headline-md text-on-error-container">
              Unable to Load Briefs
            </h3>
            <p className="font-body-md text-body-md text-on-error-container">
              Please try again or reset your active filters.
            </p>
          </div>
        ) : posts.length === 0 ? (
          <div className="border border-on-surface bg-surface-container-lowest py-16 text-center">
            <Gavel
              aria-hidden="true"
              className="mx-auto mb-3 h-10 w-10 text-secondary"
            />
            <h3 className="mb-2 font-headline-md text-headline-md text-on-surface">
              No Matching Legal Briefs
            </h3>
            <p className="mb-6 font-body-md text-body-md text-on-surface-variant">
              Try adjusting your search keywords or selecting a different
              practice area.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="cursor-pointer bg-primary-container px-5 py-2.5 font-label-caps text-label-caps text-on-primary transition-colors hover:bg-primary"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div
            className={cn(
              "grid gap-gutter",
              viewMode === "grid"
                ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                : "grid-cols-1",
              isFetching && "opacity-75 transition-opacity"
            )}
          >
            {posts.map((post) => (
              <ArchiveArticleCard
                key={post.id}
                post={post}
                viewMode={viewMode}
              />
            ))}
          </div>
        )}
      </section>

      {total > 0 && (
        <ArchivePagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={handlePageChange}
        />
      )}
    </>
  );
}
