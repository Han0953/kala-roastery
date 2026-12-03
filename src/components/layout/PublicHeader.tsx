import { useEffect, useState } from 'react';
import { useLocation } from 'react-router';
import { motion } from 'framer-motion';
import {
  List,
  Moon,
  Palette,
  ShoppingBag,
  Sun,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { isCafeOpenNow, padHour } from '@/lib/format';
import { useTranslation } from '@/i18n/useTranslation';
import { useCmsStore } from '@/store/useCmsStore';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';
import { AppLink } from '@/components/ui/AppLink';
import { KalaDrawer } from '@/components/ui/KalaDrawer';
import { KalaSelect } from '@/components/ui/KalaSelect';
import type { ThemePreset } from '@/types/domain';

export function PublicHeader() {
  const { pathname } = useLocation();
  const { lang, t, setLang } = useTranslation();

  const cms = useCmsStore((s) => s.cms);
  const visitorTheme = useCmsStore((s) => s.visitorTheme);
  const visitorColorMode = useCmsStore((s) => s.visitorColorMode);
  const setVisitorTheme = useCmsStore((s) => s.setVisitorTheme);
  const toggleColorMode = useCmsStore((s) => s.toggleColorMode);

  const effectiveTheme = visitorTheme ?? cms.defaultTheme;
  const effectiveMode = visitorColorMode ?? cms.defaultColorMode;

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

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.scrollY > 28 : false,
  );

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 28;
      setIsScrolled((prev) => (prev === next ? prev : next));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isHeroMerged = pathname === '/' && !isScrolled;

  const isOpenNow = isCafeOpenNow(cms.openHour, cms.closeHour);
  const statusText = isOpenNow
    ? t.status.openNow
    : `${t.status.closedOpensAt} ${padHour(cms.openHour)}`;

  const navItems = [
    { to: '/', label: t.nav.home },
    { to: '/menu', label: t.nav.menu },
    { to: '/scan', label: t.nav.scanQr },
    { to: '/orders', label: t.nav.orders, badge: activeOrdersCount },
    { to: '/reservation', label: t.nav.reservation },
    { to: '/story', label: t.nav.story },
    { to: '/locations', label: t.nav.locations },
  ];

  const themeOptions = [
    { value: 'artisan', label: t.nav.themeArtisan },
    { value: 'lab', label: t.nav.themeLab },
  ];

  const heroControlClass =
    'border-[#F3ECE1]/30 bg-[#14110F]/35 text-[#FFFDF9] backdrop-blur-sm hover:border-[#F3ECE1]/65';
  const solidControlClass =
    'border-line-strong bg-elevated text-ink hover:border-ink';

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-control focus:bg-accent focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-accent-ink"
      >
        {t.nav.skipToContent}
      </a>

      <header
        style={
          isHeroMerged
            ? undefined
            : { backgroundColor: 'var(--bg-header-glass)' }
        }
        className={cn(
          'no-print fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-300 ease-[var(--ease-out)]',
          isHeroMerged
            ? 'border-b border-transparent bg-transparent backdrop-blur-none'
            : 'border-b border-line backdrop-blur-md',
        )}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:gap-5 lg:px-8">
          <AppLink
            to="/"
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-control py-1 focus-visible:outline-accent"
          >
            <img
              src="/favicon.svg"
              alt=""
              width={32}
              height={32}
              className="h-7 w-7 shrink-0 sm:h-8 sm:w-8"
            />
            <span
              className={cn(
                'font-display text-base font-semibold tracking-[-0.02em] whitespace-nowrap transition-colors duration-300 sm:text-lg',
                isHeroMerged ? 'text-[#FFFDF9]' : 'text-ink',
              )}
            >
              {cms.brandName}
            </span>
          </AppLink>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-0.5 lg:flex xl:gap-1">
            {navItems.map((item) => {
              const isActive =
                item.to === '/'
                  ? pathname === '/'
                  : item.to === '/orders'
                    ? pathname.startsWith('/order')
                    : pathname.startsWith(item.to);
              return (
                <AppLink
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-2 py-2 text-sm transition-colors duration-200 xl:px-3',
                    isHeroMerged
                      ? isActive
                        ? 'font-semibold text-[#FFFDF9]'
                        : 'font-medium text-[#F3ECE1]/80 hover:bg-white/10 hover:text-[#FFFDF9]'
                      : isActive
                        ? 'font-semibold text-ink'
                        : 'font-medium text-ink-muted hover:bg-surface hover:text-ink',
                  )}
                >
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="tabular-mono inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-ink">
                      {item.badge}
                    </span>
                  )}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute inset-x-2 bottom-1 h-[2px] xl:inset-x-3',
                        isHeroMerged ? 'bg-[#D9774A]' : 'bg-accent',
                      )}
                    />
                  )}
                </AppLink>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <div className="hidden w-48 xl:block">
              <KalaSelect
                ariaLabel={t.nav.themeLabel}
                options={themeOptions}
                value={effectiveTheme}
                onChange={(val) => setVisitorTheme(val as ThemePreset)}
                leftIcon={<Palette size={15} aria-hidden="true" />}
                triggerClassName={
                  isHeroMerged
                    ? 'border-[#F3ECE1]/30 bg-[#14110F]/35 text-[#FFFDF9] backdrop-blur-sm hover:border-[#F3ECE1]/65 [&_*]:text-[#FFFDF9]'
                    : undefined
                }
              />
            </div>

            <button
              type="button"
              onClick={() =>
                setVisitorTheme(effectiveTheme === 'artisan' ? 'lab' : 'artisan')
              }
              aria-label={`${t.nav.themeLabel}: ${effectiveTheme === 'artisan' ? t.nav.themeArtisan : t.nav.themeLab}`}
              title={
                effectiveTheme === 'artisan'
                  ? t.nav.themeArtisan
                  : t.nav.themeLab
              }
              className={cn(
                'kala-pressable hidden h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border px-3 text-xs font-medium md:inline-flex xl:hidden',
                isHeroMerged ? heroControlClass : solidControlClass,
              )}
            >
              <Palette
                size={16}
                aria-hidden="true"
                className={isHeroMerged ? 'text-[#E5D9C8]' : 'text-ink-muted'}
              />
              <span>{effectiveTheme === 'artisan' ? 'Artisan' : 'Lab'}</span>
            </button>

            <button
              type="button"
              onClick={toggleColorMode}
              aria-label={
                effectiveMode === 'dark' ? t.nav.lightMode : t.nav.darkMode
              }
              title={
                effectiveMode === 'dark' ? t.nav.lightMode : t.nav.darkMode
              }
              className={cn(
                'kala-pressable inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control border sm:h-11 sm:w-11',
                isHeroMerged ? heroControlClass : solidControlClass,
              )}
            >
              <motion.span
                key={effectiveMode}
                initial={{ rotate: -28, opacity: 0.4 }}
                animate={{ rotate: 0, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 260, damping: 22 }}
                className="inline-flex"
              >
                {effectiveMode === 'dark' ? (
                  <Sun size={18} weight="bold" aria-hidden="true" />
                ) : (
                  <Moon size={18} weight="bold" aria-hidden="true" />
                )}
              </motion.span>
            </button>

            {cms.enableBilingualToggle && (
              <div
                role="group"
                aria-label="Bahasa / Language"
                className={cn(
                  'hidden h-10 shrink-0 items-center rounded-control border p-1 sm:inline-flex sm:h-11',
                  isHeroMerged
                    ? 'border-[#F3ECE1]/30 bg-[#14110F]/35 backdrop-blur-sm'
                    : 'border-line-strong bg-elevated',
                )}
              >
                {(['id', 'en'] as const).map((code) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={lang === code}
                    onClick={() => setLang(code)}
                    className={cn(
                      'tabular-mono h-full rounded-badge px-2.5 text-xs font-semibold uppercase transition-colors',
                      lang === code
                        ? 'bg-accent text-accent-ink'
                        : isHeroMerged
                          ? 'text-[#E5D9C8]/80 hover:text-[#FFFDF9]'
                          : 'text-ink-muted hover:text-ink',
                    )}
                  >
                    {code}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`${t.nav.cart} (${cartCount})`}
              className={cn(
                'kala-pressable relative hidden h-10 shrink-0 items-center gap-2 whitespace-nowrap rounded-control border px-3 text-sm font-medium sm:inline-flex sm:h-11 sm:px-3.5',
                isHeroMerged
                  ? heroControlClass
                  : 'border-line-strong bg-elevated text-ink hover:border-accent',
              )}
            >
              <ShoppingBag size={18} weight="bold" aria-hidden="true" />
              <span className="hidden xl:inline">{t.nav.cart}</span>
              {cartCount > 0 && (
                <span className="tabular-mono inline-flex h-5 min-w-5 items-center justify-center rounded-badge bg-accent px-1.5 text-xs font-bold text-accent-ink">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-expanded={mobileMenuOpen}
              aria-label="Buka menu navigasi"
              title="Buka menu navigasi"
              className={cn(
                'kala-pressable inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control border lg:hidden sm:h-11 sm:w-11',
                isHeroMerged ? heroControlClass : solidControlClass,
              )}
            >
              <List size={20} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <KalaDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title={cms.brandName}
        closeLabel={t.menu.closeModal}
      >
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-1 rounded-card border border-line bg-surface px-3.5 py-3">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'h-2.5 w-2.5 shrink-0 rounded-full',
                  isOpenNow ? 'bg-success' : 'bg-danger',
                )}
              />
              <span className="tabular-mono text-xs font-medium text-ink">
                {statusText}
              </span>
            </div>
            <span className="tabular-mono text-xs text-ink-muted">
              {cms.openingHoursLabel} • {cms.cityRegion}
            </span>
          </div>

          <nav aria-label="Menu seluler" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive =
                item.to === '/'
                  ? pathname === '/'
                  : item.to === '/orders'
                    ? pathname.startsWith('/order')
                    : pathname.startsWith(item.to);
              return (
                <AppLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex min-h-[46px] items-center justify-between rounded-control border px-4 py-2.5 text-base font-medium transition-colors',
                    isActive
                      ? 'border-accent bg-accent-soft font-semibold text-ink'
                      : 'border-transparent text-ink hover:bg-surface',
                  )}
                >
                  <span>{item.label}</span>
                  <span className="flex items-center gap-2">
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="tabular-mono inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-accent-ink">
                        {item.badge}
                      </span>
                    )}
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-accent"
                      />
                    )}
                  </span>
                </AppLink>
              );
            })}
          </nav>

          <div className="space-y-4 border-t border-line pt-5">
            <KalaSelect
              label={t.nav.themeLabel}
              options={themeOptions}
              value={effectiveTheme}
              onChange={(val) => setVisitorTheme(val as ThemePreset)}
              leftIcon={<Palette size={16} aria-hidden="true" />}
            />

            {cms.enableBilingualToggle && (
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-ink">
                  Bahasa / Language
                </span>
                <div className="inline-flex h-11 shrink-0 items-center rounded-control border border-line-strong bg-surface p-1">
                  {(['id', 'en'] as const).map((code) => (
                    <button
                      key={code}
                      type="button"
                      aria-pressed={lang === code}
                      onClick={() => setLang(code)}
                      className={cn(
                        'tabular-mono h-full rounded-badge px-3 text-xs font-semibold uppercase',
                        lang === code
                          ? 'bg-accent text-accent-ink'
                          : 'text-ink-muted',
                      )}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </KalaDrawer>
    </>
  );
}
