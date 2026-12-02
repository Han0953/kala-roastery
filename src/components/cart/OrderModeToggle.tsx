import { Coffee, Package } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { useTranslation } from '@/i18n/useTranslation';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useOrderStore } from '@/store/useOrderStore';
import { KalaSelect } from '@/components/ui/KalaSelect';

const PICKUP_SLOTS = [
  '10:00',
  '11:30',
  '13:00',
  '15:00',
  '17:00',
  '19:00',
  '20:30',
];

export function OrderModeToggle({ tableError }: { tableError?: string }) {
  const { t } = useTranslation();
  const orderType = useOrderStore((s) => s.orderType);
  const tableCode = useOrderStore((s) => s.tableCode);
  const pickupTime = useOrderStore((s) => s.pickupTime);
  const setOrderType = useOrderStore((s) => s.setOrderType);
  const setTableCode = useOrderStore((s) => s.setTableCode);
  const setPickupTime = useOrderStore((s) => s.setPickupTime);

  const tables = useOperationsStore((s) => s.tables);
  const activeTables = tables.filter((tbl) => tbl.isActive);

  const tableOptions = activeTables.map((tbl) => ({
    value: tbl.code,
    label: `${tbl.code} • ${tbl.label}`,
    meta: `${tbl.area === 'indoor' ? 'Indoor' : 'Outdoor'} • ${tbl.capacity} kursi`,
  }));

  const pickupOptions = [
    { value: 'ASAP', label: t.cart.pickupAsap },
    ...PICKUP_SLOTS.map((slot) => ({ value: slot, label: `${slot} WIB` })),
  ];

  return (
    <div className="space-y-3.5 rounded-card border border-line bg-surface/65 p-3.5">
      <div className="space-y-1.5">
        <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
          {t.cart.orderModeLabel}
        </span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={orderType === 'dine-in'}
            onClick={() => setOrderType('dine-in')}
            className={cn(
              'kala-pressable inline-flex min-h-[44px] items-center justify-center gap-2 rounded-control border px-3 text-sm font-medium',
              orderType === 'dine-in'
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-line-strong bg-elevated text-ink hover:bg-surface',
            )}
          >
            <Coffee size={17} weight="bold" aria-hidden="true" />
            <span>{t.cart.dineIn}</span>
          </button>
          <button
            type="button"
            aria-pressed={orderType === 'takeaway'}
            onClick={() => setOrderType('takeaway')}
            className={cn(
              'kala-pressable inline-flex min-h-[44px] items-center justify-center gap-2 rounded-control border px-3 text-sm font-medium',
              orderType === 'takeaway'
                ? 'border-accent bg-accent text-accent-ink'
                : 'border-line-strong bg-elevated text-ink hover:bg-surface',
            )}
          >
            <Package size={17} weight="bold" aria-hidden="true" />
            <span>{t.cart.takeaway}</span>
          </button>
        </div>
      </div>

      {orderType === 'dine-in' ? (
        <KalaSelect
          label={t.cart.selectTableLabel}
          placeholder={t.cart.selectTablePlaceholder}
          options={tableOptions}
          value={tableCode}
          onChange={setTableCode}
          error={tableError}
        />
      ) : (
        <KalaSelect
          label={t.cart.pickupTimeLabel}
          options={pickupOptions}
          value={pickupTime}
          onChange={setPickupTime}
        />
      )}
    </div>
  );
}
