import { useLocation } from 'react-router';
import { Coffee, House, QrCode, ShoppingBag } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { useTranslation } from '@/i18n/useTranslation';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';
import { AppLink } from '@/components/ui/AppLink';

export function MobileBottomBar() {
  const { pathname } = useLocation();
  const { t } = useTranslation();
  const cart = useOrderStore((s) => s.cart);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const setCartOpen = useUiStore((s) => s.setCartOpen);

  const linkClass = (active: boolean) =>
    cn(
      'flex min-h-[48px] flex-1 flex-col items-center justify-center gap-1 rounded-control px-1 py-1.5 text-[11px] font-medium transition-colors',
      active ? 'font-semibold text-accent' : 'text-ink-muted hover:text-ink',
    );

  return (
    <nav
      aria-label="Navigasi cepat seluler"
      style={{ backgroundColor: 'var(--bg-header-glass)' }}
      className="no-print fixed inset-x-0 bottom-0 z-40 border-t border-line px-2 pt-1 pb-[calc(0.35rem+env(safe-area-inset-bottom))] backdrop-blur-md sm:hidden"
    >
      <div className="mx-auto flex max-w-md items-center justify-around gap-1">
        <AppLink
          to="/"
          aria-current={pathname === '/' ? 'page' : undefined}
          className={linkClass(pathname === '/')}
        >
          <House
            size={20}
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
            size={20}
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
            size={20}
            weight={pathname.startsWith('/scan') ? 'fill' : 'regular'}
            aria-hidden="true"
          />
          <span>{t.nav.scanQr}</span>
        </AppLink>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label={`${t.nav.cart} (${cartCount})`}
          className={linkClass(false)}
        >
          <span className="relative inline-flex">
            <ShoppingBag size={20} weight="regular" aria-hidden="true" />
            {cartCount > 0 && (
              <span className="tabular-mono absolute -top-1.5 -right-2.5 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-ink">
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
