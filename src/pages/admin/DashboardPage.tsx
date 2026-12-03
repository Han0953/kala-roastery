import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Warning } from '@phosphor-icons/react';
import { formatDateTimeID, formatIDR } from '@/lib/format';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';
import { AppLink } from '@/components/ui/AppLink';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { KalaDataTable, type KalaColumn } from '@/components/ui/KalaDataTable';
import type { MenuCategoryId, Order } from '@/types/domain';

const CATEGORY_LABELS: Record<MenuCategoryId, string> = {
  signature: 'Signature',
  espresso: 'Espresso',
  'manual-brew': 'Manual Brew',
  'non-coffee': 'Non-Coffee',
  bakery: 'Bakery',
};

export function DashboardPage() {
  const items = useCatalogStore((s) => s.items);
  const restockItem = useCatalogStore((s) => s.restockItem);
  const orders = useOrderStore((s) => s.orders);
  const reservations = useOperationsStore((s) => s.reservations);
  const pushToast = useUiStore((s) => s.pushToast);
  const prefersReducedMotion = useReducedMotion();

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelled');
    const revenue = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    const activeOrders = orders.filter(
      (o) => o.status === 'pending' || o.status === 'preparing' || o.status === 'ready',
    ).length;
    const pendingReservations = reservations.filter(
      (r) => r.status === 'pending',
    ).length;
    const lowStockItems = [...items]
      .filter((i) => i.stock <= i.lowStockThreshold)
      .sort((a, b) => a.stock - b.stock);

    return {
      revenue,
      validOrdersCount: validOrders.length,
      activeOrders,
      pendingReservations,
      lowStockItems,
    };
  }, [orders, items, reservations]);

  const categoryStockBars = useMemo(() => {
    const categories: MenuCategoryId[] = [
      'signature',
      'espresso',
      'manual-brew',
      'non-coffee',
      'bakery',
    ];
    const counts = categories.map((cat) => {
      const catItems = items.filter((i) => i.categoryId === cat);
      const totalStock = catItems.reduce((sum, i) => sum + i.stock, 0);
      return {
        id: cat,
        label: CATEGORY_LABELS[cat],
        itemCount: catItems.length,
        totalStock,
      };
    });
    const maxStock = Math.max(1, ...counts.map((c) => c.totalStock));
    return { counts, maxStock };
  }, [items]);

  const recentColumns: KalaColumn<Order>[] = [
    {
      key: 'code',
      header: 'Kode & Waktu',
      isRowHeader: true,
      render: (row) => (
        <div>
          <p className="tabular-mono font-semibold text-ink">{row.orderCode}</p>
          <p className="text-xs text-ink-muted">{formatDateTimeID(row.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'customer',
      header: 'Tamu & Layanan',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.customerName}</p>
          <p className="tabular-mono text-xs text-ink-muted">
            {row.orderType === 'dine-in'
              ? `Dine-In (${row.tableCode ?? '-'})`
              : `Takeaway (${row.pickupTime ?? 'ASAP'})`}
          </p>
        </div>
      ),
    },
    {
      key: 'total',
      header: 'Total (IDR)',
      align: 'right',
      render: (row) => (
        <span className="tabular-mono font-semibold text-ink">
          {formatIDR(row.totalAmount)}
        </span>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge
          tone={
            row.status === 'cancelled'
              ? 'danger'
              : row.status === 'completed' || row.status === 'ready'
                ? 'success'
                : 'warning'
          }
        >
          {row.status}
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1
            style={{ fontSize: 'var(--text-admin-title)' }}
            className="font-display font-semibold leading-[1.18] tracking-[-0.02em] text-ink"
          >
            Dashboard Operasional
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Ringkasan pesanan aktif, peringatan stok menipis, dan reservasi hari ini (data lokal simulasi).
          </p>
        </div>
        <AppLink
          to="/admin/orders"
          className="kala-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-control px-4 py-2 text-sm font-medium sm:w-auto"
        >
          <span>Kelola Semua Pesanan</span>
          <span className="kala-btn-icon-right inline-flex shrink-0 transition-transform duration-200 ease-[var(--ease-out)]">
            <ArrowRight size={16} weight="bold" aria-hidden="true" />
          </span>
        </AppLink>
      </div>

      {/* Real State Metric Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: 'Omzet Tercatat (Simulasi)',
            value: formatIDR(metrics.revenue),
            sub: `Dari ${metrics.validOrdersCount} pesanan non-batal`,
            tone: 'text-ink',
          },
          {
            label: 'Pesanan Perlu Proses',
            value: String(metrics.activeOrders),
            sub: 'Pending, Preparing, atau Ready',
            tone: 'text-ink',
          },
          {
            label: 'Stok Menipis (≤ 5)',
            value: String(metrics.lowStockItems.length),
            sub: 'Item siap restock cepat',
            tone: 'text-warning',
          },
          {
            label: 'Reservasi Menunggu',
            value: String(metrics.pendingReservations),
            sub: 'Area Indoor & Outdoor',
            tone: 'text-ink',
          },
        ].map((stat, idx) => (
          <motion.div
            key={stat.label}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: 'translateY(10px)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, transform: 'translateY(0px)' }
            }
            transition={{
              duration: prefersReducedMotion ? 0.14 : 0.32,
              delay: prefersReducedMotion ? 0 : idx * 0.045,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="rounded-card border border-line bg-elevated p-5"
          >
            <p className="tabular-mono text-xs uppercase tracking-[0.06em] text-ink-muted">
              {stat.label}
            </p>
            <p
              className={`tabular-mono mt-2 truncate text-xl font-bold sm:text-2xl ${stat.tone}`}
            >
              {stat.value}
            </p>
            <p className="mt-1 text-xs text-ink-muted">{stat.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Priority Low-Stock Alert + SVG Category Bar */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-card border border-line bg-elevated p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2 border-b border-line pb-3">
            <div className="flex items-center gap-2">
              <Warning
                size={20}
                weight="bold"
                aria-hidden="true"
                className="text-warning"
              />
              <h2 className="text-lg font-semibold text-ink">
                Peringatan Stok Menipis (Low-Stock Alert)
              </h2>
            </div>
            <AppLink
              to="/admin/menu"
              className="text-xs font-semibold text-accent hover:underline"
            >
              Buka Inventory
            </AppLink>
          </div>

          {metrics.lowStockItems.length === 0 ? (
            <p className="rounded-control border border-line bg-surface/60 p-4 text-sm text-ink-muted">
              Seluruh item menu saat ini memiliki stok di atas ambang batas aman.
            </p>
          ) : (
            <ul className="space-y-3">
              {metrics.lowStockItems.map((item) => (
                <li
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-line bg-surface/55 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-ink">{item.name}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="tabular-mono text-xs text-ink-muted">
                        {item.sku}
                      </span>
                      <Badge tone={item.stock === 0 ? 'danger' : 'warning'}>
                        {item.stock === 0 ? 'Sold Out (0)' : `Sisa ${item.stock}`}
                      </Badge>
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      restockItem(item.id, 10);
                      pushToast({
                        tone: 'success',
                        title: `Restock +10: ${item.name}`,
                        description: `Stok baru: ${item.stock + 10}`,
                      });
                    }}
                  >
                    +10 Stok
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Lightweight Accessible SVG Stock Distribution */}
        <section className="rounded-card border border-line bg-elevated p-5 sm:p-6 lg:col-span-5">
          <h2 className="mb-4 border-b border-line pb-3 text-lg font-semibold text-ink">
            Distribusi Stok per Kategori
          </h2>
          <div className="space-y-4">
            {categoryStockBars.counts.map((cat) => {
              const pct = Math.round(
                (cat.totalStock / categoryStockBars.maxStock) * 100,
              );
              return (
                <div key={cat.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-ink">
                      {cat.label} ({cat.itemCount} menu)
                    </span>
                    <span className="tabular-mono font-semibold text-ink">
                      {cat.totalStock} porsi
                    </span>
                  </div>
                  <svg
                    role="img"
                    aria-label={`${cat.label}: ${cat.totalStock} porsi`}
                    viewBox="0 0 100 6"
                    preserveAspectRatio="none"
                    className="h-2.5 w-full overflow-hidden rounded-full bg-surface"
                  >
                    <motion.rect
                      x="0"
                      y="0"
                      width={Math.max(4, pct)}
                      height="6"
                      rx="3"
                      fill="var(--accent)"
                      style={{ transformOrigin: 'left center' }}
                      initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: prefersReducedMotion ? 0 : 0.55,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    />
                  </svg>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Latest 5 Orders */}
      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-ink">5 Pesanan Terbaru</h2>
        <KalaDataTable
          ariaLabel="Daftar 5 pesanan terbaru"
          columns={recentColumns}
          data={orders.slice(0, 5)}
          getRowKey={(o) => o.id}
          emptyTitle="Belum ada pesanan tercatat."
          emptyDescription="Buat pesanan simulasi dari halaman Menu untuk melihat alur order dan pengurangan stok."
          emptyAction={
            <AppLink
              to="/menu"
              className="inline-flex min-h-[40px] items-center rounded-control border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink"
            >
              Buka Menu Publik
            </AppLink>
          }
        />
      </section>
    </div>
  );
}

export const Component = DashboardPage;
export default DashboardPage;
