import { useMemo, useRef, useState } from 'react';
import { MagnifyingGlass, Ticket } from '@phosphor-icons/react';
import { formatIDR } from '@/lib/format';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useUiStore } from '@/store/useUiStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { KalaDataTable, type KalaColumn } from '@/components/ui/KalaDataTable';
import { KalaModal } from '@/components/ui/KalaModal';
import { KalaSelect } from '@/components/ui/KalaSelect';
import {
  PaymentProofCard,
  getPaymentStatusMeta,
} from '@/components/payment/PaymentProofCard';
import {
  ReservationPassActions,
  ReservationPassPreview,
  getReservationStatusLabel,
  getReservationStatusTone,
} from '@/components/reservation/ReservationPassPreview';
import type { Reservation, ReservationStatus, TableArea } from '@/types/domain';

const STATUS_OPTIONS: Array<{ value: ReservationStatus; label: string }> = [
  { value: 'pending', label: 'Menunggu' },
  { value: 'confirmed', label: 'Terkonfirmasi' },
  { value: 'completed', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

export function ReservationsPage() {
  const reservations = useOperationsStore((s) => s.reservations);
  const updateReservationStatus = useOperationsStore(
    (s) => s.updateReservationStatus,
  );
  const updateReservationPaymentStatus = useOperationsStore(
    (s) => s.updateReservationPaymentStatus,
  );
  const pushToast = useUiStore((s) => s.pushToast);

  const [areaFilter, setAreaFilter] = useState<'all' | TableArea>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>(
    'all',
  );
  const [query, setQuery] = useState('');
  const [passTargetId, setPassTargetId] = useState<string | null>(null);
  const passRef = useRef<HTMLDivElement>(null);

  const passTarget = passTargetId
    ? reservations.find((r) => r.id === passTargetId) ?? null
    : null;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return reservations.filter((r) => {
      if (areaFilter !== 'all' && r.area !== areaFilter) return false;
      if (statusFilter !== 'all' && r.status !== statusFilter) return false;
      if (!q) return true;
      return (
        r.bookingCode.toLowerCase().includes(q) ||
        r.guestName.toLowerCase().includes(q) ||
        r.guestContact.toLowerCase().includes(q)
      );
    });
  }, [reservations, areaFilter, statusFilter, query]);

  const columns: KalaColumn<Reservation>[] = [
    {
      key: 'code',
      header: 'Booking & Tamu',
      isRowHeader: true,
      render: (row) => (
        <div>
          <p className="tabular-mono font-semibold text-ink">{row.bookingCode}</p>
          <p className="text-sm font-medium text-ink">{row.guestName}</p>
          <p className="tabular-mono text-xs text-ink-muted">{row.guestContact}</p>
        </div>
      ),
    },
    {
      key: 'schedule',
      header: 'Jadwal Kunjungan',
      render: (row) => (
        <div>
          <p className="tabular-mono font-medium text-ink">{row.date}</p>
          <p className="tabular-mono text-xs text-ink-muted">
            {row.timeSlot} WIB • {row.guestCount} tamu
          </p>
        </div>
      ),
    },
    {
      key: 'area',
      header: 'Area & Syarat',
      render: (row) => (
        <div className="space-y-1">
          <div className="flex flex-wrap gap-1.5">
            <Badge tone="neutral">
              {row.area === 'indoor' ? 'Indoor' : 'Outdoor'}
            </Badge>
            {row.requirementMode === 'linked-order' && row.linkedOrderCode ? (
              <Badge tone="success">Order {row.linkedOrderCode}</Badge>
            ) : row.depositAmount && row.depositAmount > 0 ? (
              <Badge tone={getPaymentStatusMeta(row.paymentStatus, 'id').tone}>
                Deposit {formatIDR(row.depositAmount)}
              </Badge>
            ) : null}
          </div>
          {row.notes && (
            <p className="text-xs text-ink-muted">{row.notes}</p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge tone={getReservationStatusTone(row.status)}>
          {getReservationStatusLabel(row.status, 'id')}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi & Tiket',
      render: (row) => (
        <div className="flex w-full flex-wrap items-center justify-end gap-2 sm:w-auto">
          <div className="min-w-[10.5rem] flex-1 sm:w-40 sm:flex-none">
            <KalaSelect
              ariaLabel={`Ubah status ${row.bookingCode}`}
              value={row.status}
              onChange={(val) => {
                const next = val as ReservationStatus;
                updateReservationStatus(row.id, next);
                pushToast({
                  tone: next === 'cancelled' ? 'warning' : 'success',
                  title: `Reservasi ${row.bookingCode}: ${getReservationStatusLabel(next, 'id')}`,
                });
              }}
              options={STATUS_OPTIONS}
            />
          </div>
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Ticket size={15} aria-hidden="true" />}
            onClick={() => setPassTargetId(row.id)}
            className="shrink-0 whitespace-nowrap"
          >
            Tiket
          </Button>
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
          Daftar Reservasi Meja
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Kelola permintaan meja area Indoor dan Outdoor dari formulir publik. Perubahan status langsung terlihat saat tamu mengecek tiket reservasinya.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-sm">
          <MagnifyingGlass
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            aria-label="Cari kode booking, nama, atau kontak"
            placeholder="Cari kode RSV, nama, atau kontak..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-[44px] w-full rounded-control border border-line-strong bg-elevated py-2 pr-3.5 pl-10 text-sm text-ink focus:border-accent"
          />
        </div>

        <div className="w-full sm:w-44">
          <KalaSelect
            ariaLabel="Filter area"
            value={areaFilter}
            onChange={(v) => setAreaFilter(v as 'all' | TableArea)}
            options={[
              { value: 'all', label: 'Semua Area' },
              { value: 'indoor', label: 'Indoor' },
              { value: 'outdoor', label: 'Outdoor' },
            ]}
          />
        </div>

        <div className="w-full sm:w-52">
          <KalaSelect
            ariaLabel="Filter status reservasi"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as 'all' | ReservationStatus)}
            options={[
              { value: 'all', label: 'Semua Status' },
              ...STATUS_OPTIONS,
            ]}
          />
        </div>
      </div>

      <KalaDataTable
        ariaLabel="Tabel reservasi meja"
        columns={columns}
        data={filtered}
        getRowKey={(r) => r.id}
        emptyTitle="Belum ada reservasi pada filter ini."
        emptyDescription="Reset filter untuk melihat seluruh daftar booking tamu."
        emptyAction={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setAreaFilter('all');
              setStatusFilter('all');
              setQuery('');
            }}
          >
            Reset Filter
          </Button>
        }
      />

      <KalaModal
        open={Boolean(passTarget)}
        onClose={() => setPassTargetId(null)}
        title={passTarget ? `Tiket & Bukti ${passTarget.bookingCode}` : ''}
        closeLabel="Tutup tiket reservasi"
      >
        {passTarget && (
          <div className="space-y-5">
            <PaymentProofCard
              paymentStatus={passTarget.paymentStatus}
              proof={passTarget.paymentProof}
              linkedOrderCode={passTarget.linkedOrderCode}
              lang="id"
              adminControls={
                passTarget.paymentProof
                  ? {
                      onVerifyPaid: () => {
                        updateReservationPaymentStatus(passTarget.id, 'paid');
                        pushToast({
                          tone: 'success',
                          title: `Deposit ${passTarget.bookingCode} diverifikasi sah`,
                        });
                      },
                      onReject: () => {
                        updateReservationPaymentStatus(
                          passTarget.id,
                          'rejected',
                        );
                        pushToast({
                          tone: 'warning',
                          title: `Deposit ${passTarget.bookingCode} ditandai mencurigakan`,
                        });
                      },
                    }
                  : undefined
              }
            />
            <ReservationPassPreview ref={passRef} reservation={passTarget} />
            <ReservationPassActions
              passRef={passRef}
              bookingCode={passTarget.bookingCode}
            />
          </div>
        )}
      </KalaModal>
    </div>
  );
}

export const Component = ReservationsPage;
export default ReservationsPage;
