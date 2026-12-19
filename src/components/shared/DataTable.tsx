import type { ReactNode } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SelectInput } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { EmptyState } from './EmptyState';
import { ErrorState } from './ErrorState';

export interface Column<T> {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Server-side sort property; omit for non-sortable columns. */
  sortKey?: string;
  align?: 'left' | 'right';
  className?: string;
}

export interface SortState {
  key: string;
  direction: 'asc' | 'desc';
}

export interface PaginationState {
  page: number; // zero-based
  size: number;
  totalPages: number;
  totalElements: number;
}

interface DataTableProps<T> {
  columns: readonly Column<T>[];
  data: readonly T[];
  getRowId: (row: T) => string | number;
  isLoading?: boolean;
  isFetching?: boolean;
  error?: unknown;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  sort?: SortState;
  onSortChange?: (sort: SortState) => void;
  pagination?: PaginationState;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: readonly number[];
  onRowClick?: (row: T) => void;
  caption: string;
}

export function DataTable<T>({
  columns,
  data,
  getRowId,
  isLoading,
  isFetching,
  error,
  onRetry,
  emptyTitle = 'Nothing here yet',
  emptyDescription,
  emptyAction,
  sort,
  onSortChange,
  pagination,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
  onRowClick,
  caption,
}: DataTableProps<T>) {
  function toggleSort(key: string) {
    if (!onSortChange) return;
    onSortChange(sort?.key === key && sort.direction === 'desc' ? { key, direction: 'asc' } : { key, direction: 'desc' });
  }

  if (error) return <ErrorState error={error} onRetry={onRetry} />;

  const from = pagination && pagination.totalElements > 0 ? pagination.page * pagination.size + 1 : 0;
  const to = pagination ? Math.min(from + data.length - 1, pagination.totalElements) : 0;

  return (
    <div className={cn('transition-opacity', isFetching && !isLoading && 'opacity-60')}>
      <Table>
        <caption className="sr-only">{caption}</caption>
        <TableHeader>
          <TableRow className="hover:bg-transparent">
            {columns.map((col) => {
              const active = sort?.key === col.sortKey;
              return (
                <TableHead
                  key={col.id}
                  className={cn(col.align === 'right' && 'text-right', col.className)}
                  aria-sort={active ? (sort?.direction === 'asc' ? 'ascending' : 'descending') : undefined}
                >
                  {col.sortKey && onSortChange ? (
                    <button
                      type="button"
                      onClick={() => toggleSort(col.sortKey as string)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded font-medium hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                        col.align === 'right' && 'flex-row-reverse',
                        active && 'text-foreground',
                      )}
                    >
                      {col.header}
                      {active ? (
                        sort?.direction === 'asc' ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />
                      ) : (
                        <ChevronsUpDown className="h-3.5 w-3.5 opacity-50" />
                      )}
                    </button>
                  ) : (
                    col.header
                  )}
                </TableHead>
              );
            })}
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading
            ? Array.from({ length: 6 }, (_, i) => (
                <TableRow key={i} className="hover:bg-transparent">
                  {columns.map((col) => (
                    <TableCell key={col.id}>
                      <Skeleton className="h-4 w-full max-w-[140px]" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : data.map((row) => (
                <TableRow
                  key={getRowId(row)}
                  className={cn(onRowClick && 'cursor-pointer')}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                >
                  {columns.map((col) => (
                    <TableCell key={col.id} className={cn(col.align === 'right' && 'text-right', col.className)}>
                      {col.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
        </TableBody>
      </Table>

      {!isLoading && data.length === 0 && (
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      )}

      {pagination && pagination.totalElements > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 border-t px-3 py-3 text-sm sm:flex-row">
          <p className="text-muted-foreground" aria-live="polite">
            Showing {from}–{to} of {pagination.totalElements}
          </p>
          <div className="flex items-center gap-3">
            {onPageSizeChange && (
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Rows</span>
                <SelectInput
                  aria-label="Rows per page"
                  className="h-8 w-20"
                  value={String(pagination.size)}
                  options={pageSizeOptions.map((n) => ({ value: String(n), label: String(n) }))}
                  onValueChange={(v) => onPageSizeChange(Number(v))}
                />
              </div>
            )}
            <span className="text-muted-foreground">
              Page {pagination.page + 1} of {Math.max(pagination.totalPages, 1)}
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                aria-label="Previous page"
                disabled={pagination.page <= 0}
                onClick={() => onPageChange?.(pagination.page - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                aria-label="Next page"
                disabled={pagination.page + 1 >= pagination.totalPages}
                onClick={() => onPageChange?.(pagination.page + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
