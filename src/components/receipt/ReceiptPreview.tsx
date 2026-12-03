import { forwardRef } from 'react';
import { formatDateTimeID, formatIDR } from '@/lib/format';
import { useTranslation } from '@/i18n/useTranslation';
import { useCmsStore } from '@/store/useCmsStore';
import type { Order } from '@/types/domain';

export interface ReceiptPreviewProps {
  order: Order;
}

export const ReceiptPreview = forwardRef<HTMLDivElement, ReceiptPreviewProps>(
  ({ order }, ref) => {
    const { t } = useTranslation();
    const cms = useCmsStore((s) => s.cms);

    return (
      <div
        ref={ref}
        id="kala-printable-receipt"
        className="tabular-mono mx-auto w-full max-w-[380px] rounded-card border border-[#D9CFC0] bg-[#FFFDF9] p-6 text-[#1F1A17] shadow-sm"
      >
        <div className="border-b border-dashed border-[#8C7C6B] pb-4 text-center">
          <p className="text-base font-bold tracking-[0.14em] uppercase text-[#1F1A17]">
            {cms.brandName}
          </p>
          <p className="mt-1 text-[11px] text-[#594E46]">{cms.addressLine}</p>
          <p className="text-[11px] text-[#594E46]">{cms.contactPhone}</p>
        </div>

        <dl className="space-y-1.5 border-b border-dashed border-[#8C7C6B] py-3.5 text-xs">
          <div className="flex justify-between gap-2">
            <dt className="text-[#594E46]">{t.order.orderCode}</dt>
            <dd className="font-semibold text-[#1F1A17]">{order.orderCode}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#594E46]">{t.order.createdAt}</dt>
            <dd className="text-right text-[#1F1A17]">
              {formatDateTimeID(order.createdAt)}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#594E46]">{t.order.customer}</dt>
            <dd className="text-right font-medium text-[#1F1A17]">
              {order.customerName}
            </dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-[#594E46]">{t.order.serviceMode}</dt>
            <dd className="text-right font-medium text-[#1F1A17]">
              {order.orderType === 'dine-in'
                ? `Dine-In (${t.order.tableNumber} ${order.tableCode ?? '-'})`
                : `Takeaway (${order.pickupTime ?? 'ASAP'})`}
            </dd>
          </div>
        </dl>

        <ul className="space-y-3 border-b border-dashed border-[#8C7C6B] py-4 text-xs">
          {order.items.map((item) => (
            <li key={item.id} className="space-y-0.5">
              <div className="flex justify-between gap-2 font-medium text-[#1F1A17]">
                <span>
                  {item.quantity}x {item.menuName}
                </span>
                <span className="shrink-0">{formatIDR(item.lineTotal)}</span>
              </div>
              {item.modifiers.length > 0 && (
                <p className="pl-3 text-[11px] text-[#594E46]">
                  {item.modifiers.map((m) => m.label).join(', ')}
                </p>
              )}
              {item.note && (
                <p className="pl-3 text-[11px] italic text-[#594E46]">
                  Catatan: {item.note}
                </p>
              )}
            </li>
          ))}
        </ul>

        <dl className="space-y-1.5 border-b border-dashed border-[#8C7C6B] py-3.5 text-xs">
          <div className="flex justify-between">
            <dt className="text-[#594E46]">{t.cart.subtotal}</dt>
            <dd>{formatIDR(order.subtotal)}</dd>
          </div>
          {order.discountAmount > 0 && (
            <div className="flex justify-between text-[#1F6644]">
              <dt>
                {t.cart.discount} ({order.voucherCode})
              </dt>
              <dd>-{formatIDR(order.discountAmount)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-[#594E46]">{t.cart.tax}</dt>
            <dd>{formatIDR(order.taxAmount)}</dd>
          </div>
          <div className="flex justify-between border-t border-[#D9CFC0] pt-2 text-sm font-bold text-[#1F1A17]">
            <dt>{t.cart.total}</dt>
            <dd>{formatIDR(order.totalAmount)}</dd>
          </div>
        </dl>

        {order.paymentProof && (
          <dl className="space-y-1 border-b border-dashed border-[#8C7C6B] py-3 text-[11px]">
            <div className="flex justify-between gap-2">
              <dt className="text-[#594E46]">Pembayaran</dt>
              <dd className="font-semibold text-[#1F6644]">
                {order.paymentStatus === 'rejected'
                  ? 'DITOLAK KASIR'
                  : order.paymentStatus === 'verifying'
                    ? 'CEK KASIR (QRIS)'
                    : `LUNAS • ${order.paymentProof.channel}`}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#594E46]">Ref QRIS</dt>
              <dd className="font-medium text-[#1F1A17]">
                {order.paymentProof.referenceId}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#594E46]">Hash Keamanan</dt>
              <dd className="font-semibold text-[#1F1A17]">
                {order.paymentProof.verificationHash}
              </dd>
            </div>
          </dl>
        )}

        <div className="pt-4 text-center text-[11px] leading-relaxed text-[#594E46]">
          <p>{t.order.receiptFooterNote}</p>
          <p className="mt-1 tracking-[0.06em] uppercase">
            {cms.openingHoursLabel}
          </p>
        </div>
      </div>
    );
  },
);

ReceiptPreview.displayName = 'ReceiptPreview';
