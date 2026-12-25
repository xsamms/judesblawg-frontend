"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

interface ArchivePaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function getPageItems(currentPage: number, totalPages: number): (number | "...")[] {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const items: (number | "...")[] = [1];

  if (currentPage > 3) {
    items.push("...");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  for (let p = start; p <= end; p++) {
    items.push(p);
  }

  if (currentPage < totalPages - 2) {
    items.push("...");
  }

  items.push(totalPages);
  return items;
}

export function ArchivePagination({
  currentPage,
  totalPages,
  onPageChange,
}: ArchivePaginationProps) {
  if (totalPages <= 0) return null;

  const isFirst = currentPage <= 1;
  const isLast = currentPage >= totalPages;
  const items = getPageItems(currentPage, totalPages);

  return (
    <nav
      aria-label="Archive Pagination"
      className="flex flex-col items-center justify-between gap-4 border-t border-on-surface pt-8 sm:flex-row"
    >
      <div className="font-label-caps text-label-caps text-secondary">
        PAGE {currentPage} OF {totalPages}
      </div>

      <div className="inline-flex items-center border border-on-surface bg-surface-container-lowest">
        <button
          type="button"
          disabled={isFirst}
          onClick={() => onPageChange(currentPage - 1)}
          className={cn(
            "inline-flex items-center gap-1 border-r border-on-surface px-4 py-2.5 font-label-caps text-label-caps transition-colors",
            isFirst
              ? "cursor-not-allowed text-secondary opacity-50"
              : "cursor-pointer text-on-surface hover:bg-surface-container"
          )}
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Previous</span>
        </button>

        {items.map((item, idx) =>
          item === "..." ? (
            <span
              key={`ellipsis-${idx}`}
              className="border-r border-on-surface px-3 py-2.5 font-label-caps text-label-caps text-secondary"
            >
              ...
            </span>
          ) : (
            <button
              key={item}
              type="button"
              aria-current={item === currentPage ? "page" : undefined}
              onClick={() => onPageChange(item)}
              className={cn(
                "cursor-pointer border-r border-on-surface px-4 py-2.5 font-label-caps text-label-caps transition-colors",
                item === currentPage
                  ? "bg-primary-container text-on-primary"
                  : "text-on-surface hover:bg-surface-container"
              )}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          disabled={isLast}
          onClick={() => onPageChange(currentPage + 1)}
          className={cn(
            "inline-flex items-center gap-1 px-4 py-2.5 font-label-caps text-label-caps transition-colors",
            isLast
              ? "cursor-not-allowed text-secondary opacity-50"
              : "cursor-pointer text-on-surface hover:bg-surface-container"
          )}
        >
          <span>Next</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </nav>
  );
}
