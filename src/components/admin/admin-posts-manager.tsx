"use client";

import Link from "next/link";
import { ExternalLink, Pencil, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useAdminPostsList } from "@/hooks/use-admin-posts";
import { cn } from "@/lib/cn";
import type {
  AdminPostsListData,
  DashboardPublication,
  DashboardStatusFilter,
} from "@/schemas/dashboard";
import type { PostStatus } from "@/schemas/post";

interface AdminPostsManagerProps {
  initialPosts: DashboardPublication[];
  initialTotal: number;
  initialHasMore: boolean;
  pageSize: number;
}

const STATUS_LABELS: Record<PostStatus, string> = {
  pending_review: "Pending Review",
  published: "Published",
  draft: "Draft",
  archived: "Archived",
};

const STATUS_BADGE_STYLES: Record<PostStatus, string> = {
  pending_review: "border border-gold/60 bg-gold-soft text-gold-dark",
  published: "border border-forest/30 bg-forest-soft text-forest",
  draft: "border border-rule bg-surface-container-low text-on-surface-variant",
  archived: "border border-surface-dim bg-surface-container text-secondary",
};

export function AdminPostsManager({
  initialPosts,
  initialTotal,
  initialHasMore,
  pageSize,
}: AdminPostsManagerProps) {
  const [statusFilter, setStatusFilter] =
    useState<DashboardStatusFilter>("all");
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [limit, setLimit] = useState(pageSize);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const initialData: AdminPostsListData | undefined =
    statusFilter === "all" && debouncedQuery === "" && limit === pageSize
      ? {
          posts: initialPosts,
          total: initialTotal,
          hasMore: initialHasMore,
          databaseConfigured: true,
        }
      : undefined;

  const { data, isFetching, error } = useAdminPostsList(
    { status: statusFilter, q: debouncedQuery, limit },
    initialData
  );

  const posts = data?.posts ?? initialPosts;
  const total = data?.total ?? initialTotal;
  const hasMore = data?.hasMore ?? initialHasMore;

  return (
    <div className="mx-auto max-w-container-max px-margin-mobile py-8 md:px-gutter lg:py-12">
      <header className="flex flex-col justify-between gap-4 border-b border-on-surface pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 font-label-caps text-label-caps text-primary">
            Editorial Catalog
          </p>
          <h1 className="font-headline-lg text-headline-lg text-on-surface">
            All Posts
          </h1>
          <p className="mt-2 font-body-md text-body-md text-on-surface-variant">
            Browse, search, and edit published briefs, drafts, and articles
            awaiting review.
          </p>
        </div>

        <Link
          href="/admin/posts/new"
          className="inline-flex shrink-0 items-center justify-center gap-2 bg-primary-container px-5 py-3 font-label-caps text-label-caps text-on-primary transition-colors hover:bg-primary"
        >
          <Plus aria-hidden="true" className="h-4 w-4" />
          <span>Create New Post</span>
        </Link>
      </header>

      {/* Search & Filter Controls */}
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setLimit(pageSize);
              setQuery(event.target.value);
            }}
            placeholder="Search by headline, author, slug, or category..."
            className="w-full border border-on-surface bg-surface-container-lowest py-2.5 pl-10 pr-3 font-body-md text-body-md text-on-surface placeholder:text-secondary focus:border-primary-container focus:outline-none"
          />
        </div>

        <select
          aria-label="Filter posts by status"
          value={statusFilter}
          onChange={(event) => {
            setLimit(pageSize);
            setStatusFilter(event.target.value as DashboardStatusFilter);
          }}
          className="border border-on-surface bg-surface-container-lowest px-3 py-2.5 font-label-caps text-label-caps text-on-surface focus:border-primary-container focus:outline-none"
        >
          <option value="all">ALL STATUSES</option>
          <option value="published">PUBLISHED</option>
          <option value="pending_review">PENDING REVIEW</option>
          <option value="draft">DRAFT</option>
          <option value="archived">ARCHIVED</option>
        </select>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-6 border border-error bg-error-container px-4 py-3 font-body-md text-body-md text-on-error-container"
        >
          {error.message}
        </div>
      )}

      {/* Posts Table */}
      <section className="mt-6 overflow-hidden rounded-sm border border-rule bg-surface-container-lowest shadow-[0_2px_12px_-6px_rgba(29,24,22,0.1)]">
        <div className="overflow-x-auto">
          <table
            className={cn(
              "w-full border-collapse text-left",
              isFetching && "opacity-70 transition-opacity"
            )}
          >
            <thead>
              <tr className="border-b border-on-surface bg-surface-container-low">
                <th className="px-6 py-3.5 font-label-caps text-label-caps text-on-surface">
                  Article Title
                </th>
                <th className="px-4 py-3.5 font-label-caps text-label-caps text-on-surface">
                  Category
                </th>
                <th className="px-4 py-3.5 font-label-caps text-label-caps text-on-surface">
                  Author
                </th>
                <th className="px-4 py-3.5 font-label-caps text-label-caps text-on-surface">
                  Status
                </th>
                <th className="px-4 py-3.5 font-label-caps text-label-caps text-on-surface">
                  Date
                </th>
                <th className="px-6 py-3.5 text-right font-label-caps text-label-caps text-on-surface">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-container-high">
              {posts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-12 text-center font-body-md text-body-md text-on-surface-variant"
                  >
                    {debouncedQuery || statusFilter !== "all"
                      ? "No posts match your current search or filter."
                      : "No posts yet. Create your first publication to get started."}
                  </td>
                </tr>
              ) : (
                posts.map((post) => (
                  <tr
                    key={post.id}
                    className="transition-colors hover:bg-surface-container-low"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/posts/${post.id}/edit`}
                        className="font-body-md text-body-md font-semibold text-on-surface transition-colors hover:text-primary hover:underline"
                      >
                        {post.title}
                      </Link>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-block whitespace-nowrap border border-on-surface px-2.5 py-0.5 font-label-caps text-label-caps text-on-surface">
                        {post.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-body-md text-body-md text-on-surface-variant">
                      {post.author}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 font-label-caps text-[10px]",
                          STATUS_BADGE_STYLES[post.status]
                        )}
                      >
                        {STATUS_LABELS[post.status]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-body-md text-body-md text-on-surface-variant">
                      {post.date}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/posts/${post.id}/edit`}
                          className="inline-flex items-center gap-1.5 rounded-sm border border-primary/40 bg-primary-fixed/35 px-3 py-1.5 font-label-caps text-[11px] text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white"
                        >
                          <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Link>
                        {post.status === "published" && (
                          <Link
                            href={`/articles/${post.slug}`}
                            className="inline-flex items-center gap-1 border border-on-surface px-3 py-1.5 font-label-caps text-label-caps text-on-surface transition-colors hover:bg-surface-container"
                          >
                            <span>View</span>
                            <ExternalLink
                              aria-hidden="true"
                              className="h-3 w-3"
                            />
                          </Link>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-container-high bg-surface-container-low px-6 py-4">
          <p className="font-label-caps text-label-caps text-on-surface-variant">
            Showing {posts.length} of {total} {total === 1 ? "post" : "posts"}
          </p>

          {hasMore && (
            <button
              type="button"
              disabled={isFetching}
              onClick={() => setLimit((prev) => prev + pageSize)}
              className="cursor-pointer border border-on-surface bg-surface-container-lowest px-4 py-2 font-label-caps text-label-caps text-on-surface transition-colors hover:bg-surface-container disabled:opacity-60"
            >
              {isFetching ? "Loading..." : "Load More"}
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
