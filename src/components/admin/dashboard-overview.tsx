"use client";

import Link from "next/link";
import { ArrowRight, RefreshCw } from "lucide-react";
import { useState } from "react";
import { useDashboardOverview } from "@/hooks/use-admin-posts";
import { cn } from "@/lib/cn";
import type {
  DashboardOverviewData,
  DashboardStatusFilter,
} from "@/schemas/dashboard";
import type { PostStatus } from "@/schemas/post";

interface DashboardOverviewProps {
  initialData: DashboardOverviewData;
}

const STATUS_LABELS: Record<PostStatus, string> = {
  pending_review: "Pending Review",
  published: "Published",
  draft: "Draft",
  archived: "Archived",
};

const STATUS_BADGE_STYLES: Record<PostStatus, string> = {
  pending_review: "bg-primary-fixed text-on-primary-fixed-variant",
  published: "bg-surface-container-highest text-on-surface",
  draft: "border border-outline text-on-surface-variant",
  archived: "border border-surface-dim text-secondary",
};

export function DashboardOverview({ initialData }: DashboardOverviewProps) {
  const [statusFilter, setStatusFilter] =
    useState<DashboardStatusFilter>("all");

  const { data, isFetching, error, refetch } = useDashboardOverview(
    statusFilter,
    statusFilter === initialData.statusFilter ? initialData : undefined
  );

  const current = data ?? initialData;

  return (
    <div className="mx-auto max-w-container-max px-margin-mobile py-8 md:px-gutter lg:py-12">
      {/* 1) Page Header */}
      <header className="flex flex-col justify-between gap-6 border-b border-on-surface pb-8 md:flex-row md:items-end">
        <div>
          <p className="mb-2 font-label-caps text-label-caps text-primary">
            THE MODERN ADVOCATE • ADMIN
          </p>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-headline-lg md:text-headline-lg">
            Editorial Overview
          </h1>
          <p className="mt-2 max-w-2xl font-body-lg text-body-lg text-on-surface-variant">
            Welcome back. Manage publications, track engagement, and oversee
            editorial workflows.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="inline-flex cursor-pointer items-center gap-2 border border-on-surface px-4 py-3.5 font-label-caps text-label-caps text-on-surface transition-colors hover:bg-surface-container disabled:opacity-60"
          >
            <RefreshCw
              className={cn("h-4 w-4", isFetching && "animate-spin")}
            />
            <span>Refresh</span>
          </button>

          <Link
            href="/admin/posts/new"
            className="inline-flex items-center justify-center gap-2 bg-primary-container px-6 py-3.5 font-label-caps text-label-caps text-on-primary transition-colors hover:bg-primary"
          >
            <span>+ Create New Post</span>
          </Link>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="mt-6 border border-error bg-error-container px-5 py-4 font-body-md text-body-md text-on-error-container"
        >
          {error.message}
        </div>
      )}

      {!current.databaseConfigured && (
        <div
          role="status"
          className="mt-6 border border-on-surface bg-surface-container-low px-5 py-4 font-body-md text-body-md text-on-surface"
        >
          Database is not configured. Set <code>DATABASE_URL</code> in your
          environment to view live editorial metrics.
        </div>
      )}

      {/* 2) 4-Column Live KPI Metrics Row */}
      <section
        aria-label="Key Performance Indicators"
        className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="flex flex-col justify-between border border-on-surface bg-surface-container-lowest p-6">
          <div className="flex items-center justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant">
              Published Briefs
            </span>
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 bg-primary-container"
            />
          </div>
          <div className="mt-4">
            <p className="font-display-lg text-display-lg text-on-surface">
              {current.kpis.publishedBriefs}
            </p>
            <p className="mt-1 font-body-md text-body-md text-on-surface-variant">
              +{current.kpis.publishedThisMonth} this month
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between border border-on-surface bg-surface-container-lowest p-6">
          <div className="flex items-center justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant">
              Pending Approvals
            </span>
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 bg-primary-container"
            />
          </div>
          <div className="mt-4">
            <p className="font-display-lg text-display-lg text-primary">
              {current.kpis.pendingApprovals}
            </p>
            <p className="mt-1 font-body-md text-body-md text-on-surface-variant">
              {current.kpis.pendingApprovals === 0
                ? "Queue is clear"
                : "Awaiting editorial review"}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between border border-on-surface bg-surface-container-lowest p-6">
          <div className="flex items-center justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant">
              Active Staff
            </span>
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 bg-on-surface"
            />
          </div>
          <div className="mt-4">
            <p className="font-display-lg text-display-lg text-on-surface">
              {current.kpis.activeStaff}
            </p>
            <p className="mt-1 font-body-md text-body-md text-on-surface-variant">
              Across {current.kpis.practiceAreasCount}{" "}
              {current.kpis.practiceAreasCount === 1
                ? "practice area"
                : "practice areas"}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-between border border-on-surface bg-surface-container-lowest p-6">
          <div className="flex items-center justify-between">
            <span className="font-label-caps text-label-caps text-on-surface-variant">
              Subscribers
            </span>
            <span
              aria-hidden="true"
              className="inline-block h-2 w-2 bg-on-surface"
            />
          </div>
          <div className="mt-4">
            <p className="font-display-lg text-display-lg text-on-surface">
              {current.kpis.newsletterSubscribers}
            </p>
            <p className="mt-1 font-body-md text-body-md text-on-surface-variant">
              +{current.kpis.subscribersThisMonth} this month •{" "}
              {current.kpis.commentsCount}{" "}
              {current.kpis.commentsCount === 1 ? "comment" : "comments"}
            </p>
          </div>
        </div>
      </section>

      {/* Main Workspace Grid: Table + Quick Actions Panel */}
      <div className="mt-10 grid grid-cols-1 items-start gap-8 xl:grid-cols-12">
        {/* 3) Recent Publications & Drafts Table */}
        <section className="border border-on-surface bg-surface-container-lowest xl:col-span-8">
          <div className="flex flex-col justify-between gap-4 border-b border-on-surface px-6 py-5 sm:flex-row sm:items-center">
            <div className="border-l-2 border-primary-container pl-3">
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Recent Publications &amp; Drafts
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as DashboardStatusFilter)
                }
                className="border border-on-surface bg-surface px-3 py-2 font-label-caps text-label-caps text-on-surface focus:border-primary-container focus:outline-none focus:ring-0"
              >
                <option value="all">ALL STATUSES</option>
                <option value="published">PUBLISHED</option>
                <option value="pending_review">PENDING REVIEW</option>
                <option value="draft">DRAFT</option>
                <option value="archived">ARCHIVED</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table
              className={cn(
                "w-full border-collapse text-left",
                isFetching && "opacity-75 transition-opacity"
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
                {current.publications.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-6 py-10 text-center font-body-md text-body-md text-on-surface-variant"
                    >
                      {statusFilter === "all"
                        ? "No publications found in the database yet."
                        : "No publications match this status filter."}
                    </td>
                  </tr>
                ) : (
                  current.publications.map((item) => (
                    <tr
                      key={item.id}
                      className="transition-colors hover:bg-surface-container-low"
                    >
                      <td className="px-6 py-4">
                        <p className="font-body-md text-body-md font-semibold text-on-surface">
                          {item.title}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-block border border-on-surface px-2.5 py-0.5 font-label-caps text-label-caps text-on-surface">
                          {item.category}
                        </span>
                      </td>
                      <td className="px-4 py-4 font-body-md text-body-md text-on-surface-variant">
                        {item.author}
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={cn(
                            "inline-block whitespace-nowrap px-2.5 py-0.5 font-label-caps text-label-caps",
                            STATUS_BADGE_STYLES[item.status]
                          )}
                        >
                          {STATUS_LABELS[item.status]}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 font-body-md text-body-md text-on-surface-variant">
                        {item.date}
                      </td>
                      <td className="whitespace-nowrap px-6 py-4 text-right">
                        <Link
                          href={`/admin/posts/${item.id}/edit`}
                          className="mr-3 font-label-caps text-label-caps text-primary hover:underline"
                        >
                          Edit
                        </Link>
                        {item.status === "published" && (
                          <Link
                            href={`/articles/${item.slug}`}
                            className="font-label-caps text-label-caps text-on-surface hover:underline"
                          >
                            View
                          </Link>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* 4) Compact Quick Actions & Live Editorial Activity Panel */}
        <aside className="flex flex-col gap-6 xl:col-span-4">
          {/* Quick Actions */}
          <div className="border border-on-surface bg-surface-container-lowest p-6">
            <div className="mb-5 border-l-2 border-primary-container pl-3">
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Quick Actions
              </h2>
            </div>

            <div className="flex flex-col gap-3">
              <Link
                href="/admin/approvals"
                className="flex items-center justify-between border border-on-surface bg-surface p-4 transition-colors hover:bg-surface-container"
              >
                <div>
                  <p className="font-label-caps text-label-caps text-primary">
                    REVIEW QUEUE
                  </p>
                  <p className="mt-0.5 font-body-md text-body-md font-semibold text-on-surface">
                    Pending Approvals ({current.kpis.pendingApprovals})
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="h-5 w-5 text-on-surface"
                />
              </Link>

              <Link
                href="/admin/categories"
                className="flex items-center justify-between border border-on-surface bg-surface p-4 transition-colors hover:bg-surface-container"
              >
                <div>
                  <p className="font-label-caps text-label-caps text-on-surface-variant">
                    TAXONOMY
                  </p>
                  <p className="mt-0.5 font-body-md text-body-md font-semibold text-on-surface">
                    Manage Categories ({current.kpis.practiceAreasCount})
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="h-5 w-5 text-on-surface"
                />
              </Link>

              <Link
                href="/admin/staff"
                className="flex items-center justify-between border border-on-surface bg-surface p-4 transition-colors hover:bg-surface-container"
              >
                <div>
                  <p className="font-label-caps text-label-caps text-on-surface-variant">
                    CONTRIBUTORS
                  </p>
                  <p className="mt-0.5 font-body-md text-body-md font-semibold text-on-surface">
                    Manage Staff &amp; Roles ({current.kpis.activeStaff})
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="h-5 w-5 text-on-surface"
                />
              </Link>
            </div>
          </div>

          {/* Live Editorial Activity */}
          <div className="border border-on-surface bg-surface-container-low p-6">
            <h3 className="border-b border-on-surface pb-3 font-label-caps text-label-caps text-on-surface">
              Editorial Activity
            </h3>

            {current.activity.length === 0 ? (
              <p className="mt-4 font-body-md text-body-md text-on-surface-variant">
                No recent editorial activity recorded yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {current.activity.map((entry) => (
                  <li key={entry.id} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-2 h-1.5 w-1.5 shrink-0",
                        entry.highlight
                          ? "bg-primary-container"
                          : "bg-on-surface"
                      )}
                    />
                    <div>
                      <p className="font-body-md text-body-md text-on-surface">
                        <span className="font-semibold">{entry.actor}</span>{" "}
                        {entry.action}
                      </p>
                      <p
                        suppressHydrationWarning
                        className="mt-1 font-label-caps text-label-caps text-on-surface-variant"
                      >
                        {entry.timestamp}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
