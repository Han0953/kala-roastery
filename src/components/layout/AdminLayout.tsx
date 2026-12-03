import { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowSquareOut, SignOut } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/store/useAuthStore';
import { useCmsStore } from '@/store/useCmsStore';
import { AppLink } from '@/components/ui/AppLink';
import { KalaDrawer } from '@/components/ui/KalaDrawer';
import { AdminHeader } from '@/components/layout/AdminHeader';
import {
  AdminSidebar,
  useAdminNavItems,
} from '@/components/layout/AdminSidebar';

export function AdminLayout() {
  const { pathname } = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const logout = useAuthStore((s) => s.logout);
  const cms = useCmsStore((s) => s.cms);
  const navItems = useAdminNavItems();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: pathname }} />;
  }

  return (
    <div className="flex min-h-[100svh] bg-canvas text-ink">
      <AdminSidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
      />

      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col transition-[padding-left] duration-[240ms] ease-[cubic-bezier(0.4,0,0.2,1)]',
          collapsed ? 'lg:pl-[72px]' : 'lg:pl-[256px]',
        )}
      >
        <AdminHeader onOpenMobileMenu={() => setMobileNavOpen(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            key={pathname}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { opacity: 0, transform: 'translateY(8px)' }
            }
            animate={
              prefersReducedMotion
                ? { opacity: 1 }
                : { opacity: 1, transform: 'translateY(0px)' }
            }
            transition={{
              duration: prefersReducedMotion ? 0.14 : 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      <KalaDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        side="left"
        title={`${cms.brandName} Admin`}
        closeLabel="Tutup navigasi"
      >
        <div className="flex flex-col gap-5">
          <nav aria-label="Navigasi Admin Seluler" className="flex flex-col gap-1">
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
                  onClick={() => setMobileNavOpen(false)}
                  aria-current={isActive ? 'page' : undefined}
                  className={cn(
                    'flex min-h-[44px] items-center justify-between gap-2.5 rounded-control px-3.5 py-2 text-sm font-medium',
                    isActive
                      ? 'bg-accent font-semibold text-accent-ink'
                      : 'text-ink hover:bg-surface',
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon size={18} aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {typeof item.badgeCount === 'number' &&
                    item.badgeCount > 0 && (
                      <span className="tabular-mono rounded-badge bg-elevated px-2 py-0.5 text-xs font-bold text-ink">
                        {item.badgeCount}
                      </span>
                    )}
                </AppLink>
              );
            })}
          </nav>

          <div className="space-y-2 border-t border-line pt-4">
            <AppLink
              to="/"
              onClick={() => setMobileNavOpen(false)}
              className="flex min-h-[44px] items-center gap-2.5 rounded-control border border-line-strong bg-surface px-3.5 py-2 text-sm font-medium text-ink"
            >
              <ArrowSquareOut size={18} aria-hidden="true" />
              <span>Lihat Storefront</span>
            </AppLink>
            <button
              type="button"
              onClick={() => {
                setMobileNavOpen(false);
                logout();
              }}
              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-control px-3.5 py-2 text-sm font-medium text-danger hover:bg-danger-bg"
            >
              <SignOut size={18} aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </KalaDrawer>
    </div>
  );
}
