import { useLocation } from 'react-router';
import {
  ArrowSquareOut,
  CalendarCheck,
  CaretLeft,
  CaretRight,
  Coffee,
  Gauge,
  QrCode,
  Receipt,
  SignOut,
  Sliders,
  Ticket,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/store/useAuthStore';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useCmsStore } from '@/store/useCmsStore';
import { useOrderStore } from '@/store/useOrderStore';
import { AppLink } from '@/components/ui/AppLink';

export interface AdminNavItem {
  to: string;
  label: string;
  icon: typeof Gauge;
  badgeCount?: number;
  badgeTone?: 'warning' | 'accent';
}

export function useAdminNavItems(): AdminNavItem[] {
  const orders = useOrderStore((s) => s.orders);
  const items = useCatalogStore((s) => s.items);

  const activeOrdersCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'preparing',
  ).length;
  const lowStockCount = items.filter(
    (i) => i.stock <= i.lowStockThreshold,
  ).length;

  return [
    { to: '/admin', label: 'Dashboard', icon: Gauge },
    {
      to: '/admin/orders',
      label: 'Orders',
      icon: Receipt,
      badgeCount: activeOrdersCount,
      badgeTone: 'accent',
    },
    {
      to: '/admin/menu',
      label: 'Menu & Inventory',
      icon: Coffee,
      badgeCount: lowStockCount,
      badgeTone: 'warning',
    },
    { to: '/admin/tables', label: 'Meja & QR', icon: QrCode },
    { to: '/admin/reservations', label: 'Reservasi', icon: CalendarCheck },
    { to: '/admin/vouchers', label: 'Vouchers', icon: Ticket },
    { to: '/admin/cms', label: 'CMS & Tema', icon: Sliders },
  ];
}

export interface AdminSidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export function AdminSidebar({
  collapsed,
  onToggleCollapse,
}: AdminSidebarProps) {
  const { pathname } = useLocation();
  const cms = useCmsStore((s) => s.cms);
  const logout = useAuthStore((s) => s.logout);
  const navItems = useAdminNavItems();

  return (
    <aside
      aria-label="Navigasi Panel Admin"
      className={cn(
        'no-print sticky top-0 hidden h-[100svh] shrink-0 flex-col justify-between border-r border-line bg-surface transition-[width] duration-200 ease-[var(--ease-out)] lg:flex',
        collapsed ? 'w-[76px]' : 'w-64',
      )}
    >
      <div className="flex flex-col gap-4 p-3">
        <div className="flex items-center justify-between gap-2 border-b border-line pb-3">
          <AppLink
            to="/admin"
            className="flex min-w-0 items-center gap-2.5 px-1 py-1"
          >
            <img
              src="/favicon.svg"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 shrink-0"
            />
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-semibold text-ink">
                  {cms.brandName}
                </p>
                <p className="tabular-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                  Admin Panel
                </p>
              </div>
            )}
          </AppLink>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-expanded={!collapsed}
            aria-label={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            title={collapsed ? 'Perluas sidebar' : 'Ciutkan sidebar'}
            className="kala-pressable inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-line bg-elevated text-ink hover:border-line-strong"
          >
            {collapsed ? (
              <CaretRight size={16} weight="bold" aria-hidden="true" />
            ) : (
              <CaretLeft size={16} weight="bold" aria-hidden="true" />
            )}
          </button>
        </div>

        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.to === '/admin'
                ? pathname === '/admin'
                : pathname.startsWith(item.to);
            return (
              <AppLink
                key={item.to}
                to={item.to}
                aria-current={isActive ? 'page' : undefined}
                title={collapsed ? item.label : undefined}
                className={cn(
                  'relative flex min-h-[44px] items-center justify-between gap-2.5 rounded-control border px-3 py-2 text-sm font-medium transition-colors',
                  isActive
                    ? 'border-accent bg-accent text-accent-ink'
                    : 'border-transparent text-ink hover:bg-elevated',
                  collapsed && 'justify-center px-0',
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    size={19}
                    weight={isActive ? 'fill' : 'regular'}
                    aria-hidden="true"
                    className="shrink-0"
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </span>

                {!collapsed &&
                  typeof item.badgeCount === 'number' &&
                  item.badgeCount > 0 && (
                    <span
                      className={cn(
                        'tabular-mono inline-flex h-5 min-w-5 items-center justify-center rounded-badge px-1.5 text-[11px] font-bold',
                        isActive
                          ? 'bg-accent-ink text-accent'
                          : item.badgeTone === 'warning'
                            ? 'bg-warning-bg text-warning'
                            : 'bg-accent-soft text-accent',
                      )}
                    >
                      {item.badgeCount}
                    </span>
                  )}

                {collapsed &&
                  typeof item.badgeCount === 'number' &&
                  item.badgeCount > 0 && (
                    <span
                      aria-hidden="true"
                      className="absolute top-2 right-2 h-2 w-2 rounded-full bg-warning"
                    />
                  )}
              </AppLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-line p-3">
        <AppLink
          to="/"
          title={collapsed ? 'Lihat Storefront' : undefined}
          className={cn(
            'flex min-h-[44px] items-center gap-2.5 rounded-control border border-line-strong bg-elevated px-3 py-2 text-sm font-medium text-ink hover:border-accent',
            collapsed && 'justify-center px-0',
          )}
        >
          <ArrowSquareOut size={18} aria-hidden="true" className="shrink-0" />
          {!collapsed && <span>Lihat Storefront</span>}
        </AppLink>

        <button
          type="button"
          onClick={logout}
          title={collapsed ? 'Keluar Admin' : undefined}
          className={cn(
            'kala-pressable flex min-h-[44px] w-full items-center gap-2.5 rounded-control border border-transparent px-3 py-2 text-sm font-medium text-danger hover:bg-danger-bg',
            collapsed && 'justify-center px-0',
          )}
        >
          <SignOut size={18} aria-hidden="true" className="shrink-0" />
          {!collapsed && <span>Keluar</span>}
        </button>
      </div>
    </aside>
  );
}
