import { useLocation } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowSquareOut,
  CalendarCheck,
  Coffee,
  Gauge,
  QrCode,
  Receipt,
  SidebarSimple,
  SignOut,
  Sliders,
  Ticket,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/store/useAuthStore';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useCmsStore } from '@/store/useCmsStore';
import { useOperationsStore } from '@/store/useOperationsStore';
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
  const reservations = useOperationsStore((s) => s.reservations);

  const activeOrdersCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'preparing',
  ).length;
  const lowStockCount = items.filter(
    (i) => i.stock <= i.lowStockThreshold,
  ).length;
  const pendingReservationsCount = reservations.filter(
    (r) => r.status === 'pending',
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
    {
      to: '/admin/reservations',
      label: 'Reservasi',
      icon: CalendarCheck,
      badgeCount: pendingReservationsCount,
      badgeTone: 'accent',
    },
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
  const prefersReducedMotion = useReducedMotion();

  return (
    <aside
      aria-label="Navigasi Panel Admin"
      style={{
        width: collapsed ? 72 : 256,
        transition: 'width 240ms cubic-bezier(0.4, 0, 0.2, 1)',
      }}
      className="no-print fixed inset-y-0 left-0 z-40 hidden h-[100dvh] flex-col justify-between overflow-hidden border-r border-line bg-surface lg:flex"
    >
      <div className="flex flex-col gap-4 px-3 py-3">
        <div className="flex h-12 items-center justify-between border-b border-line pb-3">
          {collapsed ? (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-expanded={false}
              aria-label="Buka sidebar"
              title="Buka sidebar"
              className="kala-pressable group relative flex h-10 w-12 shrink-0 items-center justify-center rounded-control border border-transparent hover:border-line-strong hover:bg-elevated focus-visible:border-accent"
            >
              <img
                src="/favicon.svg"
                alt=""
                width={28}
                height={28}
                className="h-7 w-7 transition-opacity duration-150 group-hover:opacity-0 group-focus-visible:opacity-0"
              />
              <SidebarSimple
                size={20}
                weight="bold"
                aria-hidden="true"
                className="absolute text-ink opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100"
              />
            </button>
          ) : (
            <>
              <AppLink
                to="/admin"
                className="flex min-w-0 flex-1 items-center overflow-hidden rounded-control py-1"
              >
                <span className="flex w-12 shrink-0 items-center justify-center">
                  <img
                    src="/favicon.svg"
                    alt=""
                    width={28}
                    height={28}
                    className="h-7 w-7 shrink-0"
                  />
                </span>
                <div className="min-w-0 pr-2">
                  <p className="truncate whitespace-nowrap font-display text-sm font-semibold text-ink">
                    {cms.brandName}
                  </p>
                  <p className="tabular-mono truncate whitespace-nowrap text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                    Admin Panel
                  </p>
                </div>
              </AppLink>

              <button
                type="button"
                onClick={onToggleCollapse}
                aria-expanded={true}
                aria-label="Tutup sidebar"
                title="Tutup sidebar"
                className="kala-pressable inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-control border border-line bg-elevated text-ink hover:border-accent"
              >
                <SidebarSimple size={18} weight="bold" aria-hidden="true" />
              </button>
            </>
          )}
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
                  'relative flex h-11 items-center overflow-hidden rounded-control text-sm font-medium transition-colors duration-150',
                  isActive
                    ? 'text-accent-ink'
                    : 'text-ink hover:bg-elevated',
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="admin-active-nav"
                    aria-hidden="true"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0.12 }
                        : {
                            type: 'spring',
                            stiffness: 420,
                            damping: 38,
                            bounce: 0,
                          }
                    }
                    className="absolute inset-0 rounded-control bg-accent"
                  />
                )}

                <span className="relative z-10 flex w-12 shrink-0 items-center justify-center">
                  <Icon
                    size={19}
                    weight={isActive ? 'fill' : 'regular'}
                    aria-hidden="true"
                  />
                  {collapsed &&
                    typeof item.badgeCount === 'number' &&
                    item.badgeCount > 0 && (
                      <span
                        aria-hidden="true"
                        className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-warning"
                      />
                    )}
                </span>

                <span
                  className={cn(
                    'relative z-10 flex-1 truncate whitespace-nowrap pr-2 transition-opacity duration-150',
                    collapsed ? 'pointer-events-none opacity-0' : 'opacity-100',
                  )}
                >
                  {item.label}
                </span>

                {typeof item.badgeCount === 'number' && item.badgeCount > 0 && (
                  <span
                    className={cn(
                      'tabular-mono relative z-10 mr-2.5 inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-badge px-1.5 text-[11px] font-bold transition-opacity duration-150',
                      collapsed && 'pointer-events-none opacity-0',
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
              </AppLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-line px-3 py-3">
        <AppLink
          to="/"
          title={collapsed ? 'Lihat Storefront' : undefined}
          className="flex h-11 items-center overflow-hidden rounded-control border border-line-strong bg-elevated text-sm font-medium text-ink transition-colors hover:border-accent"
        >
          <span className="flex w-12 shrink-0 items-center justify-center">
            <ArrowSquareOut size={18} aria-hidden="true" />
          </span>
          <span
            className={cn(
              'truncate whitespace-nowrap pr-3 transition-opacity duration-150',
              collapsed ? 'pointer-events-none opacity-0' : 'opacity-100',
            )}
          >
            Lihat Storefront
          </span>
        </AppLink>

        <button
          type="button"
          onClick={logout}
          title={collapsed ? 'Keluar Admin' : undefined}
          className="kala-pressable flex h-11 w-full items-center overflow-hidden rounded-control border border-transparent text-sm font-medium text-danger transition-colors hover:bg-danger-bg"
        >
          <span className="flex w-12 shrink-0 items-center justify-center">
            <SignOut size={18} aria-hidden="true" />
          </span>
          <span
            className={cn(
              'truncate whitespace-nowrap pr-3 transition-opacity duration-150',
              collapsed ? 'pointer-events-none opacity-0' : 'opacity-100',
            )}
          >
            Keluar
          </span>
        </button>
      </div>
    </aside>
  );
}
