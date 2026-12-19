import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  totalItems?: number;
  itemsPerPage?: number;
}

export default function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  totalItems,
  itemsPerPage,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages: (number | string)[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i);
    } else if (
      pages[pages.length - 1] !== "..." &&
      (i === currentPage - 2 || i === currentPage + 2)
    ) {
      pages.push("...");
    }
  }

  const startIdx = (currentPage - 1) * (itemsPerPage || 6) + 1;
  const endIdx = Math.min(currentPage * (itemsPerPage || 6), totalItems || 0);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-6 mt-6 border-t border-zinc-200 dark:border-zinc-800">
      {totalItems !== undefined && (
        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 tabular-nums">
          Showing <strong className="text-zinc-900 dark:text-zinc-100">{startIdx}</strong>&ndash;
          <strong className="text-zinc-900 dark:text-zinc-100">{endIdx}</strong> of{" "}
          <strong className="text-blue-600 dark:text-blue-400">{totalItems}</strong>
        </span>
      )}

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181c22] text-xs font-medium text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
        >
          <ChevronLeft size={15} />
          <span>Prev</span>
        </button>

        <div className="flex items-center gap-1">
          {pages.map((p, idx) => {
            if (p === "...") {
              return (
                <span key={idx} className="px-2 text-xs font-mono text-zinc-400">
                  ...
                </span>
              );
            }
            const isCurrent = p === currentPage;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => onPageChange(Number(p))}
                className={`w-9 h-9 rounded-lg text-xs font-mono font-semibold tabular-nums transition-colors ${
                  isCurrent
                    ? "bg-blue-600 text-white"
                    : "border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181c22] text-zinc-700 dark:text-zinc-300 hover:border-zinc-300 dark:hover:border-zinc-700"
                }`}
              >
                {p}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#181c22] text-xs font-medium text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed hover:border-zinc-300 dark:hover:border-zinc-700 transition-colors"
        >
          <span>Next</span>
          <ChevronRight size={15} />
        </button>
      </div>
    </div>
  );
}
