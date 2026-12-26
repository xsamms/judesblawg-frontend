"use client";

import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Eye,
  RefreshCw,
  User,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ReviewBriefModal } from "@/components/admin/review-brief-modal";
import {
  usePendingApprovals,
  useUpdatePostStatus,
} from "@/hooks/use-admin-posts";
import { cn } from "@/lib/cn";
import type {
  PendingApprovalItem,
  PendingApprovalsResponse,
} from "@/schemas/approvals";
import type { AdminRole } from "@/schemas/auth";

interface ApprovalsQueueProps {
  initialData: PendingApprovalsResponse;
  userRole: AdminRole;
}

export function ApprovalsQueue({ initialData, userRole }: ApprovalsQueueProps) {
  const router = useRouter();
  const [page, setPage] = useState(initialData.page);
  const [selectedItem, setSelectedItem] = useState<PendingApprovalItem | null>(
    null
  );
  const [banner, setBanner] = useState<string | null>(null);

  const canApprove = userRole === "SUPER_ADMIN" || userRole === "EDITOR";

  const { data, isFetching, refetch, error } = usePendingApprovals(
    page,
    page === initialData.page ? initialData : undefined
  );

  const updateStatus = useUpdatePostStatus();

  const current = data ?? initialData;

  const handleStatusChange = (
    id: string,
    status: "published" | "draft",
    label: string
  ) => {
    setBanner(null);
    updateStatus.mutate(
      { id, status },
      {
        onSuccess: (result) => {
          setSelectedItem(null);
          setBanner(`"${result.post.title}" has been ${label}.`);
          router.refresh();
        },
      }
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-container-max flex-col gap-section-gap p-margin-mobile md:p-gutter lg:p-[48px]">
      {/* Header Section */}
      <header className="flex flex-col items-start justify-between gap-6 border-b border-on-surface pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="mb-2 font-headline-lg-mobile text-headline-lg-mobile text-on-surface md:font-display-lg md:text-display-lg">
            Pending Approvals
          </h1>
          <p className="font-body-lg text-body-lg text-secondary">
            Review and authorize draft submissions for publication.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <span className="font-label-caps text-label-caps text-secondary">
            Total Pending: {current.totalPending}
          </span>
          <button
            type="button"
            disabled={isFetching}
            onClick={() => {
              setBanner(null);
              void refetch();
            }}
            className="flex cursor-pointer items-center gap-2 rounded bg-primary-container px-6 py-3 font-label-caps text-label-caps text-on-primary transition-colors duration-200 hover:bg-primary disabled:opacity-60"
          >
            <RefreshCw
              className={cn("h-[18px] w-[18px]", isFetching && "animate-spin")}
            />
            SYNC
          </button>
        </div>
      </header>

      {(banner || error || updateStatus.error) && (
        <div
          role={error || updateStatus.error ? "alert" : "status"}
          className={cn(
            "border px-5 py-4 font-body-md text-body-md",
            error || updateStatus.error
              ? "border-error bg-error-container text-on-error-container"
              : "border-on-surface bg-surface-container-low text-on-surface"
          )}
        >
          {error?.message ?? updateStatus.error?.message ?? banner}
        </div>
      )}

      {/* Bento Grid Metrics */}
      <section
        aria-label="Queue Breakdown"
        className="grid grid-cols-1 gap-6 md:grid-cols-3"
      >
        {current.categoryMetrics.slice(0, 2).map((metric) => (
          <div
            key={metric.name}
            className="flex h-32 flex-col justify-between border border-[#1A1A1A] bg-surface p-6"
          >
            <div className="font-label-caps text-label-caps uppercase text-secondary">
              {metric.name} Law
            </div>
            <div className="font-headline-lg text-headline-lg text-primary">
              {metric.count}
              <span className="ml-2 font-body-md text-body-md text-on-surface">
                {metric.count === 1 ? "Draft" : "Drafts"}
              </span>
            </div>
          </div>
        ))}

        <div className="relative flex h-32 flex-col justify-between overflow-hidden border border-[#1A1A1A] bg-surface p-6">
          <div
            aria-hidden="true"
            className="absolute right-0 top-0 h-full w-2 bg-primary-container"
          />
          <div className="font-label-caps text-label-caps uppercase text-secondary">
            High Priority
          </div>
          <div className="font-headline-lg text-headline-lg text-error">
            {current.urgentCount}
            <span className="ml-2 font-body-md text-body-md text-on-surface">
              Needs Urgent Review
            </span>
          </div>
        </div>
      </section>

      {/* Submission Queue */}
      <section className="flex flex-col gap-4">
        <h2 className="mb-4 border-b border-surface-container-high pb-2 font-headline-md text-headline-md">
          Submission Queue
        </h2>

        {current.items.length === 0 ? (
          <div className="border border-[#1A1A1A] bg-surface p-10 text-center">
            <h3 className="font-headline-md text-headline-md text-on-surface">
              All Caught Up
            </h3>
            <p className="mt-2 font-body-md text-body-md text-secondary">
              There are no draft submissions currently awaiting approval.
            </p>
          </div>
        ) : (
          current.items.map((item) => {
            const isItemUpdating =
              updateStatus.isPending && updateStatus.variables?.id === item.id;

            return (
              <article
                key={item.id}
                className="group relative flex flex-col items-start justify-between gap-6 border border-[#1A1A1A] bg-surface p-6 transition-colors duration-200 hover:bg-surface-container-low lg:flex-row lg:items-center"
              >
                {item.isUrgent && (
                  <div
                    aria-hidden="true"
                    className="absolute left-0 top-0 h-full w-1 bg-primary-container"
                  />
                )}

                <div
                  className={cn(
                    "flex flex-grow flex-col gap-2 pl-4",
                    !item.isUrgent && "border-l border-surface-container-highest"
                  )}
                >
                  <div className="mb-1 flex items-center gap-3">
                    {item.isUrgent && (
                      <span className="rounded-sm border border-error bg-error-container px-2 py-1 font-label-caps text-label-caps text-on-error-container">
                        URGENT
                      </span>
                    )}
                    <span className="font-label-caps text-label-caps text-secondary">
                      {item.categoryName} Law
                    </span>
                  </div>

                  <h3 className="font-headline-md text-headline-md leading-tight text-on-surface">
                    {item.title}
                  </h3>

                  <div className="mt-2 flex flex-wrap items-center gap-4">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-secondary" />
                      <span className="font-body-md text-body-md text-on-surface-variant">
                        {item.authorName}
                      </span>
                    </div>
                    <span
                      aria-hidden="true"
                      className="h-1 w-1 rounded-full bg-primary"
                    />
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-secondary" />
                      <span className="font-body-md text-body-md text-on-surface-variant">
                        {item.date}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  className={cn(
                    "mt-4 flex w-full shrink-0 items-center justify-end gap-3 transition-opacity lg:mt-0 lg:w-auto",
                    !item.isUrgent &&
                      "opacity-100 lg:opacity-80 lg:group-hover:opacity-100"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="flex cursor-pointer items-center gap-2 border border-[#1A1A1A] bg-transparent px-6 py-3 font-label-caps text-label-caps text-on-surface transition-colors duration-200 hover:bg-surface-container"
                  >
                    <Eye className="h-[18px] w-[18px]" />
                    REVIEW
                  </button>

                  {canApprove && (
                    <button
                      type="button"
                      disabled={isItemUpdating}
                      onClick={() =>
                        handleStatusChange(
                          item.id,
                          "published",
                          "approved and published"
                        )
                      }
                      className="flex cursor-pointer items-center gap-2 border border-transparent bg-primary-container px-6 py-3 font-label-caps text-label-caps text-on-primary transition-colors duration-200 hover:bg-primary disabled:opacity-60"
                    >
                      <CheckCircle2 className="h-[18px] w-[18px]" />
                      {isItemUpdating ? "PUBLISHING..." : "APPROVE"}
                    </button>
                  )}
                </div>
              </article>
            );
          })
        )}
      </section>

      {/* Editorial Pagination */}
      <nav
        aria-label="Approvals Pagination"
        className="mt-8 flex items-center justify-between border-t border-on-surface pt-6"
      >
        <button
          type="button"
          disabled={current.page <= 1}
          onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          className={cn(
            "flex items-center gap-2 font-label-caps text-label-caps transition-colors",
            current.page <= 1
              ? "cursor-not-allowed text-on-surface-variant opacity-50"
              : "cursor-pointer text-on-surface-variant hover:text-primary"
          )}
        >
          <ArrowLeft className="h-5 w-5" />
          PREVIOUS
        </button>

        <div className="font-body-md text-body-md text-secondary">
          Page {current.page} of {current.totalPages}
        </div>

        <button
          type="button"
          disabled={current.page >= current.totalPages}
          onClick={() =>
            setPage((prev) => Math.min(current.totalPages, prev + 1))
          }
          className={cn(
            "flex items-center gap-2 font-label-caps text-label-caps transition-colors",
            current.page >= current.totalPages
              ? "cursor-not-allowed text-on-surface-variant opacity-50"
              : "cursor-pointer text-on-surface-variant hover:text-primary"
          )}
        >
          NEXT
          <ArrowRight className="h-5 w-5" />
        </button>
      </nav>

      {selectedItem && (
        <ReviewBriefModal
          item={selectedItem}
          canApprove={canApprove}
          isUpdating={
            updateStatus.isPending &&
            updateStatus.variables?.id === selectedItem.id
          }
          onClose={() => setSelectedItem(null)}
          onApprove={(id) =>
            handleStatusChange(id, "published", "approved and published")
          }
          onReturnToDraft={(id) =>
            handleStatusChange(id, "draft", "returned to drafts")
          }
        />
      )}
    </div>
  );
}
