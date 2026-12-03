import { useEffect, useState } from 'react';
import { Tag, X } from '@phosphor-icons/react';
import { formatIDR } from '@/lib/format';
import { evaluateVoucher } from '@/lib/stock';
import { useTranslation } from '@/i18n/useTranslation';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useOrderStore } from '@/store/useOrderStore';
import { Button } from '@/components/ui/Button';

export function VoucherInput({ subtotal }: { subtotal: number }) {
  const { t } = useTranslation();
  const voucherCode = useOrderStore((s) => s.voucherCode);
  const setVoucherCode = useOrderStore((s) => s.setVoucherCode);
  const vouchers = useOperationsStore((s) => s.vouchers);

  const [draft, setDraft] = useState(voucherCode);
  const [feedback, setFeedback] = useState<{
    tone: 'success' | 'danger';
    message: string;
  } | null>(null);

  useEffect(() => {
    setDraft(voucherCode);
    if (!voucherCode) {
      setFeedback(null);
    }
  }, [voucherCode]);

  const handleApply = () => {
    const cleaned = draft.trim().toUpperCase();
    if (!cleaned) {
      setVoucherCode('');
      setFeedback(null);
      return;
    }

    const res = evaluateVoucher(cleaned, subtotal, vouchers);
    if (!res.valid) {
      setVoucherCode('');
      let msg = t.cart.voucherInvalidNotFound;
      if (res.reason === 'inactive') msg = t.cart.voucherInvalidInactive;
      if (res.reason === 'min-subtotal' && res.minSubtotal !== undefined) {
        msg = `${t.cart.voucherInvalidMin} ${formatIDR(res.minSubtotal)}.`;
      }
      setFeedback({ tone: 'danger', message: msg });
      return;
    }

    setVoucherCode(cleaned);
    setFeedback({
      tone: 'success',
      message: `${t.cart.voucherApplied}: ${cleaned} (-${formatIDR(res.discountAmount)})`,
    });
  };

  const handleClear = () => {
    setDraft('');
    setVoucherCode('');
    setFeedback(null);
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor="cart-voucher-input"
        className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted"
      >
        {t.cart.voucherLabel}
      </label>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="cart-voucher-input"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value.toUpperCase())}
            placeholder={t.cart.voucherPlaceholder}
            className="tabular-mono min-h-[44px] w-full rounded-control border border-line-strong bg-elevated py-2 pr-9 pl-9 text-sm uppercase text-ink placeholder:normal-case placeholder:text-ink-muted/70 focus:border-accent"
          />
          {draft && (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Hapus kode promo"
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-badge p-1 text-ink-muted hover:text-ink"
            >
              <X size={14} weight="bold" aria-hidden="true" />
            </button>
          )}
        </div>
        <Button variant="secondary" size="md" onClick={handleApply}>
          {t.cart.voucherApply}
        </Button>
      </div>
      {feedback && (
        <p
          className={
            feedback.tone === 'success'
              ? 'text-xs font-medium text-success'
              : 'text-xs font-medium text-danger'
          }
          role="status"
        >
          {feedback.message}
        </p>
      )}
    </div>
  );
}
