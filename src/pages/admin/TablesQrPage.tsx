import { useMemo, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Plus } from '@phosphor-icons/react';
import { tableSchema } from '@/lib/validation';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useUiStore } from '@/store/useUiStore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { KalaConfirmModal, KalaModal } from '@/components/ui/KalaModal';
import { KalaSelect } from '@/components/ui/KalaSelect';
import { KalaTabs } from '@/components/ui/KalaTabs';
import { QrTableCard } from '@/components/qr/QrTableCard';
import type { CafeTable, TableArea } from '@/types/domain';

type AreaFilter = 'all' | TableArea;

interface TableDraft {
  id?: string;
  code: string;
  label: string;
  area: TableArea;
  capacity: string;
  isActive: boolean;
}

function emptyTableDraft(): TableDraft {
  return {
    code: 'IN-06',
    label: 'Meja Indoor 06',
    area: 'indoor',
    capacity: '4',
    isActive: true,
  };
}

export function TablesQrPage() {
  const tables = useOperationsStore((s) => s.tables);
  const upsertTable = useOperationsStore((s) => s.upsertTable);
  const deleteTable = useOperationsStore((s) => s.deleteTable);
  const pushToast = useUiStore((s) => s.pushToast);

  const [areaFilter, setAreaFilter] = useState<AreaFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<TableDraft>(emptyTableDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<CafeTable | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const filteredTables = useMemo(
    () =>
      tables.filter((t) =>
        areaFilter === 'all' ? true : t.area === areaFilter,
      ),
    [tables, areaFilter],
  );

  const openAdd = () => {
    setDraft(emptyTableDraft());
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (table: CafeTable) => {
    setDraft({
      id: table.id,
      code: table.code,
      label: table.label,
      area: table.area,
      capacity: String(table.capacity),
      isActive: table.isActive,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed = tableSchema.safeParse({
      code: draft.code.toUpperCase(),
      label: draft.label,
      area: draft.area,
      capacity: Number.parseInt(draft.capacity, 10) || 0,
      isActive: draft.isActive,
    });

    if (!parsed.success) {
      const nextErr: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErr[key]) nextErr[key] = issue.message;
      }
      setErrors(nextErr);
      return;
    }

    const saved: CafeTable = {
      id: draft.id ?? `tbl-${Date.now()}`,
      code: parsed.data.code.toUpperCase(),
      label: parsed.data.label,
      area: parsed.data.area,
      capacity: parsed.data.capacity,
      isActive: parsed.data.isActive,
    };

    upsertTable(saved);
    setModalOpen(false);
    pushToast({
      tone: 'success',
      title: `Meja ${saved.code} disimpan`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            style={{ fontSize: 'var(--text-admin-title)' }}
            className="font-display font-semibold leading-[1.18] tracking-[-0.02em] text-ink"
          >
            Meja &amp; QR Generator
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Kelola nomor meja Indoor dan Outdoor. Setiap kartu QR mengarah ke <code className="tabular-mono">/menu?table=KODE</code>.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus size={17} weight="bold" aria-hidden="true" />}
          onClick={openAdd}
        >
          Tambah Meja
        </Button>
      </div>

      <KalaTabs
        ariaLabel="Filter area meja"
        layoutGroupId="admin-tables-area-tabs"
        activeId={areaFilter}
        onChange={(id) => setAreaFilter(id as AreaFilter)}
        items={[
          { id: 'all', label: 'Semua Area', count: tables.length },
          {
            id: 'indoor',
            label: 'Indoor',
            count: tables.filter((t) => t.area === 'indoor').length,
          },
          {
            id: 'outdoor',
            label: 'Outdoor',
            count: tables.filter((t) => t.area === 'outdoor').length,
          },
        ]}
      />

      {filteredTables.length === 0 ? (
        <div className="rounded-card border border-line bg-elevated p-8">
          <p className="text-sm text-ink-muted">Belum ada meja pada area ini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTables.map((table, idx) => (
            <motion.div
              key={table.id}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, transform: 'translateY(12px)' }
              }
              animate={
                prefersReducedMotion
                  ? { opacity: 1 }
                  : { opacity: 1, transform: 'translateY(0px)' }
              }
              transition={{
                duration: prefersReducedMotion ? 0.14 : 0.3,
                delay: prefersReducedMotion ? 0 : Math.min(idx, 8) * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <QrTableCard
                table={table}
                onEdit={openEdit}
                onDelete={setDeleteTarget}
              />
            </motion.div>
          ))}
        </div>
      )}

      <KalaModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={draft.id ? 'Edit Meja' : 'Tambah Meja Baru'}
        maxWidthClass="max-w-md"
        closeLabel="Tutup form meja"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="table-crud-form" variant="primary">
              Simpan Meja
            </Button>
          </>
        }
      >
        <form id="table-crud-form" onSubmit={handleSave} className="space-y-4">
          <Input
            label="Kode Meja (untuk URL QR)"
            value={draft.code}
            onChange={(e) =>
              setDraft({ ...draft, code: e.target.value.toUpperCase() })
            }
            error={errors.code}
          />
          <Input
            label="Label Meja"
            value={draft.label}
            onChange={(e) => setDraft({ ...draft, label: e.target.value })}
            error={errors.label}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <KalaSelect
              label="Area"
              value={draft.area}
              onChange={(val) => setDraft({ ...draft, area: val as TableArea })}
              options={[
                { value: 'indoor', label: 'Indoor' },
                { value: 'outdoor', label: 'Outdoor' },
              ]}
            />
            <Input
              type="number"
              min={1}
              max={16}
              label="Kapasitas Kursi"
              value={draft.capacity}
              onChange={(e) => setDraft({ ...draft, capacity: e.target.value })}
              error={errors.capacity}
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={draft.isActive}
              onChange={(e) =>
                setDraft({ ...draft, isActive: e.target.checked })
              }
              className="h-4 w-4 accent-[var(--accent)]"
            />
            <span>Meja Aktif untuk Pemesanan QR</span>
          </label>
        </form>
      </KalaModal>

      <KalaConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteTable(deleteTarget.id);
            pushToast({
              tone: 'info',
              title: `Meja ${deleteTarget.code} dihapus`,
            });
          }
        }}
        title="Hapus Meja?"
        description={
          deleteTarget
            ? `Meja ${deleteTarget.code} (${deleteTarget.label}) akan dihapus dari daftar aktif.`
            : ''
        }
        confirmLabel="Hapus Meja"
        destructive
      />
    </div>
  );
}

export const Component = TablesQrPage;
export default TablesQrPage;
