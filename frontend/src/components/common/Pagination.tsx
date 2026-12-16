import { Button } from './Button';

export interface PaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  /** Optional suffix after the item count, e.g. "records". */
  itemLabel?: string;
}

/**
 * Shared list pagination footer: range summary on the left, page controls on the right.
 */
export function Pagination({
  page,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  itemLabel,
}: PaginationProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const startIndex = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIndex = Math.min(page * pageSize, totalItems);

  return (
    <section
      style={{
        width: '100%',
        minWidth: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '16px',
        boxSizing: 'border-box',
      }}
    >
      <span className="text-xs text-zinc-500 dark:text-zinc-400">
        Showing {startIndex}–{endIndex} of {totalItems}
        {itemLabel ? ` ${itemLabel}` : ''}
      </span>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          boxSizing: 'border-box',
        }}
      >
        <Button
          variant="secondary"
          size="sm"
          disabled={page <= 1}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          Previous
        </Button>
        <span
          className="text-xs font-mono text-zinc-600 dark:text-zinc-400"
          style={{ padding: '0 8px' }}
        >
          {page} / {safeTotalPages}
        </span>
        <Button
          variant="secondary"
          size="sm"
          disabled={page >= safeTotalPages}
          onClick={() => onPageChange(Math.min(safeTotalPages, page + 1))}
        >
          Next
        </Button>
      </div>
    </section>
  );
}

export default Pagination;
