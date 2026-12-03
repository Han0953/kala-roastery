import { useEffect, useMemo, useState } from 'react';
import { Minus, Plus, ShoppingBag } from '@phosphor-icons/react';
import { formatIDR } from '@/lib/format';
import { calculateItemUnitPrice } from '@/lib/stock';
import { useTranslation } from '@/i18n/useTranslation';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';
import { KalaModal } from '@/components/ui/KalaModal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Textarea } from '@/components/ui/Input';
import { ModifierSelector } from '@/components/menu/ModifierSelector';
import { TastingSpecSheet } from '@/components/menu/TastingSpecSheet';
import type { MenuItem, ModifierGroup, SelectedModifier } from '@/types/domain';

export interface MenuDetailModalProps {
  item: MenuItem | null;
  onClose: () => void;
}

function getDefaultModifiers(item: MenuItem): SelectedModifier[] {
  const defaults: SelectedModifier[] = [];
  for (const group of item.modifierGroups) {
    if (group.required && group.options[0]) {
      const first = group.options[0];
      defaults.push({
        groupId: group.id,
        optionId: first.id,
        label: first.label,
        priceDelta: first.priceDelta,
      });
    }
  }
  return defaults;
}

export function MenuDetailModal({ item, onClose }: MenuDetailModalProps) {
  const { lang, t } = useTranslation();
  const cart = useOrderStore((s) => s.cart);
  const addToCart = useOrderStore((s) => s.addToCart);
  const setCartOpen = useUiStore((s) => s.setCartOpen);
  const pushToast = useUiStore((s) => s.pushToast);

  const [selectedMods, setSelectedMods] = useState<SelectedModifier[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (item) {
      setSelectedMods(getDefaultModifiers(item));
      setQuantity(1);
      setNote('');
    }
  }, [item]);

  const inCartQty = useMemo(() => {
    if (!item) return 0;
    return cart
      .filter((c) => c.menuItemId === item.id)
      .reduce((sum, c) => sum + c.quantity, 0);
  }, [cart, item]);

  if (!item) {
    return (
      <KalaModal open={false} onClose={onClose} title="" closeLabel={t.menu.closeModal}>
        <div />
      </KalaModal>
    );
  }

  const remainingForUser = Math.max(0, item.stock - inCartQty);
  const isSoldOut = !item.isAvailable || item.stock <= 0 || remainingForUser === 0;
  const unitFinalPrice = calculateItemUnitPrice(item.price, selectedMods);
  const lineTotal = unitFinalPrice * quantity;
  const description = lang === 'en' ? item.descriptionEn : item.descriptionId;

  const handleToggleModifier = (group: ModifierGroup, optionId: string) => {
    const option = group.options.find((o) => o.id === optionId);
    if (!option) return;

    setSelectedMods((prev) => {
      const exists = prev.some(
        (m) => m.groupId === group.id && m.optionId === option.id,
      );
      if (group.multiSelect) {
        if (exists) {
          return prev.filter(
            (m) => !(m.groupId === group.id && m.optionId === option.id),
          );
        }
        return [
          ...prev,
          {
            groupId: group.id,
            optionId: option.id,
            label: option.label,
            priceDelta: option.priceDelta,
          },
        ];
      }

      const filtered = prev.filter((m) => m.groupId !== group.id);
      return [
        ...filtered,
        {
          groupId: group.id,
          optionId: option.id,
          label: option.label,
          priceDelta: option.priceDelta,
        },
      ];
    });
  };

  const handleAdd = () => {
    const result = addToCart({
      menuItem: item,
      modifiers: selectedMods,
      quantity,
      note,
    });

    if (!result.ok) {
      pushToast({
        tone: 'warning',
        title:
          result.reason === 'sold-out'
            ? t.menu.soldOut
            : t.cart.stockExceeded,
      });
      return;
    }

    onClose();
    pushToast({
      tone: 'success',
      title: t.menu.addedToastTitle,
      description: `${item.name} (${quantity}x) • ${formatIDR(lineTotal)}`,
      action: {
        label: t.menu.viewCartAction,
        onClick: () => setCartOpen(true),
      },
    });
  };

  return (
    <KalaModal
      open={Boolean(item)}
      onClose={onClose}
      title={item.name}
      subtitle={`${item.sku} • ${formatIDR(item.price)}`}
      closeLabel={t.menu.closeModal}
      footer={
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-2 sm:justify-start">
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="Kurangi jumlah"
                disabled={quantity <= 1 || isSoldOut}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="kala-pressable inline-flex h-11 w-11 items-center justify-center rounded-control border border-line-strong bg-elevated text-ink disabled:opacity-40"
              >
                <Minus size={16} weight="bold" aria-hidden="true" />
              </button>
              <span className="tabular-mono w-9 text-center text-base font-semibold text-ink">
                {isSoldOut ? 0 : quantity}
              </span>
              <button
                type="button"
                aria-label="Tambah jumlah"
                disabled={quantity >= remainingForUser || isSoldOut}
                onClick={() =>
                  setQuantity((q) => Math.min(remainingForUser, q + 1))
                }
                className="kala-pressable inline-flex h-11 w-11 items-center justify-center rounded-control border border-line-strong bg-elevated text-ink disabled:opacity-40"
              >
                <Plus size={16} weight="bold" aria-hidden="true" />
              </button>
            </div>
            <span className="tabular-mono text-sm font-semibold text-ink sm:hidden">
              {isSoldOut ? t.menu.soldOut : formatIDR(lineTotal)}
            </span>
          </div>

          <Button
            variant="primary"
            disabled={isSoldOut}
            leftIcon={<ShoppingBag size={18} weight="bold" aria-hidden="true" />}
            onClick={handleAdd}
            className="w-full whitespace-nowrap sm:w-auto sm:flex-1"
          >
            {isSoldOut ? (
              t.menu.soldOut
            ) : (
              <>
                <span>{t.menu.addToCart}</span>
                <span className="hidden sm:inline"> • {formatIDR(lineTotal)}</span>
              </>
            )}
          </Button>
        </div>
      }
    >
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-12">
          <div className="aspect-[16/10] overflow-hidden rounded-card border border-line bg-surface sm:col-span-5 sm:aspect-[4/5]">
            <img
              src={item.image}
              alt={item.name}
              width={900}
              height={1124}
              fetchPriority="low"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col justify-between gap-3 sm:col-span-7">
            <div className="space-y-2.5">
              <div className="flex flex-wrap gap-2">
                {!item.isAvailable || item.stock <= 0 ? (
                  <Badge tone="danger">{t.menu.soldOut}</Badge>
                ) : (
                  <Badge
                    tone={
                      item.stock <= item.lowStockThreshold ? 'warning' : 'success'
                    }
                  >
                    {t.menu.stockLeft}: {item.stock}
                  </Badge>
                )}
              </div>
              <p className="text-sm leading-relaxed text-ink-muted">{description}</p>
            </div>

            {item.tastingProfile && (
              <TastingSpecSheet profile={item.tastingProfile} />
            )}
          </div>
        </div>

        <ModifierSelector
          groups={item.modifierGroups}
          selected={selectedMods}
          onToggle={handleToggleModifier}
        />

        <Textarea
          label={t.menu.notesLabel}
          placeholder={t.menu.notesPlaceholder}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={2}
          maxLength={140}
        />
      </div>
    </KalaModal>
  );
}
