import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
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

function ToastCard({
  toast,
  onDismiss,
  reducedMotion,
}: {
  toast: ToastMessage;
  onDismiss: (id: string) => void;
  reducedMotion: boolean;
}) {
  const Icon = TONE_ICON[toast.tone];
  const [paused, setPaused] = useState(false);
  const onDismissRef = useRef(onDismiss);
  onDismissRef.current = onDismiss;

  useEffect(() => {
    if (paused) return undefined;
    const timer = window.setTimeout(() => {
      onDismissRef.current(toast.id);
    }, 4500);
    return () => window.clearTimeout(timer);
  }, [toast.id, paused]);

  return (
    <motion.div
      layout
      initial={
        reducedMotion ? { opacity: 0 } : { opacity: 0, transform: 'translateY(14px) scale(0.97)' }
      }
      animate={
        reducedMotion ? { opacity: 1 } : { opacity: 1, transform: 'translateY(0px) scale(1)' }
      }
      exit={
        reducedMotion ? { opacity: 0 } : { opacity: 0, transform: 'translateY(8px) scale(0.97)' }
      }
      transition={{ duration: reducedMotion ? 0.14 : 0.24, ease: [0.22, 1, 0.36, 1] }}
      role="status"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
      style={{ boxShadow: 'var(--shadow-float)' }}
      className={cn(
        'pointer-events-auto flex items-center gap-3 rounded-card border bg-elevated p-3.5 text-ink',
        TONE_ACCENT[toast.tone],
      )}
    >
      <Icon size={20} weight="bold" aria-hidden="true" className="shrink-0" />
      <div className="min-w-0 flex-1 text-ink">
        <p className="text-sm font-semibold leading-snug">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 truncate text-xs leading-relaxed text-ink-muted">
            {toast.description}
          </p>
        )}
      </div>

      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action?.onClick();
            onDismiss(toast.id);
          }}
          className="kala-pressable shrink-0 rounded-control border border-accent/40 bg-accent-soft px-3 py-1.5 text-xs font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-ink"
        >
          {toast.action.label}
        </button>
      )}

      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Tutup notifikasi"
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-badge text-ink-muted hover:bg-surface hover:text-ink"
      >
        <X size={14} weight="bold" aria-hidden="true" />
      </button>
    </motion.div>
  );
}

export function ToastViewport() {
  const toasts = useUiStore((s) => s.toasts);
  const dismissToast = useUiStore((s) => s.dismissToast);
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <div
      role="region"
      aria-label="Notifikasi"
      aria-live="polite"
      aria-atomic="false"
      className="no-print pointer-events-none fixed inset-x-4 bottom-20 z-[80] mx-auto flex max-w-sm flex-col gap-2.5 sm:inset-x-auto sm:right-4 sm:bottom-6 sm:mx-0"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastCard
            key={toast.id}
            toast={toast}
            onDismiss={dismissToast}
            reducedMotion={reducedMotion}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
