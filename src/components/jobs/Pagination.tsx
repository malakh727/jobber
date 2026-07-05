import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';

interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

function getPageNumbers(page: number, pageCount: number): (number | 'ellipsis')[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);

  const pages = new Set<number>([1, 2, pageCount - 1, pageCount, page - 1, page, page + 1]);
  const sorted = Array.from(pages)
    .filter((p) => p >= 1 && p <= pageCount)
    .sort((a, b) => a - b);

  const result: (number | 'ellipsis')[] = [];
  let previous = 0;
  for (const p of sorted) {
    if (previous && p - previous > 1) result.push('ellipsis');
    result.push(p);
    previous = p;
  }
  return result;
}

export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  const { t } = useTranslation();
  if (pageCount <= 1) return null;

  return (
    <nav className="flex items-center justify-center gap-1.5" aria-label={t('common.pagination')}>
      <button
        type="button"
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label={t('common.previousPage')}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-dark-border text-dark-textMuted hover:bg-dark-surface disabled:opacity-40 light:border-gray-200 light:text-gray-500 light:hover:bg-gray-50"
      >
        <ChevronLeft size={16} className="rtl:rotate-180" />
      </button>

      {getPageNumbers(page, pageCount).map((p, i) =>
        p === 'ellipsis' ? (
          <span key={`ellipsis-${i}`} className="px-1 text-dark-textMuted light:text-gray-400">
            …
          </span>
        ) : (
          <button
            key={p}
            type="button"
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={`flex h-8 w-8 items-center justify-center rounded-lg text-sm font-medium ${
              p === page
                ? 'bg-indigo-600 text-white'
                : 'text-dark-textSecondary hover:bg-dark-surface light:text-gray-700 light:hover:bg-gray-100'
            }`}
          >
            {p}
          </button>
        ),
      )}

      <button
        type="button"
        onClick={() => onPageChange(page + 1)}
        disabled={page === pageCount}
        aria-label={t('common.nextPage')}
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-dark-border text-dark-textMuted hover:bg-dark-surface disabled:opacity-40 light:border-gray-200 light:text-gray-500 light:hover:bg-gray-50"
      >
        <ChevronRight size={16} className="rtl:rotate-180" />
      </button>
    </nav>
  );
}
