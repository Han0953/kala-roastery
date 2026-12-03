import { useState, type FormEvent } from 'react';
import { PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import { formatIDR } from '@/lib/format';
import { voucherSchema } from '@/lib/validation';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useUiStore } from '@/store/useUiStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { KalaDataTable, type KalaColumn } from '@/components/ui/KalaDataTable';
import { KalaConfirmModal, KalaModal } from '@/components/ui/KalaModal';
import { KalaSelect } from '@/components/ui/KalaSelect';
import type { Voucher } from '@/types/domain';

interface VoucherDraft {
  id?: string;
  code: string;
  description: string;
  discountType: 'percent' | 'fixed';
  discountValue: string;
  minSubtotal: string;
  maxDiscount: string;
  isActive: boolean;
}

function emptyVoucherDraft(): VoucherDraft {
  return {
    code: 'PAGIKALA',
    description: 'Diskon 10% untuk pemesanan kopi pagi',
    discountType: 'percent',
    discountValue: '10',
    minSubtotal: '45000',
    maxDiscount: '20000',
    isActive: true,
  };
}

export function VouchersPage() {
  const vouchers = useOperationsStore((s) => s.vouchers);
  const upsertVoucher = useOperationsStore((s) => s.upsertVoucher);
  const deleteVoucher = useOperationsStore((s) => s.deleteVoucher);
  const pushToast = useUiStore((s) => s.pushToast);

  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<VoucherDraft>(emptyVoucherDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<Voucher | null>(null);

  const openAdd = () => {
    setDraft(emptyVoucherDraft());
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (v: Voucher) => {
    setDraft({
      id: v.id,
      code: v.code,
      description: v.description,
      discountType: v.discountType,
      discountValue: String(v.discountValue),
      minSubtotal: String(v.minSubtotal),
      maxDiscount: v.maxDiscount !== undefined ? String(v.maxDiscount) : '',
      isActive: v.isActive,
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    const maxDisc = draft.maxDiscount.trim()
      ? Number.parseInt(draft.maxDiscount, 10)
      : undefined;

    const parsed = voucherSchema.safeParse({
      code: draft.code.toUpperCase(),
      description: draft.description,
      discountType: draft.discountType,
      discountValue: Number.parseInt(draft.discountValue, 10) || 0,
      minSubtotal: Number.parseInt(draft.minSubtotal, 10) || 0,
      maxDiscount: maxDisc,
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

    const duplicate = vouchers.find(
      (v) =>
        v.code.toUpperCase() === parsed.data.code.toUpperCase() &&
        v.id !== draft.id,
    );
    if (duplicate) {
      setErrors({
        code: `Kode promo ${parsed.data.code} sudah digunakan.`,
      });
      return;
    }

    const saved: Voucher = {
      id: draft.id ?? `vch-${Date.now()}`,
      code: parsed.data.code.toUpperCase(),
      description: parsed.data.description,
      discountType: parsed.data.discountType,
      discountValue: parsed.data.discountValue,
      minSubtotal: parsed.data.minSubtotal,
      maxDiscount:
        parsed.data.discountType === 'percent' ? parsed.data.maxDiscount : undefined,
      isActive: parsed.data.isActive,
    };

    upsertVoucher(saved);
    setModalOpen(false);
    pushToast({
      tone: 'success',
      title: `Voucher ${saved.code} disimpan`,
    });
  };

  const columns: KalaColumn<Voucher>[] = [
    {
      key: 'code',
      header: 'Kode Promo',
      isRowHeader: true,
      render: (row) => (
        <div>
          <p className="tabular-mono font-bold text-ink">{row.code}</p>
          <p className="text-xs text-ink-muted">{row.description}</p>
        </div>
      ),
    },
    {
      key: 'value',
      header: 'Nilai Potongan',
      align: 'right',
      render: (row) => (
        <span className="tabular-mono font-semibold text-ink">
          {row.discountType === 'percent'
            ? `${row.discountValue}%${row.maxDiscount ? ` (maks ${formatIDR(row.maxDiscount)})` : ''}`
            : formatIDR(row.discountValue)}
        </span>
      ),
    },
    {
      key: 'min',
      header: 'Min. Belanja',
      align: 'right',
      render: (row) => (
        <span className="tabular-mono text-ink">
          {formatIDR(row.minSubtotal)}
        </span>
      ),
    },
    {
      key: 'active',
      header: 'Status',
      render: (row) => (
        <button
          type="button"
          role="switch"
          aria-checked={row.isActive}
          className="inline-flex min-h-[40px] items-center"
          onClick={() => {
            upsertVoucher({ ...row, isActive: !row.isActive });
            pushToast({
              tone: 'info',
              title: `Voucher ${row.code}: ${!row.isActive ? 'Aktif' : 'Nonaktif'}`,
            });
          }}
        >
          <Badge tone={row.isActive ? 'success' : 'danger'}>
            {row.isActive ? 'Aktif' : 'Nonaktif'}
          </Badge>
        </button>
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      render: (row) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<PencilSimple size={15} aria-hidden="true" />}
            onClick={() => openEdit(row)}
          >
            Edit
          </Button>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<Trash size={15} aria-hidden="true" />}
            onClick={() => setDeleteTarget(row)}
            className="text-danger hover:bg-danger-bg"
          >
            Hapus
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1
            style={{ fontSize: 'var(--text-admin-title)' }}
            className="font-display font-semibold leading-[1.18] tracking-[-0.02em] text-ink"
          >
            Voucher &amp; Kode Promo
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Kode promo dapat langsung diterapkan di Cart Drawer oleh pelanggan.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus size={17} weight="bold" aria-hidden="true" />}
          onClick={openAdd}
          className="w-full sm:w-auto"
        >
          Tambah Voucher
        </Button>
      </div>

      <KalaDataTable
        ariaLabel="Tabel voucher promo"
        columns={columns}
        data={vouchers}
        getRowKey={(v) => v.id}
        emptyTitle="Belum ada kode voucher."
        emptyDescription="Tambahkan voucher baru untuk promosi pelanggan."
        emptyAction={
          <Button variant="primary" size="sm" onClick={openAdd}>
            Tambah Voucher
          </Button>
        }
      />

      <KalaModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={draft.id ? 'Edit Voucher' : 'Tambah Voucher Baru'}
        maxWidthClass="max-w-lg"
        closeLabel="Tutup form voucher"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="voucher-crud-form" variant="primary">
              Simpan Voucher
            </Button>
          </>
        }
      >
        <form id="voucher-crud-form" onSubmit={handleSave} className="space-y-4">
          <Input
            label="Kode Voucher (Huruf Kapital)"
            value={draft.code}
            onChange={(e) =>
              setDraft({ ...draft, code: e.target.value.toUpperCase() })
            }
            error={errors.code}
          />
          <Input
            label="Deskripsi Singkat"
            value={draft.description}
            onChange={(e) =>
              setDraft({ ...draft, description: e.target.value })
            }
            error={errors.description}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <KalaSelect
              label="Tipe Diskon"
              value={draft.discountType}
              onChange={(val) =>
                setDraft({
                  ...draft,
                  discountType: val as 'percent' | 'fixed',
                })
              }
              options={[
                { value: 'percent', label: 'Persentase (%)' },
                { value: 'fixed', label: 'Potongan Nominal (Rp)' },
              ]}
            />
            <Input
              type="number"
              label={
                draft.discountType === 'percent'
                  ? 'Persentase (%)'
                  : 'Nominal Potongan (IDR)'
              }
              value={draft.discountValue}
              onChange={(e) =>
                setDraft({ ...draft, discountValue: e.target.value })
              }
              error={errors.discountValue}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              type="number"
              label="Minimal Belanja (IDR)"
              value={draft.minSubtotal}
              onChange={(e) =>
                setDraft({ ...draft, minSubtotal: e.target.value })
              }
              error={errors.minSubtotal}
            />
            {draft.discountType === 'percent' && (
              <Input
                type="number"
                label="Maksimal Potongan (Opsional)"
                value={draft.maxDiscount}
                onChange={(e) =>
                  setDraft({ ...draft, maxDiscount: e.target.value })
                }
              />
            )}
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
            <span>Voucher Aktif</span>
          </label>
        </form>
      </KalaModal>

      <KalaConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteVoucher(deleteTarget.id);
            pushToast({
              tone: 'info',
              title: `Voucher ${deleteTarget.code} dihapus`,
            });
          }
        }}
        title="Hapus Voucher?"
        description={
          deleteTarget
            ? `Kode promo ${deleteTarget.code} akan dihapus permanen.`
            : ''
        }
        confirmLabel="Hapus Voucher"
        destructive
      />
    </div>
  );
}

export const Component = VouchersPage;
export default VouchersPage;
