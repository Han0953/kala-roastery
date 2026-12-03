import { useMemo, useState } from 'react';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useUiStore } from '@/store/useUiStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { KalaDataTable, type KalaColumn } from '@/components/ui/KalaDataTable';
import { KalaSelect } from '@/components/ui/KalaSelect';
import type { Reservation, ReservationStatus, TableArea } from '@/types/domain';

const STATUS_TONE: Record<
  ReservationStatus,
  'warning' | 'success' | 'neutral' | 'danger'
> = {
  pending: 'warning',
  confirmed: 'success',
  completed: 'neutral',
  cancelled: 'danger',
};

export function ReservationsPage() {
  const reservations = useOperationsStore((s) => s.reservations);
  const updateReservationStatus = useOperationsStore(
    (s) => s.updateReservationStatus,
  );
  const pushToast = useUiStore((s) => s.pushToast);

  const [areaFilter, setAreaFilter] = useState<'all' | TableArea>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | ReservationStatus>(
    'all',
  );

  const filtered = useMemo(
    () =>
      reservations.filter((r) => {
        if (areaFilter !== 'all' && r.area !== areaFilter) return false;
        if (statusFilter !== 'all' && r.status !== statusFilter) return false;
        return true;
      }),
    [reservations, areaFilter, statusFilter],
  );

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
      header: 'Area',
      render: (row) => (
        <div>
          <Badge tone="neutral">
            {row.area === 'indoor' ? 'Indoor' : 'Outdoor'}
          </Badge>
          {row.notes && (
            <p className="mt-1 text-xs text-ink-muted">{row.notes}</p>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <Badge tone={STATUS_TONE[row.status]}>{row.status}</Badge>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi Status',
      render: (row) => (
        <div className="w-44 max-w-full">
          <KalaSelect
            ariaLabel={`Ubah status ${row.bookingCode}`}
            value={row.status}
            onChange={(val) => {
              const next = val as ReservationStatus;
              updateReservationStatus(row.id, next);
              pushToast({
                tone: next === 'cancelled' ? 'warning' : 'success',
                title: `Reservasi ${row.bookingCode}: ${next}`,
              });
            }}
            options={[
              { value: 'pending', label: 'Pending' },
              { value: 'confirmed', label: 'Confirmed' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' },
            ]}
          />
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
          Kelola permintaan meja area Indoor dan Outdoor dari formulir publik.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="w-full sm:w-48">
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
              { value: 'pending', label: 'Pending' },
              { value: 'confirmed', label: 'Confirmed' },
              { value: 'completed', label: 'Completed' },
              { value: 'cancelled', label: 'Cancelled' },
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
            }}
          >
            Reset Filter
          </Button>
        }
      />
    </div>
  );
}

export const Component = ReservationsPage;
export default ReservationsPage;
