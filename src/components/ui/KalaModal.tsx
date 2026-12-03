import { useEffect, useId, useRef, type ReactNode } from 'react';
import { X } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { useScrollLock } from '@/components/motion/LenisProvider';
import { Button } from '@/components/ui/Button';

export interface KalaModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  maxWidthClass?: string;
  closeLabel?: string;
}

export function KalaModal({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  maxWidthClass,
  closeLabel = 'Tutup dialog',
}: KalaModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const pressedOutsideRef = useRef(false);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const { acquireLock, releaseLock } = useScrollLock();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
        acquireLock();
      }
      return () => {
        if (dialog.open) {
          dialog.close();
        }
        releaseLock();
      };
    }

    if (dialog.open) {
      dialog.close();
    }
    return undefined;
  }, [open, acquireLock, releaseLock]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      onCloseRef.current();
    };

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    const handlePointerDown = (e: PointerEvent) => {
      pressedOutsideRef.current = isOutside(e);
    };

    const handlePointerUp = (e: PointerEvent) => {
      if (pressedOutsideRef.current && isOutside(e)) {
        dialog.close();
      }
      pressedOutsideRef.current = false;
    };

    dialog.addEventListener('close', handleClose);
    dialog.addEventListener('pointerdown', handlePointerDown);
    dialog.addEventListener('pointerup', handlePointerUp);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', handlePointerDown);
      dialog.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className={cn('kala-dialog', maxWidthClass)}
    >
      <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6">
        <div className="min-w-0">
          <h2 id={titleId} className="text-xl font-semibold text-ink">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-ink-muted">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="kala-pressable inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-ink hover:border-line-strong"
        >
          <X size={18} weight="bold" aria-hidden="true" />
        </button>
      </div>

      <div data-lenis-prevent="" className="kala-no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-6">
        {children}
      </div>

      {footer && (
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-3 border-t border-line bg-surface/65 px-5 py-3.5 sm:px-6">
          {footer}
        </div>
      )}
    </dialog>
  );
}

export interface KalaConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
}

export function KalaConfirmModal({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Batal',
  destructive = false,
}: KalaConfirmModalProps) {
  return (
    <KalaModal
      open={open}
      onClose={onClose}
      title={title}
      maxWidthClass="max-w-md"
      footer={
        <>
          <Button
            variant="outline"
            autoFocus={destructive}
            onClick={onClose}
            className="w-full sm:w-auto"
          >
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="w-full sm:w-auto"
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p className="text-sm leading-relaxed text-ink-muted">{description}</p>
    </KalaModal>
  );
}
