import { useMemo, useState, type FormEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Plus } from '@phosphor-icons/react';
import { sortCafeTables, suggestNextTableDraft } from '@/lib/tables';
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

function buildInitialDraft(
  tables: readonly CafeTable[],
  area: TableArea,
): TableDraft {
  const suggestion = suggestNextTableDraft(tables, area);
  return {
    code: suggestion.code,
    label: suggestion.label,
    area,
    capacity: area === 'indoor' ? '4' : '2',
    isActive: true,
  };
}

export function TablesQrPage() {
  const rawTables = useOperationsStore((s) => s.tables);
  const upsertTable = useOperationsStore((s) => s.upsertTable);
  const deleteTable = useOperationsStore((s) => s.deleteTable);
  const pushToast = useUiStore((s) => s.pushToast);

  const tables = useMemo(() => sortCafeTables(rawTables), [rawTables]);
  const indoorTables = useMemo(
    () => tables.filter((t) => t.area === 'indoor'),
    [tables],
  );
  const outdoorTables = useMemo(
    () => tables.filter((t) => t.area === 'outdoor'),
    [tables],
  );

  const [areaFilter, setAreaFilter] = useState<AreaFilter>('all');
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<TableDraft>(() =>
    buildInitialDraft(tables, 'indoor'),
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<CafeTable | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const filteredTables = useMemo(() => {
    if (areaFilter === 'indoor') return indoorTables;
    if (areaFilter === 'outdoor') return outdoorTables;
    return tables;
  }, [tables, indoorTables, outdoorTables, areaFilter]);

  const openAdd = () => {
    const defaultArea: TableArea =
      areaFilter === 'outdoor' ? 'outdoor' : 'indoor';
    setDraft(buildInitialDraft(tables, defaultArea));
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

  const handleDraftAreaChange = (nextArea: TableArea) => {
    if (!draft.id) {
      const prevSuggested = suggestNextTableDraft(tables, draft.area);
      const nextSuggested = suggestNextTableDraft(tables, nextArea);
      const shouldSyncCode =
        !draft.code.trim() || draft.code.trim().toUpperCase() === prevSuggested.code;
      const shouldSyncLabel =
        !draft.label.trim() || draft.label.trim() === prevSuggested.label;
      setDraft({
        ...draft,
        area: nextArea,
        code: shouldSyncCode ? nextSuggested.code : draft.code,
        label: shouldSyncLabel ? nextSuggested.label : draft.label,
      });
      return;
    }
    setDraft({ ...draft, area: nextArea });
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    const normalizedCode = draft.code.trim().toUpperCase();
    const parsed = tableSchema.safeParse({
      code: normalizedCode,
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

    const duplicate = tables.find(
      (t) =>
        t.code.toUpperCase() === parsed.data.code.toUpperCase() &&
        t.id !== draft.id,
    );
    if (duplicate) {
      setErrors({
        code: `Kode meja ${parsed.data.code} sudah digunakan. Pilih nomor lain.`,
      });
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
      description: `Ditempatkan berurutan di kelompok ${saved.area === 'indoor' ? 'Indoor' : 'Outdoor'}.`,
    });
  };

  const renderCardGrid = (list: CafeTable[]) => (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {list.map((table, idx) => (
        <motion.div
          key={table.id}
          layout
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
            delay: prefersReducedMotion ? 0 : Math.min(idx, 8) * 0.035,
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
  );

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
            Kelola nomor meja Indoor dan Outdoor secara berkelompok. Setiap kartu QR mengarah ke{' '}
            <code className="tabular-mono">/menu?table=KODE</code>.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus size={17} weight="bold" aria-hidden="true" />}
          onClick={openAdd}
          className="w-full sm:w-auto"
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
          { id: 'indoor', label: 'Indoor', count: indoorTables.length },
          { id: 'outdoor', label: 'Outdoor', count: outdoorTables.length },
        ]}
      />

      {filteredTables.length === 0 ? (
        <div className="rounded-card border border-line bg-elevated p-8">
          <p className="text-sm text-ink-muted">Belum ada meja pada area ini.</p>
        </div>
      ) : areaFilter === 'all' ? (
        <div className="space-y-8">
          {indoorTables.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-2.5">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Area Indoor
                </h2>
                <span className="tabular-mono rounded-badge bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
                  {indoorTables.length} meja
                </span>
              </div>
              {renderCardGrid(indoorTables)}
            </section>
          )}

          {outdoorTables.length > 0 && (
            <section className="space-y-4">
              <div className="flex items-center justify-between border-b border-line pb-2.5">
                <h2 className="font-display text-lg font-semibold text-ink">
                  Area Outdoor
                </h2>
                <span className="tabular-mono rounded-badge bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
                  {outdoorTables.length} meja
                </span>
              </div>
              {renderCardGrid(outdoorTables)}
            </section>
          )}
        </div>
      ) : (
        renderCardGrid(filteredTables)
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
          <div className="grid gap-4 sm:grid-cols-2">
            <KalaSelect
              label="Area"
              value={draft.area}
              onChange={(val) => handleDraftAreaChange(val as TableArea)}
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
          <Input
            label="Kode Meja (untuk URL QR)"
            value={draft.code}
            onChange={(e) => {
              setDraft({ ...draft, code: e.target.value.toUpperCase() });
              if (errors.code) setErrors({ ...errors, code: '' });
            }}
            error={errors.code}
          />
          <Input
            label="Label Meja"
            value={draft.label}
            onChange={(e) => setDraft({ ...draft, label: e.target.value })}
            error={errors.label}
          />
          <label className="inline-flex min-h-[40px] items-center gap-2 text-sm">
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
