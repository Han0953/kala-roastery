import { useEffect, useId, useRef, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { useScrollLock } from '@/components/motion/LenisProvider';

export interface KalaDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: 'right' | 'left';
  children: ReactNode;
  footer?: ReactNode;
  closeLabel?: string;
}

export function KalaDrawer({
  open,
  onClose,
  title,
  side = 'right',
  children,
  footer,
  closeLabel = 'Tutup panel',
}: KalaDrawerProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { acquireLock, releaseLock } = useScrollLock();

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    acquireLock();
    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 60);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      releaseLock();
      previousFocusRef.current?.focus();
    };
  }, [open, onClose, acquireLock, releaseLock]);

  const closedTransform = prefersReducedMotion
    ? 'translateX(0)'
    : side === 'right'
      ? 'translateX(100%)'
      : 'translateX(-100%)';

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex"
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
        >
          <motion.div
            key="drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
            onClick={onClose}
            style={{ backgroundColor: 'var(--bg-scrim)' }}
            className="fixed inset-0 backdrop-blur-md"
          />

          <motion.aside
            key="drawer-panel"
            initial={{ opacity: prefersReducedMotion ? 0 : 1, transform: closedTransform }}
            animate={{ opacity: 1, transform: 'translateX(0%)' }}
            exit={{ opacity: prefersReducedMotion ? 0 : 1, transform: closedTransform }}
            transition={{
              duration: prefersReducedMotion ? 0.16 : 0.36,
              ease: [0.32, 0.72, 0, 1],
            }}
            style={{ boxShadow: 'var(--shadow-float)' }}
            className={cn(
              'relative z-10 flex h-[100svh] w-full max-w-[27rem] flex-col border-line bg-elevated text-ink',
              side === 'right' ? 'ml-auto border-l' : 'mr-auto border-r',
            )}
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <h2 id={titleId} className="text-xl font-semibold text-ink">
                {title}
              </h2>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="kala-pressable inline-flex h-11 w-11 items-center justify-center rounded-control border border-line bg-surface text-ink hover:border-line-strong"
              >
                <X size={18} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>

            {footer && (
              <div className="border-t border-line bg-surface/75 px-5 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
                {footer}
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
