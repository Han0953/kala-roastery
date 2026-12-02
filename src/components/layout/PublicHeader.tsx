import { useState } from 'react';
import { useLocation } from 'react-router';
import { motion } from 'framer-motion';
import {
  List,
  Moon,
  Palette,
  ShoppingBag,
  Sun,
  UserGear,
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
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const setCartOpen = useUiStore((s) => s.setCartOpen);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isOpenNow = isCafeOpenNow(cms.openHour, cms.closeHour);
  const statusText = isOpenNow
    ? t.status.openNow
    : `${t.status.closedOpensAt} ${padHour(cms.openHour)}`;

  const navItems = [
    { to: '/', label: t.nav.home },
    { to: '/menu', label: t.nav.menu },
    { to: '/scan', label: t.nav.scanQr },
    { to: '/reservation', label: t.nav.reservation },
    { to: '/story', label: t.nav.story },
    { to: '/locations', label: t.nav.locations },
  ];

  const themeOptions = [
    { value: 'artisan', label: t.nav.themeArtisan },
    { value: 'lab', label: t.nav.themeLab },
  ];

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-control focus:bg-accent focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-accent-ink"
      >
        {t.nav.skipToContent}
      </a>

      <header
        style={{ backgroundColor: 'var(--bg-header-glass)' }}
        className="no-print sticky top-0 z-40 border-b border-line backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <AppLink
              to="/"
              className="flex items-center gap-2.5 rounded-control py-1 focus-visible:outline-accent"
            >
              <img
                src="/favicon.svg"
                alt=""
                width={32}
                height={32}
                className="h-8 w-8 shrink-0"
              />
              <span className="font-display text-lg font-semibold tracking-[-0.02em] text-ink sm:text-xl">
                {cms.brandName}
              </span>
            </AppLink>

            <div className="hidden items-center gap-2 border-l border-line pl-4 xl:flex">
              <span
                aria-hidden="true"
                className={cn(
                  'h-2 w-2 rounded-full',
                  isOpenNow ? 'bg-success' : 'bg-danger',
                )}
              />
              <span className="tabular-mono text-xs font-medium text-ink-muted">
                {statusText}
              </span>
            </div>
          </div>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-1 lg:flex">
            {navItems.map((item) => {
              const isActive =
                item.to === '/'
                  ? pathname === '/'
                  : pathname.startsWith(item.to);
              return (
                <AppLink
                  key={item.to}
                  to={item.to}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'relative inline-flex min-h-[40px] items-center rounded-control px-3 py-2 text-sm transition-colors duration-150',
                    isActive
                      ? 'font-semibold text-ink'
                      : 'font-medium text-ink-muted hover:bg-surface hover:text-ink',
                  )}
                >
                  <span>{item.label}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-1 h-[2px] bg-accent"
                    />
                  )}
                </AppLink>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <div className="hidden w-48 md:block">
              <KalaSelect
                ariaLabel={t.nav.themeLabel}
                options={themeOptions}
                value={effectiveTheme}
                onChange={(val) => setVisitorTheme(val as ThemePreset)}
                leftIcon={<Palette size={15} aria-hidden="true" />}
              />
            </div>

            <button
              type="button"
              onClick={toggleColorMode}
              aria-label={
                effectiveMode === 'dark' ? t.nav.lightMode : t.nav.darkMode
              }
              title={
                effectiveMode === 'dark' ? t.nav.lightMode : t.nav.darkMode
              }
              className="kala-pressable inline-flex h-11 w-11 items-center justify-center rounded-control border border-line-strong bg-elevated text-ink hover:border-ink"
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
                className="hidden h-11 items-center rounded-control border border-line-strong bg-elevated p-1 sm:inline-flex"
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
              className="kala-pressable relative hidden h-11 items-center gap-2 rounded-control border border-line-strong bg-elevated px-3.5 text-sm font-medium text-ink hover:border-accent sm:inline-flex"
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
              className="kala-pressable inline-flex h-11 items-center gap-2 rounded-control border border-line-strong bg-elevated px-3.5 text-sm font-medium text-ink lg:hidden"
            >
              <List size={18} weight="bold" aria-hidden="true" />
              <span>{t.nav.moreMenu}</span>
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
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between rounded-card border border-line bg-surface px-4 py-3">
            <div className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className={cn(
                  'h-2.5 w-2.5 rounded-full',
                  isOpenNow ? 'bg-success' : 'bg-danger',
                )}
              />
              <span className="tabular-mono text-xs font-medium text-ink">
                {statusText}
              </span>
            </div>
            <span className="tabular-mono text-xs text-ink-muted">
              {cms.openingHoursLabel}
            </span>
          </div>

          <nav aria-label="Menu seluler" className="flex flex-col gap-1.5">
            {navItems.map((item) => {
              const isActive =
                item.to === '/'
                  ? pathname === '/'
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
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-accent"
                    />
                  )}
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
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-ink">
                  Bahasa / Language
                </span>
                <div className="inline-flex h-11 items-center rounded-control border border-line-strong bg-surface p-1">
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

            <AppLink
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="flex min-h-[44px] items-center gap-2.5 rounded-control border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink"
            >
              <UserGear size={18} aria-hidden="true" />
              <span>{t.nav.adminPortal}</span>
            </AppLink>
          </div>
        </div>
      </KalaDrawer>
    </>
  );
}
