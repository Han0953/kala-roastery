import { Minus, Plus, Trash } from '@phosphor-icons/react';
import { formatIDR } from '@/lib/format';
import { useTranslation } from '@/i18n/useTranslation';
import { useCatalogStore } from '@/store/useCatalogStore';
import type { CartItem } from '@/types/domain';

export interface CartItemRowProps {
  item: CartItem;
  onUpdateQty: (cartItemId: string, nextQty: number) => void;
  onRemove: (cartItemId: string) => void;
}

export function CartItemRow({
  item,
  onUpdateQty,
  onRemove,
}: CartItemRowProps) {
  const { t } = useTranslation();
  const catalogItem = useCatalogStore((s) =>
    s.items.find((m) => m.id === item.menuItemId),
  );
  const maxStock = catalogItem?.stock ?? item.quantity;
  const lineTotal = item.unitFinalPrice * item.quantity;

  return (
    <div className="flex gap-3.5 border-b border-line pb-4 last:border-none last:pb-0">
      <div className="h-20 w-16 shrink-0 overflow-hidden rounded-control border border-line bg-surface">
        <img
          src={item.image}
          alt={item.menuName}
          width={900}
          height={1124}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="min-w-0 flex-1 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-sm font-semibold leading-snug text-ink">
            {item.menuName}
          </h3>
          <button
            type="button"
            onClick={() => onRemove(item.cartItemId)}
            aria-label={`${t.cart.removeItem}: ${item.menuName}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-badge text-ink-muted hover:bg-danger-bg hover:text-danger"
          >
            <Trash size={15} aria-hidden="true" />
          </button>
        </div>

        {item.modifiers.length > 0 && (
          <p className="text-xs text-ink-muted">
            {item.modifiers.map((m) => m.label).join(' • ')}
          </p>
        )}

        {item.note && (
          <p className="text-xs italic text-ink-muted">&ldquo;{item.note}&rdquo;</p>
        )}

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              aria-label={`Kurangi ${item.menuName}`}
              onClick={() => onUpdateQty(item.cartItemId, item.quantity - 1)}
              className="kala-pressable inline-flex h-9 w-9 items-center justify-center rounded-badge border border-line-strong bg-surface text-ink"
            >
              <Minus size={13} weight="bold" aria-hidden="true" />
            </button>
            <span className="tabular-mono w-7 text-center text-sm font-semibold text-ink">
              {item.quantity}
            </span>
            <button
              type="button"
              aria-label={`Tambah ${item.menuName}`}
              disabled={item.quantity >= maxStock}
              onClick={() => onUpdateQty(item.cartItemId, item.quantity + 1)}
              className="kala-pressable inline-flex h-9 w-9 items-center justify-center rounded-badge border border-line-strong bg-surface text-ink disabled:opacity-40"
            >
              <Plus size={13} weight="bold" aria-hidden="true" />
            </button>
          </div>

          <span className="tabular-mono text-sm font-semibold text-ink">
            {formatIDR(lineTotal)}
          </span>
        </div>
      </div>
    </div>
  );
}
