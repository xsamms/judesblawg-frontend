"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ClipboardCheck,
  ExternalLink,
  MailCheck,
  Pencil,
  Plus,
  RefreshCw,
  Users,
} from "lucide-react";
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
  pending_review: "border border-gold/60 bg-gold-soft text-gold-dark",
  published: "border border-forest/30 bg-forest-soft text-forest",
  draft: "border border-rule bg-surface-container-low text-on-surface-variant",
  archived: "border border-surface-dim bg-surface-container text-secondary",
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
    <div className="mx-auto max-w-container-max px-margin-mobile py-8 md:px-gutter lg:py-10">
      {/* 1) Page Header */}
      <header className="flex flex-col justify-between gap-6 border-b-2 border-ink-surface pb-7 md:flex-row md:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-2">
            <span
              aria-hidden="true"
              className="h-2 w-2 rotate-45 bg-gradient-to-br from-primary-container to-gold"
            />
            <p className="font-label-caps text-label-caps text-primary">
              The Modern Advocate • Admin
            </p>
          </div>
          <h1 className="font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-headline-lg md:text-headline-lg">
            Editorial Overview
          </h1>
          <p className="mt-1.5 max-w-2xl font-body-md text-body-md text-on-surface-variant">
            Manage publications, track readership engagement, and oversee
            editorial workflows.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={isFetching}
            onClick={() => void refetch()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-sm border border-rule bg-surface-container-lowest px-4 py-3 font-label-caps text-label-caps text-on-surface shadow-xs transition-colors hover:border-primary hover:text-primary disabled:opacity-60"
          >
            <RefreshCw
              className={cn("h-4 w-4", isFetching && "animate-spin")}
            />
            <span>Refresh</span>
          </button>

          <Link
            href="/admin/posts/new"
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-gradient-to-r from-primary-container to-primary px-5 py-3 font-label-caps text-label-caps text-white shadow-sm transition-all hover:from-primary hover:to-crimson-deep hover:shadow-md"
          >
            <Plus aria-hidden="true" className="h-4 w-4 text-gold-bright" />
            <span>Create New Post</span>
          </Link>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="mt-6 rounded-sm border border-error bg-error-container px-5 py-4 font-body-md text-body-md text-on-error-container"
        >
          {error.message}
        </div>
      )}

      {!current.databaseConfigured && (
        <div
          role="status"
          className="mt-6 rounded-sm border border-gold/60 bg-gold-soft px-5 py-4 font-body-md text-body-md text-on-surface"
        >
          Database is not configured. Set <code>DATABASE_URL</code> in your
          environment to view live editorial metrics.
        </div>
      )}

      {/* 2) 4-Column Color-Accented KPI Metrics Row */}
      <section
        aria-label="Key Performance Indicators"
        className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
      >
        <div className="relative overflow-hidden rounded-sm border border-rule bg-surface-container-lowest p-6 shadow-[0_2px_10px_-4px_rgba(29,24,22,0.08)]">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary-container to-primary"
          />
          <div className="flex items-center justify-between">
            <span className="font-label-caps text-[11px] text-on-surface-variant">
              Published Briefs
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-primary-fixed text-primary">
              <BookOpen aria-hidden="true" className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-display-lg text-[40px] font-bold leading-none text-on-surface">
              {current.kpis.publishedBriefs}
            </p>
            <p className="mt-2 font-body-md text-sm text-on-surface-variant">
              +{current.kpis.publishedThisMonth} this month
            </p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-sm border border-rule bg-surface-container-lowest p-6 shadow-[0_2px_10px_-4px_rgba(29,24,22,0.08)]">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-gold to-gold-bright"
          />
          <div className="flex items-center justify-between">
            <span className="font-label-caps text-[11px] text-on-surface-variant">
              Pending Approvals
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-gold-soft text-gold-dark">
              <ClipboardCheck aria-hidden="true" className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-display-lg text-[40px] font-bold leading-none text-primary">
              {current.kpis.pendingApprovals}
            </p>
            <p className="mt-2 font-body-md text-sm text-on-surface-variant">
              {current.kpis.pendingApprovals === 0
                ? "Queue is clear"
                : "Awaiting editorial review"}
            </p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-sm border border-rule bg-surface-container-lowest p-6 shadow-[0_2px_10px_-4px_rgba(29,24,22,0.08)]">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-ink-surface"
          />
          <div className="flex items-center justify-between">
            <span className="font-label-caps text-[11px] text-on-surface-variant">
              Active Staff
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-surface-container text-ink-surface">
              <Users aria-hidden="true" className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-display-lg text-[40px] font-bold leading-none text-on-surface">
              {current.kpis.activeStaff}
            </p>
            <p className="mt-2 font-body-md text-sm text-on-surface-variant">
              Across {current.kpis.practiceAreasCount}{" "}
              {current.kpis.practiceAreasCount === 1
                ? "practice area"
                : "practice areas"}
            </p>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-sm border border-rule bg-surface-container-lowest p-6 shadow-[0_2px_10px_-4px_rgba(29,24,22,0.08)]">
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-1 bg-forest"
          />
          <div className="flex items-center justify-between">
            <span className="font-label-caps text-[11px] text-on-surface-variant">
              Subscribers
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-sm bg-forest-soft text-forest">
              <MailCheck aria-hidden="true" className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-4">
            <p className="font-display-lg text-[40px] font-bold leading-none text-on-surface">
              {current.kpis.newsletterSubscribers}
            </p>
            <p className="mt-2 font-body-md text-sm text-on-surface-variant">
              +{current.kpis.subscribersThisMonth} this month •{" "}
              {current.kpis.commentsCount}{" "}
              {current.kpis.commentsCount === 1 ? "comment" : "comments"}
            </p>
          </div>
        </div>
      </section>

      {/* 3) Recent Publications & Drafts Table (Full width so Edit/View actions are always visible) */}
      <section className="mt-8 overflow-hidden rounded-sm border border-rule bg-surface-container-lowest shadow-[0_2px_12px_-6px_rgba(29,24,22,0.1)]">
        <div className="flex flex-col justify-between gap-4 border-b border-rule bg-surface-bright px-6 py-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="h-6 w-1 rounded-xs bg-gradient-to-b from-primary-container to-gold"
            />
            <h2 className="font-headline-md text-[22px] font-bold text-on-surface">
              Recent Publications &amp; Drafts
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as DashboardStatusFilter)
              }
              className="rounded-sm border border-rule bg-surface-container-lowest px-3 py-2 font-label-caps text-[11px] text-on-surface focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
            >
              <option value="all">ALL STATUSES</option>
              <option value="published">PUBLISHED</option>
              <option value="pending_review">PENDING REVIEW</option>
              <option value="draft">DRAFT</option>
              <option value="archived">ARCHIVED</option>
            </select>

            <Link
              href="/admin/posts"
              className="inline-flex items-center gap-1.5 rounded-sm border border-primary/30 bg-primary-fixed/40 px-3.5 py-2 font-label-caps text-[11px] text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white"
            >
              <span>All Posts</span>
              <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
            </Link>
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
              <tr className="border-b border-rule bg-surface-container-low">
                <th className="px-6 py-3.5 font-label-caps text-[11px] text-on-surface-variant">
                  Article Title
                </th>
                <th className="px-4 py-3.5 font-label-caps text-[11px] text-on-surface-variant">
                  Category
                </th>
                <th className="px-4 py-3.5 font-label-caps text-[11px] text-on-surface-variant">
                  Author
                </th>
                <th className="px-4 py-3.5 font-label-caps text-[11px] text-on-surface-variant">
                  Status
                </th>
                <th className="px-4 py-3.5 font-label-caps text-[11px] text-on-surface-variant">
                  Date
                </th>
                <th className="px-6 py-3.5 text-right font-label-caps text-[11px] text-on-surface-variant">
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
                    className="transition-colors hover:bg-surface-container-low/65"
                  >
                    <td className="px-6 py-4">
                      <Link
                        href={`/admin/posts/${item.id}/edit`}
                        className="font-body-md text-[15px] font-semibold text-on-surface transition-colors hover:text-primary hover:underline"
                      >
                        {item.title}
                      </Link>
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-block whitespace-nowrap rounded-sm border border-rule bg-surface px-2.5 py-0.5 font-label-caps text-[10px] text-on-surface">
                        {item.category}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-body-md text-sm text-on-surface-variant">
                      {item.author}
                    </td>
                    <td className="px-4 py-4">
                      <span
                        className={cn(
                          "inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 font-label-caps text-[10px]",
                          STATUS_BADGE_STYLES[item.status]
                        )}
                      >
                        {STATUS_LABELS[item.status]}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-4 font-body-md text-sm text-on-surface-variant">
                      {item.date}
                    </td>
                    <td className="whitespace-nowrap px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/admin/posts/${item.id}/edit`}
                          className="inline-flex items-center gap-1.5 rounded-sm border border-primary/40 bg-primary-fixed/35 px-3 py-1.5 font-label-caps text-[11px] text-primary transition-colors hover:border-primary hover:bg-primary hover:text-white"
                        >
                          <Pencil aria-hidden="true" className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </Link>
                        {item.status === "published" && (
                          <Link
                            href={`/articles/${item.slug}`}
                            className="inline-flex items-center gap-1 rounded-sm border border-rule bg-surface px-3 py-1.5 font-label-caps text-[11px] text-on-surface transition-colors hover:border-ink-surface hover:bg-surface-container"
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
      </section>

      {/* 4) Quick Actions & Live Editorial Activity */}
      <div className="mt-8 grid grid-cols-1 items-start gap-8 md:grid-cols-2">
        {/* Quick Actions */}
        <div className="overflow-hidden rounded-sm border border-rule bg-surface-container-lowest shadow-[0_2px_12px_-6px_rgba(29,24,22,0.1)]">
          <div className="h-1 w-full bg-gradient-to-r from-primary-container to-gold" />
          <div className="p-6">
            <h2 className="mb-5 font-headline-md text-[22px] font-bold text-on-surface">
              Quick Actions
            </h2>

            <div className="flex flex-col gap-3">
              <Link
                href="/admin/posts"
                className="group flex items-center justify-between rounded-sm border border-rule bg-surface p-4 transition-all hover:border-primary/40 hover:bg-primary-fixed/25"
              >
                <div>
                  <p className="font-label-caps text-[10px] text-primary">
                    PUBLICATIONS
                  </p>
                  <p className="mt-0.5 font-body-md text-[15px] font-semibold text-on-surface">
                    Manage &amp; Edit All Posts
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="h-5 w-5 text-primary transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/admin/approvals"
                className="group flex items-center justify-between rounded-sm border border-rule bg-surface p-4 transition-all hover:border-gold hover:bg-gold-soft/50"
              >
                <div>
                  <p className="font-label-caps text-[10px] text-gold-dark">
                    REVIEW QUEUE
                  </p>
                  <p className="mt-0.5 font-body-md text-[15px] font-semibold text-on-surface">
                    Pending Approvals ({current.kpis.pendingApprovals})
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="h-5 w-5 text-gold-dark transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/admin/categories"
                className="group flex items-center justify-between rounded-sm border border-rule bg-surface p-4 transition-all hover:border-forest/40 hover:bg-forest-soft/50"
              >
                <div>
                  <p className="font-label-caps text-[10px] text-forest">
                    TAXONOMY
                  </p>
                  <p className="mt-0.5 font-body-md text-[15px] font-semibold text-on-surface">
                    Manage Categories ({current.kpis.practiceAreasCount})
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="h-5 w-5 text-forest transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/admin/staff"
                className="group flex items-center justify-between rounded-sm border border-rule bg-surface p-4 transition-all hover:border-ink-surface/40 hover:bg-surface-container"
              >
                <div>
                  <p className="font-label-caps text-[10px] text-on-surface-variant">
                    CONTRIBUTORS
                  </p>
                  <p className="mt-0.5 font-body-md text-[15px] font-semibold text-on-surface">
                    Manage Staff &amp; Roles ({current.kpis.activeStaff})
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="h-5 w-5 text-on-surface transition-transform group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
        </div>

        {/* Live Editorial Activity */}
        <div className="overflow-hidden rounded-sm border border-rule bg-surface-container-lowest shadow-[0_2px_12px_-6px_rgba(29,24,22,0.1)]">
          <div className="h-1 w-full bg-ink-surface" />
          <div className="p-6">
            <h3 className="mb-4 border-b border-surface-container-high pb-3 font-headline-md text-[22px] font-bold text-on-surface">
              Editorial Activity
            </h3>

            {current.activity.length === 0 ? (
              <p className="font-body-md text-body-md text-on-surface-variant">
                No recent editorial activity recorded yet.
              </p>
            ) : (
              <ul className="divide-y divide-surface-container-high">
                {current.activity.map((entry) => (
                  <li key={entry.id} className="flex items-start gap-3 py-3.5 first:pt-1 last:pb-1">
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-2 h-2 w-2 shrink-0 rotate-45",
                        entry.highlight
                          ? "bg-primary-container"
                          : "bg-gold"
                      )}
                    />
                    <div>
                      <p className="font-body-md text-sm leading-relaxed text-on-surface">
                        <span className="font-semibold">{entry.actor}</span>{" "}
                        {entry.action}
                      </p>
                      <p
                        suppressHydrationWarning
                        className="mt-1 font-label-caps text-[10px] text-on-surface-variant"
                      >
                        {entry.timestamp}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
