import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from './Button';

export const Pagination = ({ currentPage = 1, totalPages = 1, onPageChange, className = '' }) => {
  if (totalPages <= 1) return null;

  return (
    <div className={`flex items-center justify-between border-t border-line bg-white/75 px-4 py-3 sm:px-6 ${className}`}>
      <div className="flex flex-1 justify-between sm:hidden">
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </Button>
      </div>

      <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
        <p className="text-xs text-muted">
          Page <span className="font-medium text-ink tabular-nums">{currentPage}</span> of{' '}
          <span className="font-medium text-ink tabular-nums">{totalPages}</span>
        </p>

        <nav className="isolate inline-flex items-center gap-1" aria-label="Pagination">
          <button
            onClick={() => currentPage > 1 && onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="inline-flex items-center rounded-control border border-line bg-white/75 px-2 py-1.5 text-body transition-colors hover:border-brand/30 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="sr-only">Previous</span>
            <ChevronLeft className="h-4 w-4" />
          </button>

          {Array.from({ length: totalPages }).map((_, idx) => {
            const pageNum = idx + 1;
            const isCurrent = pageNum === currentPage;

            return (
              <button
                key={pageNum}
                onClick={() => onPageChange(pageNum)}
                aria-current={isCurrent ? 'page' : undefined}
                className={`inline-flex h-8 min-w-8 items-center justify-center rounded-control border px-2 text-xs font-medium tabular-nums transition-colors ${
                  isCurrent
                    ? 'border-brand/25 bg-tint-strong text-brand-deep'
                    : 'border-line bg-white/75 text-body hover:border-brand/30 hover:text-ink'
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            onClick={() => currentPage < totalPages && onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="inline-flex items-center rounded-control border border-line bg-white/75 px-2 py-1.5 text-body transition-colors hover:border-brand/30 hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="sr-only">Next</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </nav>
      </div>
    </div>
  );
};

export default Pagination;
