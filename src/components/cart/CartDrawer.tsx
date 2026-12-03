import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, QrCode, Receipt, ShoppingBag } from '@phosphor-icons/react';
import { formatIDR } from '@/lib/format';
import { calculateOrderTotals, evaluateVoucher } from '@/lib/stock';
import { checkoutSchema } from '@/lib/validation';
import { useTranslation } from '@/i18n/useTranslation';
import { useCmsStore } from '@/store/useCmsStore';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';
import { AppLink } from '@/components/ui/AppLink';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { KalaDrawer } from '@/components/ui/KalaDrawer';
import { CartItemRow } from '@/components/cart/CartItemRow';
import { OrderModeToggle } from '@/components/cart/OrderModeToggle';
import { VoucherInput } from '@/components/cart/VoucherInput';
import { QrisPaymentModal } from '@/components/payment/QrisPaymentModal';
import type { PaymentProof, PaymentStatus } from '@/types/domain';

export function CartDrawer() {
  const { lang, t } = useTranslation();
  const navigate = useNavigate();

  const isCartOpen = useUiStore((s) => s.isCartOpen);
  const setCartOpen = useUiStore((s) => s.setCartOpen);
  const pushToast = useUiStore((s) => s.pushToast);

  const cart = useOrderStore((s) => s.cart);
  const orders = useOrderStore((s) => s.orders);
  const activeOrdersCount = orders.filter(
    (o) =>
      o.status === 'pending' ||
      o.status === 'preparing' ||
      o.status === 'ready',
  ).length;
  const orderType = useOrderStore((s) => s.orderType);
  const tableCode = useOrderStore((s) => s.tableCode);
  const pickupTime = useOrderStore((s) => s.pickupTime);
  const voucherCode = useOrderStore((s) => s.voucherCode);
  const updateCartQuantity = useOrderStore((s) => s.updateCartQuantity);
  const removeCartItem = useOrderStore((s) => s.removeCartItem);
  const placeOrder = useOrderStore((s) => s.placeOrder);

  const vouchers = useOperationsStore((s) => s.vouchers);
  const cms = useCmsStore((s) => s.cms);

  const [customerName, setCustomerName] = useState('');
  const [nameError, setNameError] = useState<string | undefined>();
  const [tableError, setTableError] = useState<string | undefined>();
  const [qrisModalOpen, setQrisModalOpen] = useState(false);
  const [pendingPayerName, setPendingPayerName] = useState('');

  const rawSubtotal = cart.reduce(
    (sum, item) => sum + item.unitFinalPrice * item.quantity,
    0,
  );
  const voucherEval = evaluateVoucher(voucherCode, rawSubtotal, vouchers);
  const totals = calculateOrderTotals(cart, voucherEval, cms.taxRatePercent);

  const handleProceedToQris = () => {
    setNameError(undefined);
    setTableError(undefined);

    const parsed = checkoutSchema.safeParse({
      customerName,
      orderType,
      tableCode: orderType === 'dine-in' ? tableCode : undefined,
      pickupTime: orderType === 'takeaway' ? pickupTime : undefined,
    });

    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'customerName') setNameError(issue.message);
        if (issue.path[0] === 'tableCode') setTableError(issue.message);
      }
      return;
    }

    setPendingPayerName(parsed.data.customerName);
    setCartOpen(false);
    setQrisModalOpen(true);
  };

  const handlePaymentComplete = (
    proof: PaymentProof,
    paymentStatus: PaymentStatus,
  ) => {
    const result = placeOrder(pendingPayerName, { proof, paymentStatus });
    setQrisModalOpen(false);

    if (!result.ok || !result.order) {
      pushToast({
        tone: 'danger',
        title: 'Pesanan gagal dibuat',
        description: result.error,
      });
      return;
    }

    setCustomerName('');
    setPendingPayerName('');
    pushToast({
      tone: paymentStatus === 'paid' ? 'success' : 'warning',
      title:
        paymentStatus === 'paid'
          ? `Pembayaran & Pesanan ${result.order.orderCode} berhasil`
          : `Pesanan ${result.order.orderCode} menunggu cek kasir`,
      description: `${proof.referenceId} • ${formatIDR(result.order.totalAmount)}`,
    });
    navigate(`/order/${result.order.orderCode}`);
  };

  return (
    <>
      <KalaDrawer
        open={isCartOpen}
        onClose={() => setCartOpen(false)}
        title={t.cart.title}
        closeLabel={t.menu.closeModal}
        footer={
          cart.length > 0 ? (
            <div className="space-y-3">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between text-ink-muted">
                  <dt>{t.cart.subtotal}</dt>
                  <dd className="tabular-mono">{formatIDR(totals.subtotal)}</dd>
                </div>
                {totals.discountAmount > 0 && (
                  <div className="flex justify-between text-success">
                    <dt>{t.cart.discount}</dt>
                    <dd className="tabular-mono">
                      -{formatIDR(totals.discountAmount)}
                    </dd>
                  </div>
                )}
                {totals.taxAmount > 0 && (
                  <div className="flex justify-between text-ink-muted">
                    <dt>
                      {t.cart.tax} ({cms.taxRatePercent}%)
                    </dt>
                    <dd className="tabular-mono">{formatIDR(totals.taxAmount)}</dd>
                  </div>
                )}
                <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-ink">
                  <dt>{t.cart.total}</dt>
                  <dd className="tabular-mono">{formatIDR(totals.totalAmount)}</dd>
                </div>
              </dl>

              <Button
                variant="primary"
                size="lg"
                className="w-full whitespace-nowrap"
                leftIcon={<QrCode size={18} weight="bold" aria-hidden="true" />}
                rightIcon={<ArrowRight size={17} weight="bold" aria-hidden="true" />}
                onClick={handleProceedToQris}
              >
                {lang === 'en' ? 'Pay via QRIS (Demo)' : 'Bayar via QRIS'}
              </Button>
            </div>
          ) : undefined
        }
      >
        {orders.length > 0 && (
          <div className="mb-4">
            <AppLink
              to="/orders"
              onClick={() => setCartOpen(false)}
              className="flex items-center justify-between gap-3 rounded-control border border-line bg-surface/80 px-3.5 py-2.5 text-xs font-medium text-ink transition-colors hover:border-accent"
            >
              <span className="flex items-center gap-2">
                <Receipt
                  size={16}
                  weight="bold"
                  aria-hidden="true"
                  className="text-accent"
                />
                <span>
                  {activeOrdersCount > 0
                    ? `${t.order.activeBannerLabel} (${activeOrdersCount})`
                    : t.order.hubTitle}
                </span>
              </span>
              <ArrowRight
                size={14}
                weight="bold"
                aria-hidden="true"
                className="text-ink-muted"
              />
            </AppLink>
          </div>
        )}

        {cart.length === 0 ? (
          <div className="flex flex-col items-start gap-4 py-8">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-card border border-line bg-surface text-ink-muted">
              <ShoppingBag size={24} aria-hidden="true" />
            </div>
            <div className="space-y-1.5">
              <h3 className="text-lg font-medium text-ink">{t.cart.emptyTitle}</h3>
              <p className="text-sm text-ink-muted">{t.cart.emptyBody}</p>
            </div>
            <Button
              variant="primary"
              onClick={() => {
                setCartOpen(false);
                navigate('/menu');
              }}
            >
              {t.cart.browseMenu}
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-4">
              {cart.map((item) => (
                <CartItemRow
                  key={item.cartItemId}
                  item={item}
                  onUpdateQty={updateCartQuantity}
                  onRemove={removeCartItem}
                />
              ))}
            </div>

            <OrderModeToggle tableError={tableError} />

            <Input
              id="cart-customer-name"
              name="customerName"
              autoComplete="name"
              label={t.cart.customerNameLabel}
              placeholder={t.cart.customerNamePlaceholder}
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (nameError) setNameError(undefined);
              }}
              error={nameError}
              maxLength={60}
            />

            <VoucherInput subtotal={rawSubtotal} />
          </div>
        )}
      </KalaDrawer>

      <QrisPaymentModal
        open={qrisModalOpen}
        onClose={() => {
          setQrisModalOpen(false);
          setCartOpen(true);
        }}
        amount={totals.totalAmount}
        payerName={pendingPayerName || customerName}
        onPaymentComplete={handlePaymentComplete}
      />
    </>
  );
}
