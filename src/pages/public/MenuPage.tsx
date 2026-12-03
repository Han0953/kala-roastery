import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle,
  MagnifyingGlass,
  QrCode,
  Receipt,
  WarningCircle,
} from '@phosphor-icons/react';
import { isValidTableCodeFormat } from '@/lib/validation';
import { useTranslation } from '@/i18n/useTranslation';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';
import { AppLink } from '@/components/ui/AppLink';
import { Button } from '@/components/ui/Button';
import { KalaSelect } from '@/components/ui/KalaSelect';
import { KalaTabs } from '@/components/ui/KalaTabs';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import { MenuCard } from '@/components/menu/MenuCard';
import { MenuDetailModal } from '@/components/menu/MenuDetailModal';
import type { MenuCategoryId, MenuItem } from '@/types/domain';

type CategoryFilter = 'all' | MenuCategoryId;
type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'name-asc';

export function MenuPage() {
  const { lang, t } = useTranslation();
  const prefersReducedMotion = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();

  const items = useCatalogStore((s) => s.items);
  const tables = useOperationsStore((s) => s.tables);
  const orderType = useOrderStore((s) => s.orderType);
  const tableCode = useOrderStore((s) => s.tableCode);
  const orders = useOrderStore((s) => s.orders);
  const lockTableFromQr = useOrderStore((s) => s.lockTableFromQr);
  const setCartOpen = useUiStore((s) => s.setCartOpen);

  const activeOrdersCount = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.status === 'pending' ||
          o.status === 'preparing' ||
          o.status === 'ready',
      ).length,
    [orders],
  );

  const [category, setCategory] = useState<CategoryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortMode>('featured');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [invalidTableNotice, setInvalidTableNotice] = useState(false);

  const tableParam = searchParams.get('table');
  const itemParam = searchParams.get('item');

  useEffect(() => {
    if (!tableParam) {
      setInvalidTableNotice(false);
      return;
    }

    const normalized = tableParam.trim().toUpperCase();
    const matched = tables.find(
      (tbl) => tbl.code.toUpperCase() === normalized && tbl.isActive,
    );

    if (isValidTableCodeFormat(normalized) && matched) {
      lockTableFromQr(matched.code);
      setInvalidTableNotice(false);
    } else {
      setInvalidTableNotice(true);
    }
  }, [tableParam, tables, lockTableFromQr]);

  useEffect(() => {
    if (!itemParam) return;
    const found = items.find((i) => i.slug === itemParam);
    if (found) {
      setSelectedItem(found);
      const next = new URLSearchParams(searchParams);
      next.delete('item');
      setSearchParams(next, { replace: true });
    }
  }, [itemParam, items, searchParams, setSearchParams]);

  const tabItems = useMemo(
    () => [
      { id: 'all', label: t.menu.categoryAll, count: items.length },
      {
        id: 'signature',
        label: t.menu.categorySignature,
        count: items.filter((i) => i.categoryId === 'signature').length,
      },
      {
        id: 'espresso',
        label: t.menu.categoryEspresso,
        count: items.filter((i) => i.categoryId === 'espresso').length,
      },
      {
        id: 'manual-brew',
        label: t.menu.categoryManualBrew,
        count: items.filter((i) => i.categoryId === 'manual-brew').length,
      },
      {
        id: 'non-coffee',
        label: t.menu.categoryNonCoffee,
        count: items.filter((i) => i.categoryId === 'non-coffee').length,
      },
      {
        id: 'bakery',
        label: t.menu.categoryBakery,
        count: items.filter((i) => i.categoryId === 'bakery').length,
      },
    ],
    [items, t],
  );

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      if (category !== 'all' && item.categoryId !== category) return false;
      if (!q) return true;
      const desc = lang === 'en' ? item.descriptionEn : item.descriptionId;
      const notes = item.tastingProfile?.notes.join(' ') ?? '';
      return (
        item.name.toLowerCase().includes(q) ||
        desc.toLowerCase().includes(q) ||
        notes.toLowerCase().includes(q)
      );
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
      if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [items, category, searchQuery, sortBy, lang]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <ScrollReveal immediate className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-3">
          <h1
            style={{ fontSize: 'var(--text-page-title)' }}
            className="font-display font-medium leading-[1.1] tracking-[-0.02em] text-ink"
          >
            {t.menu.title}
          </h1>
          <p className="max-w-[60ch] text-base text-ink-muted">{t.menu.subtitle}</p>
        </div>

        {activeOrdersCount > 0 && (
          <AppLink
            to="/orders"
            className="kala-btn-secondary inline-flex min-h-[40px] items-center gap-2 rounded-control px-3.5 py-2 text-xs font-semibold text-ink"
          >
            <Receipt size={16} weight="bold" aria-hidden="true" className="text-accent" />
            <span>{t.order.activeBannerLabel}</span>
            <span className="tabular-mono inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-[11px] font-bold text-accent-ink">
              {activeOrdersCount}
            </span>
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </AppLink>
        )}
      </ScrollReveal>

      {orderType === 'dine-in' && tableCode && !invalidTableNotice && (
        <div
          role="status"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-card border border-success/35 bg-success-bg px-4 py-3 text-sm text-ink"
        >
          <div className="flex items-center gap-2.5">
            <CheckCircle
              size={20}
              weight="bold"
              aria-hidden="true"
              className="shrink-0 text-success"
            />
            <span>
              {t.menu.tableBannerPrefix}{' '}
              <strong className="tabular-mono font-semibold">{tableCode}</strong>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="tabular-mono rounded-badge border border-line-strong bg-elevated px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent"
            >
              {t.nav.cart}
            </button>
            <AppLink
              to="/scan"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
            >
              <QrCode size={15} aria-hidden="true" />
              <span>{t.menu.tableBannerChange}</span>
            </AppLink>
          </div>
        </div>
      )}

      {invalidTableNotice && (
        <div
          role="alert"
          className="mb-6 flex items-start gap-2.5 rounded-card border border-warning/40 bg-warning-bg px-4 py-3 text-sm text-ink"
        >
          <WarningCircle
            size={20}
            weight="bold"
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-warning"
          />
          <span>{t.menu.tableInvalidNotice}</span>
        </div>
      )}

      <ScrollReveal immediate delay={0.08} className="mb-6 space-y-4">
        <KalaTabs
          ariaLabel="Kategori menu"
          layoutGroupId="public-menu-category-tabs"
          items={tabItems}
          activeId={category}
          onChange={(id) => setCategory(id as CategoryFilter)}
        />

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <MagnifyingGlass
              size={18}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
            />
            <input
              type="search"
              aria-label={t.menu.searchPlaceholder}
              placeholder={t.menu.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="min-h-[44px] w-full rounded-control border border-line-strong bg-elevated py-2 pr-3.5 pl-10 text-sm text-ink placeholder:text-ink-muted/75 focus:border-accent"
            />
          </div>

          <div className="w-full sm:w-56">
            <KalaSelect
              ariaLabel={t.menu.sortLabel}
              value={sortBy}
              onChange={(val) => setSortBy(val as SortMode)}
              options={[
                { value: 'featured', label: t.menu.sortFeatured },
                { value: 'price-asc', label: t.menu.sortPriceAsc },
                { value: 'price-desc', label: t.menu.sortPriceDesc },
                { value: 'name-asc', label: t.menu.sortNameAsc },
              ]}
            />
          </div>
        </div>
      </ScrollReveal>

      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-start gap-4 rounded-card border border-line bg-elevated p-8">
          <p className="text-base font-medium text-ink">{t.menu.emptyTitle}</p>
          <Button
            variant="outline"
            onClick={() => {
              setCategory('all');
              setSearchQuery('');
              setSortBy('featured');
            }}
          >
            {t.menu.emptyAction}
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          {filteredItems.map((item, idx) => (
            <motion.div
              key={`${category}-${item.id}`}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'translateY(18px)' }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, transform: 'translateY(0px)' }
              }
              transition={{
                duration: prefersReducedMotion ? 0.16 : 0.45,
                delay: prefersReducedMotion ? 0 : Math.min(idx, 8) * 0.045,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="h-full"
            >
              <MenuCard item={item} onSelect={setSelectedItem} />
            </motion.div>
          ))}
        </div>
      )}

      <MenuDetailModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
      />
    </div>
  );
}
