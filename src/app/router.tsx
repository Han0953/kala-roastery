import { createBrowserRouter, useRouteError } from 'react-router';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { HomePage } from '@/pages/public/HomePage';
import { MenuPage } from '@/pages/public/MenuPage';
import { CustomerOrdersPage } from '@/pages/public/CustomerOrdersPage';
import { OrderTrackingPage } from '@/pages/public/OrderTrackingPage';
import { ReservationPage } from '@/pages/public/ReservationPage';
import { StoryPage } from '@/pages/public/StoryPage';
import { LocationsPage } from '@/pages/public/LocationsPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';

function RouteErrorFallback() {
  const error = useRouteError();
  const message =
    error instanceof Error ? error.message : 'Terjadi kendala saat memuat halaman.';

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-canvas px-4 py-12 text-ink">
      <div className="w-full max-w-md space-y-4 rounded-card border border-line bg-elevated p-6 sm:p-8">
        <p className="tabular-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          KALA ROASTERY
        </p>
        <h1 className="font-display text-2xl font-medium text-ink">
          Terjadi Kendala Sementara
        </h1>
        <p className="text-sm leading-relaxed text-ink-muted">{message}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="kala-btn-primary inline-flex min-h-[44px] items-center justify-center rounded-control px-5 py-2.5 text-sm font-medium"
          >
            Muat Ulang Halaman
          </button>
          <a
            href="/"
            className="kala-btn-secondary inline-flex min-h-[44px] items-center justify-center rounded-control px-4 py-2.5 text-sm font-medium text-ink"
          >
            Kembali ke Beranda
          </a>
        </div>
      </div>
    </div>
  );
}

function RouteHydrateFallback() {
  return (
    <div
      aria-busy="true"
      className="mx-auto max-w-5xl space-y-4 px-4 py-16 sm:px-6"
    >
      <div className="h-8 w-48 animate-pulse rounded bg-surface" />
      <div className="h-4 w-80 max-w-full animate-pulse rounded bg-surface" />
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="h-44 animate-pulse rounded-card bg-surface" />
        <div className="h-44 animate-pulse rounded-card bg-surface" />
      </div>
    </div>
  );
}

export const router = createBrowserRouter([
  {
    path: '/',
    Component: PublicLayout,
    ErrorBoundary: RouteErrorFallback,
    HydrateFallback: RouteHydrateFallback,
    children: [
      { index: true, Component: HomePage },
      { path: 'menu', Component: MenuPage },
      {
        path: 'scan',
        lazy: () => import('@/pages/public/ScanQrPage'),
      },
      { path: 'orders', Component: CustomerOrdersPage },
      { path: 'order/:orderCode', Component: OrderTrackingPage },
      { path: 'reservation', Component: ReservationPage },
      { path: 'story', Component: StoryPage },
      { path: 'locations', Component: LocationsPage },
      { path: '*', Component: NotFoundPage },
    ],
  },
  {
    path: '/admin/login',
    HydrateFallback: RouteHydrateFallback,
    lazy: () => import('@/pages/admin/AdminLoginPage'),
  },
  {
    path: '/admin',
    Component: AdminLayout,
    ErrorBoundary: RouteErrorFallback,
    HydrateFallback: RouteHydrateFallback,
    children: [
      {
        index: true,
        lazy: () => import('@/pages/admin/DashboardPage'),
      },
      {
        path: 'orders',
        lazy: () => import('@/pages/admin/OrdersPage'),
      },
      {
        path: 'menu',
        lazy: () => import('@/pages/admin/MenuInventoryPage'),
      },
      {
        path: 'tables',
        lazy: () => import('@/pages/admin/TablesQrPage'),
      },
      {
        path: 'reservations',
        lazy: () => import('@/pages/admin/ReservationsPage'),
      },
      {
        path: 'vouchers',
        lazy: () => import('@/pages/admin/VouchersPage'),
      },
      {
        path: 'cms',
        lazy: () => import('@/pages/admin/CmsThemePage'),
      },
    ],
  },
]);
