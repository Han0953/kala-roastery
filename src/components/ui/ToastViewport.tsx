import {
  CheckCircle,
  Info,
  Warning,
  X,
  XCircle,
} from '@phosphor-icons/react';
import { useUiStore } from '@/store/useUiStore';
import type { ToastMessage } from '@/types/domain';
import { cn } from '@/lib/cn';

const TONE_ICON: Record<ToastMessage['tone'], typeof Info> = {
  info: Info,
  success: CheckCircle,
  warning: Warning,
  danger: XCircle,
};

const TONE_ACCENT: Record<ToastMessage['tone'], string> = {
  info: 'text-accent border-line-strong',
  success: 'text-success border-success/40',
  warning: 'text-warning border-warning/40',
  danger: 'text-danger border-danger/40',
};

export function ToastViewport() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="no-print pointer-events-none fixed right-4 bottom-24 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:bottom-6"
    >
      {toasts.map((toast) => {
        const Icon = TONE_ICON[toast.tone];
        return (
          <div
            key={toast.id}
            role="status"
            style={{ boxShadow: 'var(--shadow-float)' }}
            className={cn(
              'pointer-events-auto flex items-start gap-3 rounded-card border bg-elevated p-3.5 text-ink transition-[opacity,transform] duration-280 ease-[var(--ease-out)]',
              TONE_ACCENT[toast.tone],
            )}
          >
            <Icon size={20} weight="bold" aria-hidden="true" className="mt-0.5 shrink-0" />
            <div className="min-w-0 flex-1 text-ink">
              <p className="text-sm font-semibold leading-snug">{toast.title}</p>
              {toast.description && (
                <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Tutup notifikasi"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-badge text-ink-muted hover:bg-surface hover:text-ink"
            >
              <X size={14} weight="bold" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
