import { useLocation } from 'react-router';
import {
  Coffee,
  House,
  QrCode,
  Receipt,
  ShoppingBag,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { useTranslation } from '@/i18n/useTranslation';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';
import { AppLink } from '@/components/ui/AppLink';

export function MobileBottomBar() {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const cart = useOrderStore((s) => s.cart);
  const orders = useOrderStore((s) => s.orders);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeOrdersCount = orders.filter(
    (o) =>
      o.status === 'pending' ||
      o.status === 'preparing' ||
      o.status === 'ready',
  ).length;
  const setCartOpen = useUiStore((s) => s.setCartOpen);

  const isOrdersActive = pathname.startsWith('/order');

  const linkClass = (active: boolean) =>
    cn(
      'flex min-h-[48px] min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-control px-1 py-1.5 text-[10px] leading-tight font-medium whitespace-nowrap transition-colors',
      active ? 'font-semibold text-accent' : 'text-ink-muted hover:text-ink',
    );

  return (
    <nav
      aria-label="Navigasi cepat seluler"
      style={{ backgroundColor: 'var(--bg-header-glass)' }}
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line px-1.5 pt-1 pb-[calc(0.35rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around gap-0.5">
        <AppLink
          to="/"
          aria-current={pathname === '/' ? 'page' : undefined}
          className={linkClass(pathname === '/')}
        >
          <House
            size={19}
            weight={pathname === '/' ? 'fill' : 'regular'}
            aria-hidden="true"
          />
          <span>{t.nav.home}</span>
        </AppLink>

        <AppLink
          to="/menu"
          aria-current={pathname.startsWith('/menu') ? 'page' : undefined}
          className={linkClass(pathname.startsWith('/menu'))}
        >
          <Coffee
            size={19}
            weight={pathname.startsWith('/menu') ? 'fill' : 'regular'}
            aria-hidden="true"
          />
          <span>{t.nav.menu}</span>
        </AppLink>

        <AppLink
          to="/scan"
          aria-current={pathname.startsWith('/scan') ? 'page' : undefined}
          className={linkClass(pathname.startsWith('/scan'))}
        >
          <QrCode
            size={19}
            weight={pathname.startsWith('/scan') ? 'fill' : 'regular'}
            aria-hidden="true"
          />
          <span>{t.nav.scanQr}</span>
        </AppLink>

        <AppLink
          to="/orders"
          aria-current={isOrdersActive ? 'page' : undefined}
          className={linkClass(isOrdersActive)}
        >
          <span className="relative inline-flex">
            <Receipt
              size={19}
              weight={isOrdersActive ? 'fill' : 'regular'}
              aria-hidden="true"
            />
            {activeOrdersCount > 0 && (
              <span className="tabular-mono absolute -top-1.5 -right-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-accent-ink">
                {activeOrdersCount}
              </span>
            )}
          </span>
          <span>{t.nav.orders}</span>
        </AppLink>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label={`${t.nav.cart} (${cartCount})`}
          className={linkClass(false)}
        >
          <span className="relative inline-flex">
            <ShoppingBag size={19} weight="regular" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="tabular-mono absolute -top-1.5 -right-2 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[9px] font-bold text-accent-ink">
                {cartCount}
              </span>
            )}
          </span>
          <span>{t.nav.cart}</span>
        </button>
      </div>
    </nav>
  );
}
