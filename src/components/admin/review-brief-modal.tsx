"use client";

import { Calendar, CheckCircle2, RotateCcw, User, X } from "lucide-react";
import { ArticleBody } from "@/components/article/article-body";
import type { PendingApprovalItem } from "@/schemas/approvals";

interface ReviewBriefModalProps {
  item: PendingApprovalItem;
  canApprove: boolean;
  isUpdating: boolean;
  onClose: () => void;
  onApprove: (id: string) => void;
  onReturnToDraft: (id: string) => void;
}

export function ReviewBriefModal({
  item,
  canApprove,
  isUpdating,
  onClose,
  onApprove,
  onReturnToDraft,
}: ReviewBriefModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/50 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col border border-on-surface bg-surface"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-4 border-b border-on-surface bg-surface-container-low p-6">
          <div>
            <div className="mb-2 flex items-center gap-3">
              {item.isUrgent && (
                <span className="rounded-sm border border-error bg-error-container px-2 py-0.5 font-label-caps text-label-caps text-on-error-container">
                  URGENT
                </span>
              )}
              <span className="font-label-caps text-label-caps text-secondary">
                {item.categoryName}
              </span>
            </div>
            <h2
              id="review-modal-title"
              className="font-headline-md text-headline-md text-on-surface"
            >
              {item.title}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-on-surface-variant">
              <span className="flex items-center gap-1.5 font-body-md text-body-md">
                <User className="h-4 w-4 text-secondary" /> {item.authorName}
              </span>
              <span className="flex items-center gap-1.5 font-body-md text-body-md">
                <Calendar className="h-4 w-4 text-secondary" /> {item.date}
              </span>
            </div>
          </div>

          <button
            type="button"
            aria-label="Close review preview"
            onClick={onClose}
            className="cursor-pointer border border-on-surface p-2 text-on-surface transition-colors hover:bg-surface-container"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8">
          <p className="mb-6 border-l-2 border-primary-container bg-surface-container-lowest p-4 font-body-lg text-body-lg text-on-surface-variant">
            {item.excerpt}
          </p>
          <ArticleBody content={item.content} />
        </div>

        {/* Modal Footer Actions */}
        <div className="flex flex-wrap items-center justify-end gap-3 border-t border-on-surface bg-surface-container-low p-6">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer border border-on-surface bg-transparent px-5 py-2.5 font-label-caps text-label-caps text-on-surface transition-colors hover:bg-surface-container"
          >
            Close
          </button>

          {canApprove && (
            <>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onReturnToDraft(item.id)}
                className="inline-flex cursor-pointer items-center gap-2 border border-on-surface bg-surface px-5 py-2.5 font-label-caps text-label-caps text-on-surface transition-colors hover:bg-surface-container disabled:opacity-60"
              >
                <RotateCcw className="h-4 w-4" />
                Return to Draft
              </button>
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onApprove(item.id)}
                className="inline-flex cursor-pointer items-center gap-2 bg-primary-container px-5 py-2.5 font-label-caps text-label-caps text-on-primary transition-colors hover:bg-primary disabled:opacity-60"
              >
                <CheckCircle2 className="h-4 w-4" />
                {isUpdating ? "Publishing..." : "Approve & Publish"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
