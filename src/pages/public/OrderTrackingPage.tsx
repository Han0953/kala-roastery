import { useRef } from 'react';
import { useParams } from 'react-router';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle,
  Clock,
  Coffee,
  Package,
  XCircle,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { formatDateTimeID, formatIDR } from '@/lib/format';
import { useTranslation } from '@/i18n/useTranslation';
import { useOrderStore } from '@/store/useOrderStore';
import { AppLink } from '@/components/ui/AppLink';
import { Badge } from '@/components/ui/Badge';
import { ReceiptActions } from '@/components/receipt/ReceiptActions';
import { ReceiptPreview } from '@/components/receipt/ReceiptPreview';
import { PaymentProofCard } from '@/components/payment/PaymentProofCard';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import type { OrderStatus } from '@/types/domain';

const FLOW_STEPS: Array<{ key: Exclude<OrderStatus, 'cancelled'>; icon: typeof Clock }> = [
  { key: 'pending', icon: Clock },
  { key: 'preparing', icon: Coffee },
  { key: 'ready', icon: Package },
  { key: 'completed', icon: CheckCircle },
];

export function OrderTrackingPage() {
  const { orderCode = '' } = useParams<{ orderCode: string }>();
  const { lang, t } = useTranslation();
  const orders = useOrderStore((s) => s.orders);
  const receiptRef = useRef<HTMLDivElement>(null);

  const order = orders.find(
    (o) => o.orderCode.toUpperCase() === orderCode.toUpperCase(),
  );

  const statusLabels: Record<OrderStatus, string> = {
    pending: t.order.statusPending,
    preparing: t.order.statusPreparing,
    ready: t.order.statusReady,
    completed: t.order.statusCompleted,
    cancelled: t.order.statusCancelled,
  };

  if (!order) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
        <div className="space-y-4 rounded-card border border-line bg-elevated p-6 sm:p-8">
          <h1 className="font-display text-2xl font-medium text-ink">
            {t.order.notFoundTitle}
          </h1>
          <p className="text-sm text-ink-muted">{t.order.notFoundBody}</p>
          <AppLink
            to="/menu"
            className="kala-btn-primary inline-flex min-h-[44px] items-center rounded-control px-5 py-2.5 text-sm font-medium"
          >
            {t.order.backToMenu}
          </AppLink>
        </div>

        {orders.length > 0 && (
          <div className="mt-8 space-y-3">
            <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-ink-muted">
              {t.order.recentOrdersTitle}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {orders.slice(0, 4).map((o) => (
                <AppLink
                  key={o.id}
                  to={`/order/${o.orderCode}`}
                  className="flex items-center justify-between rounded-card border border-line bg-elevated p-4 hover:border-accent"
                >
                  <div>
                    <p className="tabular-mono text-sm font-semibold text-ink">
                      {o.orderCode}
                    </p>
                    <p className="text-xs text-ink-muted">{o.customerName}</p>
                  </div>
                  <span className="tabular-mono text-sm font-medium text-ink">
                    {formatIDR(o.totalAmount)}
                  </span>
                </AppLink>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const activeStepIndex = FLOW_STEPS.findIndex((s) => s.key === order.status);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <ScrollReveal immediate className="no-print mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <AppLink
            to="/orders"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
          >
            <ArrowLeft size={14} weight="bold" aria-hidden="true" />
            <span>{t.order.allOrdersBack}</span>
          </AppLink>
          <p className="tabular-mono text-xs uppercase tracking-[0.08em] text-ink-muted">
            {order.orderCode} • Update {formatDateTimeID(order.updatedAt)}
          </p>
          <h1
            style={{ fontSize: 'var(--text-page-title)' }}
            className="font-display font-medium leading-[1.1] tracking-[-0.02em] text-ink"
          >
            {t.order.title}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Badge
            tone={
              order.status === 'cancelled'
                ? 'danger'
                : order.status === 'completed' || order.status === 'ready'
                  ? 'success'
                  : 'warning'
            }
          >
            {statusLabels[order.status]}
          </Badge>
          <AppLink
            to="/menu"
            className="kala-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-control px-3.5 py-2 text-xs font-semibold text-ink"
          >
            <span>{t.order.orderMoreCta}</span>
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </AppLink>
        </div>
      </ScrollReveal>

      {/* Progress Stepper */}
      <ScrollReveal immediate delay={0.08}>
        <section className="no-print mb-8 rounded-card border border-line bg-elevated p-5 sm:p-6">
        {order.status === 'cancelled' ? (
          <div className="flex items-start gap-3 text-danger">
            <XCircle size={24} weight="bold" aria-hidden="true" className="shrink-0" />
            <div className="space-y-1">
              <p className="font-semibold">{t.order.statusCancelled}</p>
              <p className="text-sm text-ink-muted">{t.order.cancelledNotice}</p>
            </div>
          </div>
        ) : (
          <ol className="grid grid-cols-1 gap-3 sm:grid-cols-4">
            {FLOW_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const isCompleted = idx <= activeStepIndex;
              const isCurrent = idx === activeStepIndex;
              return (
                <li
                  key={step.key}
                  className={cn(
                    'flex items-center gap-3 rounded-control border p-3.5 transition-colors',
                    isCurrent
                      ? 'border-accent bg-accent-soft text-ink'
                      : isCompleted
                        ? 'border-success/40 bg-success-bg/60 text-ink'
                        : 'border-line bg-surface/50 text-ink-muted',
                  )}
                >
                  <Icon
                    size={20}
                    weight={isCompleted ? 'fill' : 'regular'}
                    aria-hidden="true"
                    className={
                      isCurrent
                        ? 'shrink-0 text-accent'
                        : isCompleted
                          ? 'shrink-0 text-success'
                          : 'shrink-0 text-ink-muted'
                    }
                  />
                  <span className="text-xs font-semibold leading-snug sm:text-sm">
                    {statusLabels[step.key]}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
        </section>
      </ScrollReveal>

      <ScrollReveal immediate delay={0.14} className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <h2 className="no-print text-lg font-medium text-ink">
            {t.order.receiptTitle}
          </h2>
          <ReceiptPreview ref={receiptRef} order={order} />
          <ReceiptActions receiptRef={receiptRef} orderCode={order.orderCode} />
        </div>

        <aside className="no-print space-y-5 lg:col-span-5">
          <PaymentProofCard
            paymentStatus={order.paymentStatus}
            proof={order.paymentProof}
            lang={lang}
          />

          <div className="rounded-card border border-line bg-elevated p-5">
            <h2 className="text-sm font-semibold uppercase tracking-[0.06em] text-ink-muted">
              {t.order.recentOrdersTitle}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {orders.slice(0, 6).map((item) => (
                <li key={item.id}>
                  <AppLink
                    to={`/order/${item.orderCode}`}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-control border px-3.5 py-2.5 text-sm transition-colors',
                      item.orderCode === order.orderCode
                        ? 'border-accent bg-accent-soft font-semibold'
                        : 'border-line bg-surface/50 hover:border-line-strong',
                    )}
                  >
                    <div className="min-w-0">
                      <p className="tabular-mono truncate text-xs font-semibold text-ink">
                        {item.orderCode}
                      </p>
                      <p className="truncate text-xs text-ink-muted">
                        {item.customerName} • {formatDateTimeID(item.createdAt)}
                      </p>
                    </div>
                    <span className="tabular-mono shrink-0 text-xs font-semibold text-ink">
                      {formatIDR(item.totalAmount)}
                    </span>
                  </AppLink>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </ScrollReveal>
    </div>
  );
}
