"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  total?: number;
  pageSize?: number;
  onPageChange: (nextPage: number) => void;
  className?: string;
}

export function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
  className,
}: PaginationProps) {
  if (totalPages <= 1 && !total) return null;

  const getPages = () => {
    const pages: (number | "...")[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
      return pages;
    }
    pages.push(1);
    if (page > 3) pages.push("...");
    const start = Math.max(2, page - 1);
    const end = Math.min(totalPages - 1, page + 1);
    for (let i = start; i <= end; i++) pages.push(i);
    if (page < totalPages - 2) pages.push("...");
    pages.push(totalPages);
    return pages;
  };

  const startItem = total && pageSize ? (page - 1) * pageSize + 1 : 0;
  const endItem = total && pageSize ? Math.min(page * pageSize, total) : 0;

  return (
    <div
      className={cn(
        "flex flex-col items-center justify-between gap-4 sm:flex-row",
        className
      )}
    >
      {typeof total === "number" && total > 0 ? (
        <p className="text-xs text-ink-500">
          Showing <strong className="text-ink-900">{startItem}</strong>–
          <strong className="text-ink-900">{endItem}</strong> of{" "}
          <strong className="text-ink-900">{total}</strong> results
        </p>
      ) : (
        <div />
      )}

      {totalPages > 1 && (
        <nav
          aria-label="Pagination"
          className="inline-flex items-center gap-1.5"
        >
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-cream-200 bg-white px-3 text-xs font-semibold text-ink-700 transition-colors hover:bg-sage-100 disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>

          {getPages().map((entry, idx) =>
            entry === "..." ? (
              <span
                key={`ellipsis-${idx}`}
                className="px-2 text-xs text-ink-400"
              >
                &hellip;
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                onClick={() => onPageChange(entry)}
                aria-current={entry === page ? "page" : undefined}
                className={cn(
                  "flex h-9 min-w-9 items-center justify-center rounded-xl px-2.5 text-xs font-semibold transition-colors cursor-pointer",
                  entry === page
                    ? "bg-emerald-800 text-gold-300 shadow-xs"
                    : "border border-cream-200 bg-white text-ink-700 hover:bg-sage-100"
                )}
              >
                {entry}
              </button>
            )
          )}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
            className="inline-flex h-9 items-center gap-1 rounded-xl border border-cream-200 bg-white px-3 text-xs font-semibold text-ink-700 transition-colors hover:bg-sage-100 disabled:pointer-events-none disabled:opacity-40 cursor-pointer"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
}
