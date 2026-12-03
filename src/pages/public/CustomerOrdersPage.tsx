import { useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowRight,
  CheckCircle,
  Clock,
  Coffee,
  MagnifyingGlass,
  Package,
  Receipt,
  WarningCircle,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { formatDateTimeID, formatIDR } from '@/lib/format';
import { useTranslation } from '@/i18n/useTranslation';
import { useOrderStore } from '@/store/useOrderStore';
import { AppLink } from '@/components/ui/AppLink';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { getPaymentStatusMeta } from '@/components/payment/PaymentProofCard';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import type { Order, OrderStatus } from '@/types/domain';

const ACTIVE_STATUSES: ReadonlySet<OrderStatus> = new Set([
  'pending',
  'preparing',
  'ready',
]);

const STEP_KEYS: Array<Exclude<OrderStatus, 'cancelled'>> = [
  'pending',
  'preparing',
  'ready',
  'completed',
];

function getStatusTone(status: OrderStatus): 'warning' | 'success' | 'danger' {
  if (status === 'cancelled') return 'danger';
  if (status === 'completed' || status === 'ready') return 'success';
  return 'warning';
}

function getStatusIcon(status: OrderStatus) {
  if (status === 'preparing') return Coffee;
  if (status === 'ready') return Package;
  if (status === 'completed') return CheckCircle;
  return Clock;
}

export function CustomerOrdersPage() {
  const { lang, t } = useTranslation();
  const navigate = useNavigate();
  const orders = useOrderStore((s) => s.orders);

  const [lookupCode, setLookupCode] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);

  const activeOrders = useMemo(
    () => orders.filter((o) => ACTIVE_STATUSES.has(o.status)),
    [orders],
  );

  const pastOrders = useMemo(
    () => orders.filter((o) => !ACTIVE_STATUSES.has(o.status)),
    [orders],
  );

  const statusLabels: Record<OrderStatus, string> = {
    pending: t.order.statusPending,
    preparing: t.order.statusPreparing,
    ready: t.order.statusReady,
    completed: t.order.statusCompleted,
    cancelled: t.order.statusCancelled,
  };

  const handleLookup = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = lookupCode.trim().toUpperCase();
    if (!cleaned) {
      setLookupError(t.order.lookupNotFound);
      return;
    }

    const matched = orders.find((o) => o.orderCode.toUpperCase() === cleaned);
    if (!matched) {
      setLookupError(t.order.lookupNotFound);
      return;
    }

    setLookupError(null);
    navigate(`/order/${matched.orderCode}`);
  };

  const renderOrderCard = (order: Order, isActive: boolean) => {
    const stepIndex = STEP_KEYS.indexOf(
      order.status === 'cancelled' ? 'pending' : order.status,
    );
    const StatusIcon = getStatusIcon(order.status);
    const itemsSummary = order.items
      .slice(0, 2)
      .map((i) => `${i.quantity}x ${i.menuName}`)
      .join(', ');
    const extraCount = Math.max(0, order.items.length - 2);

    return (
      <article
        key={order.id}
        className={cn(
          'flex flex-col justify-between gap-4 rounded-card border bg-elevated p-5 transition-colors',
          isActive ? 'border-accent/45' : 'border-line',
        )}
      >
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <p className="tabular-mono text-sm font-bold text-ink">
                {order.orderCode}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {order.customerName} • {formatDateTimeID(order.createdAt)}
              </p>
            </div>
            <Badge tone={getStatusTone(order.status)}>
              <StatusIcon size={13} weight="bold" aria-hidden="true" />
              <span>{statusLabels[order.status]}</span>
            </Badge>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-surface/65 px-3 py-2 text-xs">
            <span className="font-medium text-ink">
              {order.orderType === 'dine-in'
                ? `Dine-In (${t.order.tableNumber} ${order.tableCode ?? '-'})`
                : `Takeaway (${order.pickupTime ?? 'ASAP'})`}
            </span>
            <div className="flex items-center gap-2">
              {order.paymentProof && (
                <Badge tone={getPaymentStatusMeta(order.paymentStatus, lang).tone}>
                  {getPaymentStatusMeta(order.paymentStatus, lang).label}
                </Badge>
              )}
              <span className="tabular-mono font-semibold text-ink">
                {formatIDR(order.totalAmount)}
              </span>
            </div>
          </div>

          <p className="text-sm text-ink-muted">
            {itemsSummary}
            {extraCount > 0
              ? lang === 'en'
                ? ` +${extraCount} more`
                : ` +${extraCount} item lainnya`
              : ''}
          </p>

          {order.status !== 'cancelled' && (
            <div
              aria-label={statusLabels[order.status]}
              className="grid grid-cols-4 gap-1.5 pt-1"
            >
              {STEP_KEYS.map((key, idx) => {
                const filled = idx <= stepIndex;
                return (
                  <div key={key} className="space-y-1">
                    <div
                      className={cn(
                        'h-1.5 w-full rounded-full transition-colors',
                        filled ? 'bg-accent' : 'bg-line-strong/60',
                      )}
                    />
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-line pt-3">
          <span className="tabular-mono text-[11px] text-ink-muted">
            Update {formatDateTimeID(order.updatedAt)}
          </span>
          <AppLink
            to={`/order/${order.orderCode}`}
            className="kala-btn-secondary inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control px-3.5 py-2 text-xs font-semibold text-ink"
          >
            <Receipt size={15} weight="bold" aria-hidden="true" />
            <span className="sm:hidden">
              {lang === 'en' ? 'Details & Receipt' : 'Detail & Struk'}
            </span>
            <span className="hidden sm:inline">{t.order.viewDetail}</span>
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </AppLink>
        </div>
      </article>
    );
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <ScrollReveal immediate className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl space-y-2.5">
          <h1
            style={{ fontSize: 'var(--text-page-title)' }}
            className="font-display font-medium leading-[1.1] tracking-[-0.02em] text-ink"
          >
            {t.order.hubTitle}
          </h1>
          <p className="text-base text-ink-muted">{t.order.hubSubtitle}</p>
        </div>
        <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          <AppLink
            to="/reservation#cek-reservasi"
            className="kala-btn-secondary inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-control px-4 py-2.5 text-sm font-medium text-ink sm:w-auto"
          >
            <span>{lang === 'en' ? 'Check Reservation' : 'Cek Reservasi'}</span>
          </AppLink>
          <AppLink
            to="/menu"
            className="kala-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-control px-5 py-2.5 text-sm font-medium sm:w-auto"
          >
            <span>{t.order.orderMoreCta}</span>
            <span className="kala-btn-icon-right inline-flex shrink-0 transition-transform duration-200 ease-[var(--ease-out)]">
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </span>
          </AppLink>
        </div>
      </ScrollReveal>

      {/* Order Code Lookup */}
      <ScrollReveal immediate delay={0.06} className="mb-10">
        <form
          onSubmit={handleLookup}
          noValidate
          className="space-y-2.5 rounded-card border border-line bg-elevated p-5"
        >
          <label
            htmlFor="customer-order-lookup"
            className="block text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted"
          >
            {t.order.lookupLabel}
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <MagnifyingGlass
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
              />
              <input
                id="customer-order-lookup"
                type="text"
                value={lookupCode}
                onChange={(e) => {
                  setLookupCode(e.target.value.toUpperCase());
                  if (lookupError) setLookupError(null);
                }}
                placeholder={t.order.lookupPlaceholder}
                className="tabular-mono min-h-[44px] w-full rounded-control border border-line-strong bg-surface py-2 pr-3.5 pl-10 text-sm uppercase text-ink placeholder:normal-case placeholder:text-ink-muted/75 focus:border-accent"
              />
            </div>
            <Button type="submit" variant="primary" className="sm:w-auto">
              {t.order.lookupSubmit}
            </Button>
          </div>
          {lookupError && (
            <p
              role="alert"
              className="flex items-center gap-2 text-xs font-medium text-danger"
            >
              <WarningCircle size={15} weight="bold" aria-hidden="true" />
              <span>{lookupError}</span>
            </p>
          )}
        </form>
      </ScrollReveal>

      {orders.length === 0 ? (
        <div className="space-y-4 rounded-card border border-line bg-elevated p-6 sm:p-8">
          <h2 className="font-display text-xl font-medium text-ink">
            {t.order.emptyHubTitle}
          </h2>
          <p className="text-sm text-ink-muted">{t.order.emptyHubBody}</p>
          <AppLink
            to="/menu"
            className="kala-btn-primary inline-flex min-h-[44px] items-center gap-2 rounded-control px-5 py-2.5 text-sm font-medium"
          >
            <span>{t.order.backToMenu}</span>
            <ArrowRight size={16} weight="bold" aria-hidden="true" />
          </AppLink>
        </div>
      ) : (
        <div className="space-y-10">
          {activeOrders.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-xl font-medium text-ink">
                  {t.order.activeSectionTitle}
                </h2>
                <span className="tabular-mono rounded-badge bg-accent px-2.5 py-0.5 text-xs font-bold text-accent-ink">
                  {activeOrders.length}
                </span>
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                {activeOrders.map((o) => renderOrderCard(o, true))}
              </div>
            </section>
          )}

          {pastOrders.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-xl font-medium text-ink">
                {t.order.historySectionTitle}
              </h2>
              <div className="grid gap-4 md:grid-cols-2">
                {pastOrders.map((o) => renderOrderCard(o, false))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
