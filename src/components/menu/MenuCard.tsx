import { Plus, SlidersHorizontal } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { formatIDR } from '@/lib/format';
import { useTranslation } from '@/i18n/useTranslation';
import { Badge } from '@/components/ui/Badge';
import type { MenuItem } from '@/types/domain';

export interface MenuCardProps {
  item: MenuItem;
  onSelect: (item: MenuItem) => void;
  variant?: 'default' | 'featured-wide';
}

export function MenuCard({
  item,
  onSelect,
  variant = 'default',
}: MenuCardProps) {
  const { lang, t } = useTranslation();
  const isSoldOut = !item.isAvailable || item.stock <= 0;
  const isLowStock = !isSoldOut && item.stock <= item.lowStockThreshold;
  const description = lang === 'en' ? item.descriptionEn : item.descriptionId;

  if (variant === 'featured-wide') {
    return (
      <article className="kala-hover-zoom group grid overflow-hidden rounded-card border border-line bg-elevated md:grid-cols-12">
        <div className="relative aspect-[4/3] overflow-hidden bg-surface md:col-span-6 md:aspect-auto md:min-h-[22rem]">
          <img
            src={item.image}
            alt={item.name}
            width={900}
            height={1124}
            loading="lazy"
            decoding="async"
            className={cn(
              'h-full w-full object-cover',
              isSoldOut && 'grayscale opacity-65',
            )}
          />
          <div className="absolute top-3 left-3 flex flex-wrap gap-2">
            <Badge tone="accent">{t.home.featuredLabel}</Badge>
            {isSoldOut && <Badge tone="danger">{t.menu.soldOut}</Badge>}
            {isLowStock && (
              <Badge tone="warning">
                {t.menu.stockLeft} {item.stock}
              </Badge>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between gap-6 p-5 sm:p-8 md:col-span-6">
          <div className="space-y-3">
            <p className="tabular-mono text-xs uppercase tracking-[0.06em] text-ink-muted">
              {item.sku}
              {item.tastingProfile ? ` • ${item.tastingProfile.origin}` : ''}
            </p>
            <h3 className="text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
              {item.name}
            </h3>
            <p className="max-w-[52ch] text-sm leading-relaxed text-ink-muted sm:text-base">
              {description}
            </p>
            {item.tastingProfile && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {item.tastingProfile.notes.map((note) => (
                  <span
                    key={note}
                    className="rounded-badge border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink"
                  >
                    {note}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
            <span className="tabular-mono text-lg font-semibold text-ink">
              {formatIDR(item.price)}
            </span>
            <button
              type="button"
              onClick={() => onSelect(item)}
              disabled={isSoldOut}
              className="kala-pressable inline-flex min-h-[44px] items-center gap-2 rounded-control bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink hover:bg-accent-hover disabled:opacity-50"
            >
              <SlidersHorizontal size={16} weight="bold" aria-hidden="true" />
              <span>{isSoldOut ? t.menu.soldOut : t.menu.customizeAndOrder}</span>
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="kala-hover-zoom group flex flex-row overflow-hidden rounded-card border border-line bg-elevated sm:flex-col">
      <div className="relative aspect-[4/5] w-28 shrink-0 overflow-hidden bg-surface sm:w-full">
        <img
          src={item.image}
          alt={item.name}
          width={900}
          height={1124}
          loading="lazy"
          decoding="async"
          className={cn(
            'h-full w-full object-cover',
            isSoldOut && 'grayscale opacity-65',
          )}
        />
        <div className="absolute top-2.5 left-2.5 hidden flex-wrap gap-1.5 sm:flex">
          {isSoldOut && <Badge tone="danger">{t.menu.soldOut}</Badge>}
          {isLowStock && (
            <Badge tone="warning">
              {t.menu.stockLeft} {item.stock}
            </Badge>
          )}
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 p-3.5 sm:p-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-1.5">
            <span className="tabular-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
              {item.sku}
            </span>
            <div className="flex gap-1 sm:hidden">
              {isSoldOut && <Badge tone="danger">{t.menu.soldOut}</Badge>}
              {isLowStock && (
                <Badge tone="warning">
                  {t.menu.stockLeft} {item.stock}
                </Badge>
              )}
            </div>
          </div>

          <h3 className="text-base font-medium leading-snug text-ink sm:text-xl">
            {item.name}
          </h3>

          <p className="line-clamp-2 text-xs leading-relaxed text-ink-muted sm:text-sm">
            {description}
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line pt-3">
          <span className="tabular-mono text-sm font-semibold text-ink sm:text-base">
            {formatIDR(item.price)}
          </span>
          <button
            type="button"
            onClick={() => onSelect(item)}
            disabled={isSoldOut}
            aria-label={`${item.name}: ${isSoldOut ? t.menu.soldOut : t.menu.customizeAndOrder}`}
            className="kala-pressable inline-flex min-h-[44px] items-center gap-1.5 rounded-control border border-line-strong bg-surface px-3.5 py-2 text-xs font-semibold text-ink hover:border-accent hover:bg-accent hover:text-accent-ink disabled:opacity-50 sm:text-sm"
          >
            <Plus size={15} weight="bold" aria-hidden="true" />
            <span>{isSoldOut ? t.menu.soldOut : t.menu.customizeAndOrder}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
