import type { ReactNode } from 'react';
import { WarningCircle, ArrowsClockwise } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';

export interface KalaColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  isRowHeader?: boolean;
  className?: string;
  render: (row: T) => ReactNode;
}

export interface KalaDataTableProps<T> {
  ariaLabel: string;
  columns: KalaColumn<T>[];
  data: T[];
  getRowKey: (row: T) => string;
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  className?: string;
}

export function KalaDataTable<T>({
  ariaLabel,
  columns,
  data,
  getRowKey,
  isLoading = false,
  error = null,
  onRetry,
  emptyTitle = 'Belum ada data untuk ditampilkan.',
  emptyDescription = 'Ubah filter pencarian atau tambahkan entri baru.',
  emptyAction,
  className,
}: KalaDataTableProps<T>) {
  if (error) {
    return (
      <div
        role="alert"
        className="flex flex-col items-start gap-3 rounded-card border border-danger/35 bg-danger-bg p-5 text-ink"
      >
        <div className="flex items-center gap-2 font-semibold text-danger">
          <WarningCircle size={20} weight="bold" aria-hidden="true" />
          <span>Gagal memuat data tabel</span>
        </div>
        <p className="text-sm text-ink-muted">{error}</p>
        {onRetry && (
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ArrowsClockwise size={16} aria-hidden="true" />}
            onClick={onRetry}
          >
            Muat Ulang Data
          </Button>
        )}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div
        aria-busy="true"
        aria-label={ariaLabel}
        className="space-y-3 rounded-card border border-line bg-elevated p-4"
      >
        <p className="sr-only">Memuat data...</p>
        {Array.from({ length: 4 }).map((_, idx) => (
          <div
            key={idx}
            className="grid grid-cols-3 gap-4 border-b border-line pb-3 last:border-none last:pb-0"
          >
            <div className="h-4 animate-pulse rounded bg-surface" />
            <div className="h-4 animate-pulse rounded bg-surface" />
            <div className="h-4 animate-pulse rounded bg-surface" />
          </div>
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-start gap-3 rounded-card border border-line bg-elevated p-6 sm:p-8">
        <h3 className="text-lg font-medium text-ink">{emptyTitle}</h3>
        <p className="max-w-lg text-sm text-ink-muted">{emptyDescription}</p>
        {emptyAction && <div className="pt-1">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={ariaLabel}
      className={cn(
        'kala-table-region rounded-card border border-line bg-elevated',
        className,
      )}
    >
      <table className="kala-responsive-table w-full border-collapse text-left text-sm">
        <thead className="sticky top-0 z-10 border-b border-line bg-surface">
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                scope="col"
                className={cn(
                  'tabular-mono px-4 py-3 text-xs font-semibold uppercase tracking-[0.05em] text-ink-muted',
                  col.align === 'right' ? 'text-right' : 'text-left',
                  col.className,
                )}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {data.map((row) => (
            <tr
              key={getRowKey(row)}
              className="transition-colors duration-150 hover:bg-surface/55"
            >
              {columns.map((col) => {
                if (col.isRowHeader) {
                  return (
                    <th
                      key={col.key}
                      scope="row"
                      data-label={col.header}
                      className={cn(
                        'px-4 py-3.5 font-medium text-ink align-middle',
                        col.align === 'right' ? 'text-right tabular-mono' : 'text-left',
                        col.className,
                      )}
                    >
                      {col.render(row)}
                    </th>
                  );
                }
                return (
                  <td
                    key={col.key}
                    data-label={col.header}
                    className={cn(
                      'px-4 py-3.5 text-ink align-middle',
                      col.align === 'right' ? 'text-right tabular-mono' : 'text-left',
                      col.className,
                    )}
                  >
                    {col.render(row)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
