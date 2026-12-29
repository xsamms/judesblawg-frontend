import { cn } from "@/lib/cn";

interface SkeletonProps {
  className?: string;
  tone?: "light" | "dark";
}

export function Skeleton({ className, tone = "light" }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "rounded-sm",
        tone === "dark" ? "skeleton-shimmer-dark" : "skeleton-shimmer",
        className
      )}
    />
  );
}

export function HeaderSkeleton() {
  return (
    <header
      aria-busy="true"
      aria-label="Loading navigation"
      className="sticky top-0 z-50 w-full shadow-[0_6px_24px_-16px_rgba(29,24,22,0.22)]"
    >
      <div className="h-8 bg-ink-surface">
        <div className="mx-auto flex h-full max-w-container-max items-center justify-between px-margin-mobile md:px-gutter">
          <Skeleton tone="dark" className="h-2.5 w-32" />
          <div className="hidden gap-4 sm:flex">
            <Skeleton tone="dark" className="h-2.5 w-20" />
            <Skeleton tone="dark" className="h-2.5 w-16" />
          </div>
        </div>
      </div>
      <div className="border-b border-rule bg-surface-bright">
        <div className="mx-auto flex h-20 max-w-container-max items-center justify-between px-margin-mobile md:px-gutter">
          <div className="flex items-center gap-3">
            <Skeleton className="h-11 w-11" />
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-32" />
              <Skeleton className="h-2.5 w-24" />
            </div>
          </div>
          <div className="hidden gap-6 lg:flex">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3.5 w-20" />
            <Skeleton className="h-3.5 w-24" />
          </div>
          <Skeleton className="hidden h-9 w-28 md:block" />
        </div>
      </div>
      <div className="h-[2px] w-full bg-gradient-to-r from-crimson-deep via-gold to-crimson-deep opacity-85" />
    </header>
  );
}

export function ArticleCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-sm border border-rule bg-surface-container-lowest shadow-[0_2px_10px_-4px_rgba(29,24,22,0.08)]">
      <Skeleton className="h-52 w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-5 w-11/12" />
        <Skeleton className="h-5 w-3/4" />
        <div className="flex items-center justify-between border-t border-surface-container-high pt-3.5">
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}

export function ArticleGridSkeleton({
  count = 6,
  columns = 3,
}: {
  count?: number;
  columns?: 2 | 3;
}) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading publications"
      className={cn(
        "grid grid-cols-1 gap-7 md:grid-cols-2",
        columns === 3 && "lg:grid-cols-3"
      )}
    >
      <span className="sr-only">Loading...</span>
      {Array.from({ length: count }).map((_, index) => (
        <ArticleCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <main
      role="status"
      aria-busy="true"
      aria-label="Loading home page"
      className="mx-auto grid w-full max-w-container-max flex-grow grid-cols-1 gap-8 px-margin-mobile py-12 md:px-gutter md:py-16 lg:grid-cols-12"
    >
      <span className="sr-only">Loading...</span>
      <div className="flex flex-col gap-12 lg:col-span-8">
        {/* Featured Hero Skeleton */}
        <div className="overflow-hidden rounded-sm border border-rule bg-surface-container-lowest shadow-sm">
          <div className="h-1 w-full bg-gradient-to-r from-primary-container via-gold to-primary-container" />
          <div className="flex min-h-[420px] flex-col justify-end gap-5 p-7 md:min-h-[460px] md:p-11">
            <Skeleton className="h-6 w-52" />
            <div className="space-y-3">
              <Skeleton className="h-10 w-11/12" />
              <Skeleton className="h-10 w-4/5" />
            </div>
            <Skeleton className="h-5 w-3/4" />
            <div className="mt-2 flex items-center justify-between border-t border-surface-container-high pt-5">
              <Skeleton className="h-4 w-48" />
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        </div>

        {/* Latest Publications Skeleton */}
        <div className="flex flex-col gap-8">
          <div className="flex items-center justify-between border-b-2 border-rule pb-4">
            <Skeleton className="h-7 w-52" />
            <Skeleton className="h-9 w-36" />
          </div>
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, index) => (
              <ArticleCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </div>

      {/* Sidebar Skeleton */}
      <aside className="flex flex-col gap-8 lg:col-span-4">
        <div className="rounded-sm border border-rule bg-surface-container-lowest p-6">
          <Skeleton className="mb-3 h-3 w-32" />
          <Skeleton className="h-11 w-full" />
        </div>

        <div className="overflow-hidden rounded-sm border border-rule bg-surface-container-lowest">
          <div className="h-1 w-full bg-gradient-to-r from-primary-container to-gold" />
          <div className="space-y-3 p-6">
            <Skeleton className="mb-4 h-6 w-36" />
            {Array.from({ length: 4 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full" />
            ))}
          </div>
        </div>

        <div className="overflow-hidden rounded-sm border border-rule bg-surface-container-lowest">
          <div className="h-1 w-full bg-ink-surface" />
          <div className="space-y-4 p-6">
            <Skeleton className="h-6 w-28" />
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex gap-4 pt-2">
                <Skeleton className="h-9 w-9 shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-28" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </main>
  );
}

export function ArticleDetailSkeleton() {
  return (
    <main
      role="status"
      aria-busy="true"
      aria-label="Loading article"
      className="mx-auto mt-8 flex w-full max-w-container-max flex-grow flex-col gap-8 px-margin-mobile pb-section-gap md:px-gutter lg:flex-row"
    >
      <span className="sr-only">Loading...</span>
      {/* Sidebar Skeleton */}
      <aside className="hidden space-y-6 lg:block lg:w-64 xl:w-72">
        <div className="space-y-3 rounded-sm border border-rule bg-surface-container-lowest p-5">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-8 w-full" />
        </div>
        <div className="rounded-sm border border-rule bg-surface-container-lowest p-5">
          <Skeleton className="h-10 w-full" />
        </div>
      </aside>

      {/* Main Content Skeleton */}
      <div className="min-w-0 flex-grow space-y-8 lg:w-3/4">
        <div className="space-y-4 border-b border-rule pb-6">
          <Skeleton className="h-11 w-11/12" />
          <Skeleton className="h-11 w-3/4" />
          <div className="flex items-center justify-between pt-2">
            <Skeleton className="h-4 w-52" />
            <Skeleton className="h-7 w-28" />
          </div>
        </div>

        <Skeleton className="aspect-[16/9] w-full" />

        <div className="space-y-4">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-5/6" />
          <div className="pt-2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
    </main>
  );
}

export function CategoriesGridSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading practice areas"
      className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      <span className="sr-only">Loading...</span>
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="space-y-4 rounded-sm border border-rule bg-surface-container-lowest p-6"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-32" />
            <Skeleton className="h-5 w-16" />
          </div>
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-24 pt-2" />
        </div>
      ))}
    </div>
  );
}

export function ArchivesBrowserSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading legal archives"
      className="space-y-8"
    >
      <span className="sr-only">Loading...</span>
      <div className="flex flex-col gap-4 rounded-sm border border-rule bg-surface-container-lowest p-5 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-9 w-24" />
          ))}
        </div>
        <Skeleton className="h-10 w-full md:w-72" />
      </div>
      <ArticleGridSkeleton count={6} columns={3} />
    </div>
  );
}

export function FeaturedHistorySkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading featured insights"
      className="space-y-10"
    >
      <span className="sr-only">Loading...</span>
      <Skeleton className="h-[340px] w-full" />
      <ArticleGridSkeleton count={3} columns={3} />
    </div>
  );
}

export function DispatchPreviewSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading dispatch preview"
      className="space-y-4 rounded-sm border border-rule bg-surface-container-lowest p-8"
    >
      <span className="sr-only">Loading...</span>
      <Skeleton className="h-3.5 w-40" />
      <Skeleton className="h-6 w-11/12" />
      <Skeleton className="h-3 w-48" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <Skeleton className="h-10 w-40" />
    </div>
  );
}

export function CategoryDetailSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading practice area"
      className="flex flex-col gap-10"
    >
      <span className="sr-only">Loading...</span>
      <div className="space-y-4 border-b border-rule pb-8">
        <Skeleton className="h-3.5 w-28" />
        <Skeleton className="h-12 w-72" />
        <Skeleton className="h-5 w-full max-w-xl" />
      </div>
      <ArticleGridSkeleton count={6} columns={3} />
    </div>
  );
}

export function AdminDashboardSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading editorial overview"
      className="mx-auto max-w-container-max px-margin-mobile py-8 md:px-gutter lg:py-10"
    >
      <span className="sr-only">Loading...</span>
      <div className="flex flex-col justify-between gap-4 border-b-2 border-rule pb-7 md:flex-row md:items-end">
        <div className="space-y-2.5">
          <Skeleton className="h-3 w-44" />
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-4 w-80" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-11 w-28" />
          <Skeleton className="h-11 w-40" />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="space-y-4 rounded-sm border border-rule bg-surface-container-lowest p-6"
          >
            <div className="flex items-center justify-between">
              <Skeleton className="h-3 w-28" />
              <Skeleton className="h-9 w-9" />
            </div>
            <Skeleton className="h-10 w-16" />
            <Skeleton className="h-3.5 w-32" />
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-sm border border-rule bg-surface-container-lowest">
        <div className="flex items-center justify-between border-b border-rule px-6 py-5">
          <Skeleton className="h-6 w-56" />
          <div className="flex gap-3">
            <Skeleton className="h-9 w-32" />
            <Skeleton className="h-9 w-24" />
          </div>
        </div>
        <div className="divide-y divide-surface-container-high p-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <Skeleton className="h-4 w-2/5" />
              <Skeleton className="h-5 w-20" />
              <Skeleton className="hidden h-4 w-24 sm:block" />
              <Skeleton className="h-5 w-20 rounded-full" />
              <Skeleton className="h-8 w-20" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminShellSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading admin workspace"
      className="flex min-h-screen flex-col bg-surface lg:flex-row"
    >
      <span className="sr-only">Loading...</span>
      {/* Mobile Header Skeleton */}
      <div className="flex h-16 items-center justify-between bg-ink-surface px-margin-mobile lg:hidden">
        <div className="flex items-center gap-3">
          <Skeleton tone="dark" className="h-8 w-8" />
          <Skeleton tone="dark" className="h-4 w-28" />
        </div>
        <Skeleton tone="dark" className="h-8 w-8" />
      </div>

      {/* Sidebar Skeleton */}
      <aside className="hidden w-72 shrink-0 flex-col justify-between bg-ink-surface px-5 py-7 lg:flex">
        <div>
          <div className="flex items-center gap-3 border-b border-white/10 pb-6">
            <Skeleton tone="dark" className="h-10 w-10" />
            <div className="space-y-1.5">
              <Skeleton tone="dark" className="h-4 w-28" />
              <Skeleton tone="dark" className="h-2.5 w-20" />
            </div>
          </div>
          <div className="mt-7 space-y-2.5">
            {Array.from({ length: 6 }).map((_, index) => (
              <Skeleton key={index} tone="dark" className="h-10 w-full" />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-white/10 pt-5">
          <div className="space-y-1.5">
            <Skeleton tone="dark" className="h-3 w-28" />
            <Skeleton tone="dark" className="h-3 w-16" />
          </div>
          <Skeleton tone="dark" className="h-10 w-10" />
        </div>
      </aside>

      {/* Main Content Skeleton */}
      <main className="min-w-0 flex-1">
        <AdminDashboardSkeleton />
      </main>
    </div>
  );
}

export function AdminTablePageSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading records"
      className="mx-auto max-w-container-max px-margin-mobile py-8 md:px-gutter lg:py-10"
    >
      <span className="sr-only">Loading...</span>
      <div className="flex flex-col justify-between gap-4 border-b-2 border-rule pb-6 sm:flex-row sm:items-end">
        <div className="space-y-2.5">
          <Skeleton className="h-3 w-32" />
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-4 w-80" />
        </div>
        <Skeleton className="h-11 w-40" />
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <Skeleton className="h-11 flex-1" />
        <Skeleton className="h-11 w-full sm:w-44" />
      </div>

      <div className="mt-6 rounded-sm border border-rule bg-surface-container-lowest p-6">
        <div className="divide-y divide-surface-container-high">
          {Array.from({ length: rows }).map((_, index) => (
            <div
              key={index}
              className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0"
            >
              <div className="space-y-2">
                <Skeleton className="h-5 w-64" />
                <Skeleton className="h-3 w-40" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-6 w-24 rounded-full" />
                <Skeleton className="h-8 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AdminEditorSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading editor"
      className="mx-auto max-w-container-max px-margin-mobile py-8 md:px-gutter lg:py-10"
    >
      <span className="sr-only">Loading...</span>
      <div className="flex flex-col justify-between gap-4 border-b-2 border-rule pb-5 sm:flex-row sm:items-end">
        <div className="space-y-2">
          <Skeleton className="h-9 w-56" />
          <Skeleton className="h-4 w-72" />
        </div>
        <div className="flex gap-3">
          <Skeleton className="h-11 w-28" />
          <Skeleton className="h-11 w-32" />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 xl:grid-cols-3">
        <div className="space-y-5 rounded-sm border border-rule bg-surface-container-lowest p-6 xl:col-span-2">
          <Skeleton className="h-3.5 w-24" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>

        <div className="space-y-6">
          <div className="space-y-4 rounded-sm border border-rule bg-surface-container-lowest p-6">
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
          <Skeleton className="h-56 w-full" />
        </div>
      </div>
    </div>
  );
}

export function AuthCardSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Loading form"
      className="relative w-full max-w-md overflow-hidden rounded-sm border border-gold/40 bg-surface-bright p-8 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.65)] sm:p-11"
    >
      <span className="sr-only">Loading...</span>
      <div className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-primary-container via-gold to-primary-container" />
      <div className="mb-8 flex flex-col items-center gap-3">
        <Skeleton className="h-20 w-20" />
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-3 w-44" />
      </div>
      <div className="space-y-5">
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-12 w-full" />
      </div>
    </div>
  );
}
