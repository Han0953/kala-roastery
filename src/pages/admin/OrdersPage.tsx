import { useMemo, useRef, useState } from 'react';
import { MagnifyingGlass, Receipt, XCircle } from '@phosphor-icons/react';
import { formatDateTimeID, formatIDR } from '@/lib/format';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { KalaDataTable, type KalaColumn } from '@/components/ui/KalaDataTable';
import { KalaConfirmModal, KalaModal } from '@/components/ui/KalaModal';
import { KalaSelect } from '@/components/ui/KalaSelect';
import { KalaTabs } from '@/components/ui/KalaTabs';
import { ReceiptActions } from '@/components/receipt/ReceiptActions';
import { ReceiptPreview } from '@/components/receipt/ReceiptPreview';
import {
  PaymentProofCard,
  getPaymentStatusMeta,
} from '@/components/payment/PaymentProofCard';
import type { Order, OrderStatus } from '@/types/domain';

type StatusFilter = 'all' | OrderStatus;

const STATUS_LABEL: Record<OrderStatus, string> = {
  pending: 'Menunggu',
  preparing: 'Diproses Barista',
  ready: 'Siap Diambil',
  completed: 'Selesai',
  cancelled: 'Dibatalkan',
};

const NEXT_STATUS_OPTIONS: Array<{ value: Exclude<OrderStatus, 'cancelled'>; label: string }> = [
  { value: 'pending', label: 'Menunggu' },
  { value: 'preparing', label: 'Diproses' },
  { value: 'ready', label: 'Siap Diambil' },
  { value: 'completed', label: 'Selesai' },
];

export function OrdersPage() {
  const orders = useOrderStore((s) => s.orders);
  const updateOrderStatus = useOrderStore((s) => s.updateOrderStatus);
  const updateOrderPaymentStatus = useOrderStore(
    (s) => s.updateOrderPaymentStatus,
  );
  const pushToast = useUiStore((s) => s.pushToast);

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [query, setQuery] = useState('');
  const [receiptOrderId, setReceiptOrderId] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  const receiptOrder = receiptOrderId
    ? orders.find((o) => o.id === receiptOrderId) ?? null
    : null;

  const tabItems = useMemo(
    () => [
      { id: 'all', label: 'Semua', count: orders.length },
      {
        id: 'pending',
        label: 'Menunggu',
        count: orders.filter((o) => o.status === 'pending').length,
      },
      {
        id: 'preparing',
        label: 'Diproses',
        count: orders.filter((o) => o.status === 'preparing').length,
      },
      {
        id: 'ready',
        label: 'Siap',
        count: orders.filter((o) => o.status === 'ready').length,
      },
      {
        id: 'completed',
        label: 'Selesai',
        count: orders.filter((o) => o.status === 'completed').length,
      },
      {
        id: 'cancelled',
        label: 'Dibatalkan',
        count: orders.filter((o) => o.status === 'cancelled').length,
      },
    ],
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.tableCode ?? '').toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, query]);

  const handleStatusChange = (order: Order, nextStatus: OrderStatus) => {
    const res = updateOrderStatus(order.id, nextStatus);
    if (!res.updated) return;
    pushToast({
      tone: nextStatus === 'cancelled' ? 'warning' : 'success',
      title: `Status ${order.orderCode}: ${STATUS_LABEL[nextStatus]}`,
      description: res.restoredStock
        ? 'Stok produk pada pesanan ini telah dikembalikan otomatis.'
        : undefined,
    });
  };

  const columns: KalaColumn<Order>[] = [
    {
      key: 'code',
      header: 'Kode & Waktu',
      isRowHeader: true,
      render: (row) => (
        <div>
          <p className="tabular-mono font-semibold text-ink">{row.orderCode}</p>
          <p className="text-xs text-ink-muted">{formatDateTimeID(row.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'service',
      header: 'Tipe / Meja',
      render: (row) => (
        <div>
          <p className="font-medium text-ink">{row.customerName}</p>
          <p className="tabular-mono text-xs text-ink-muted">
            {row.orderType === 'dine-in'
              ? `Dine-In • ${row.tableCode ?? '-'}`
              : `Takeaway • ${row.pickupTime ?? 'ASAP'}`}
          </p>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Ringkasan Item',
      render: (row) => (
        <ul className="space-y-0.5 text-xs text-ink-muted">
          {row.items.map((item) => (
            <li key={item.id}>
              <span className="font-medium text-ink">{item.quantity}x</span>{' '}
              {item.menuName}
            </li>
          ))}
        </ul>
      ),
    },
    {
      key: 'total',
      header: 'Total & QRIS',
      align: 'right',
      render: (row) => {
        const payMeta = getPaymentStatusMeta(row.paymentStatus, 'id');
        return (
          <div className="flex flex-col items-end gap-1">
            <p className="tabular-mono font-semibold text-ink">
              {formatIDR(row.totalAmount)}
            </p>
            <Badge tone={payMeta.tone}>{payMeta.label}</Badge>
            {row.voucherCode && (
              <p className="tabular-mono text-[11px] text-success">
                {row.voucherCode}
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) =>
        row.status === 'cancelled' ? (
          <div className="space-y-1">
            <Badge tone="danger">Dibatalkan</Badge>
            {row.stockRestored && (
              <p className="tabular-mono text-[11px] text-ink-muted">
                Stok dikembalikan
              </p>
            )}
          </div>
        ) : (
          <div className="w-44 max-w-full">
            <KalaSelect
              ariaLabel={`Ubah status ${row.orderCode}`}
              value={row.status}
              options={NEXT_STATUS_OPTIONS}
              onChange={(val) => handleStatusChange(row, val as OrderStatus)}
            />
          </div>
        ),
    },
    {
      key: 'actions',
      header: 'Aksi Cepat',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Receipt size={15} aria-hidden="true" />}
            onClick={() => setReceiptOrderId(row.id)}
            className="whitespace-nowrap"
          >
            Struk &amp; Bukti
          </Button>
          {row.status !== 'cancelled' && (
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<XCircle size={15} aria-hidden="true" />}
              onClick={() => setCancelTarget(row)}
              className="text-danger hover:bg-danger-bg"
            >
              Batalkan
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1
          style={{ fontSize: 'var(--text-admin-title)' }}
          className="font-display font-semibold leading-[1.18] tracking-[-0.02em] text-ink"
        >
          Manajemen Pesanan &amp; Auto Stock Sync
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Perubahan status tersinkronisasi ke halaman pelanggan secara langsung. Pembatalan otomatis mengembalikan stok produk satu kali.
        </p>
      </div>

      <KalaTabs
        ariaLabel="Filter status pesanan"
        layoutGroupId="admin-orders-status-tabs"
        items={tabItems}
        activeId={statusFilter}
        onChange={(id) => setStatusFilter(id as StatusFilter)}
      />

      <div className="relative max-w-sm">
        <MagnifyingGlass
          size={17}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
        />
        <input
          type="search"
          aria-label="Cari kode pesanan atau nama tamu"
          placeholder="Cari kode KALA atau nama tamu..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="min-h-[44px] w-full rounded-control border border-line-strong bg-elevated py-2 pr-3.5 pl-10 text-sm text-ink focus:border-accent"
        />
      </div>

      <KalaDataTable
        ariaLabel="Tabel pesanan KALA ROASTERY"
        columns={columns}
        data={filteredOrders}
        getRowKey={(o) => o.id}
        emptyTitle="Belum ada pesanan pada filter ini."
        emptyDescription="Reset filter status atau buat pesanan simulasi baru melalui halaman Menu."
        emptyAction={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setStatusFilter('all');
              setQuery('');
            }}
          >
            Reset Filter
          </Button>
        }
      />

      <KalaModal
        open={Boolean(receiptOrder)}
        onClose={() => setReceiptOrderId(null)}
        title={receiptOrder ? `Struk & Bukti Bayar ${receiptOrder.orderCode}` : ''}
        closeLabel="Tutup pratinjau struk"
      >
        {receiptOrder && (
          <div className="space-y-5">
            <PaymentProofCard
              paymentStatus={receiptOrder.paymentStatus}
              proof={receiptOrder.paymentProof}
              lang="id"
              adminControls={{
                onVerifyPaid: () => {
                  updateOrderPaymentStatus(receiptOrder.id, 'paid');
                  pushToast({
                    tone: 'success',
                    title: `Pembayaran ${receiptOrder.orderCode} diverifikasi sah`,
                  });
                },
                onReject: () => {
                  updateOrderPaymentStatus(receiptOrder.id, 'rejected');
                  pushToast({
                    tone: 'warning',
                    title: `Pembayaran ${receiptOrder.orderCode} ditandai mencurigakan`,
                  });
                },
              }}
            />
            <ReceiptPreview ref={receiptRef} order={receiptOrder} />
            <ReceiptActions
              receiptRef={receiptRef}
              orderCode={receiptOrder.orderCode}
            />
          </div>
        )}
      </KalaModal>

      <KalaConfirmModal
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) {
            handleStatusChange(cancelTarget, 'cancelled');
          }
        }}
        title="Batalkan Pesanan?"
        description={
          cancelTarget
            ? `Pesanan ${cancelTarget.orderCode} atas nama ${cancelTarget.customerName} akan dibatalkan permanen dan seluruh kuantitas stok item akan dikembalikan otomatis ke katalog.`
            : ''
        }
        confirmLabel="Batalkan Pesanan"
        cancelLabel="Kembali"
        destructive
      />
    </div>
  );
}

export const Component = OrdersPage;
export default OrdersPage;
