import { useMemo, useState, type FormEvent } from 'react';
import { MagnifyingGlass, PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import {
  BLACK_COFFEE_MODIFIERS,
  MANUAL_BREW_MODIFIERS,
  MATCHA_MODIFIERS,
  MILK_COFFEE_MODIFIERS,
  SIGNATURE_ICED_MODIFIERS,
} from '@/data/seed';
import { formatIDR } from '@/lib/format';
import { menuItemSchema } from '@/lib/validation';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useUiStore } from '@/store/useUiStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { KalaDataTable, type KalaColumn } from '@/components/ui/KalaDataTable';
import { KalaConfirmModal, KalaModal } from '@/components/ui/KalaModal';
import { KalaSelect } from '@/components/ui/KalaSelect';
import type {
  MenuCategoryId,
  MenuItem,
  ModifierGroup,
  RoastLevel,
  TastingProfile,
} from '@/types/domain';

const IMAGE_OPTIONS = [
  { value: '/images/menu-aren-oat-latte.webp', label: 'Aren Oat Latte' },
  { value: '/images/menu-espresso-tonic.webp', label: 'Citrus Espresso Tonic' },
  { value: '/images/menu-espresso-latte.webp', label: 'Cafe Latte' },
  { value: '/images/menu-cappuccino-ceramic.webp', label: 'Cappuccino Ceramic' },
  { value: '/images/menu-americano-iced.webp', label: 'Americano Iced' },
  { value: '/images/menu-v60-manual.webp', label: 'Manual Brew V60' },
  { value: '/images/menu-cold-brew.webp', label: 'Cold Brew' },
  { value: '/images/menu-matcha-latte.webp', label: 'Ceremonial Matcha Latte' },
  { value: '/images/menu-croissant.webp', label: 'French Butter Croissant' },
  { value: '/images/menu-basque-cheesecake.webp', label: 'Basque Cheesecake' },
  { value: '/images/menu-sourdough-toast.webp', label: 'Sourdough Toast' },
];

const CATEGORY_LABEL: Record<MenuCategoryId, string> = {
  signature: 'Signature',
  espresso: 'Espresso Based',
  'manual-brew': 'Manual Brew',
  'non-coffee': 'Non-Coffee',
  bakery: 'Artisan Bakery',
};

const MODIFIER_PRESETS: Record<string, ModifierGroup[]> = {
  none: [],
  milk: MILK_COFFEE_MODIFIERS,
  black: BLACK_COFFEE_MODIFIERS,
  signature: SIGNATURE_ICED_MODIFIERS,
  manual: MANUAL_BREW_MODIFIERS,
  matcha: MATCHA_MODIFIERS,
};

interface MenuFormDraft {
  id?: string;
  name: string;
  sku: string;
  categoryId: MenuCategoryId;
  descriptionId: string;
  descriptionEn: string;
  price: string;
  stock: string;
  lowStockThreshold: string;
  isAvailable: boolean;
  isFeatured: boolean;
  image: string;
  modifierPreset: string;
  hasTasting: boolean;
  origin: string;
  altitude: string;
  process: string;
  roastLevel: RoastLevel;
  acidity: string;
  body: string;
  sweetness: string;
  notes: string;
}

function emptyDraft(): MenuFormDraft {
  return {
    name: '',
    sku: 'KLA-NEW-01',
    categoryId: 'signature',
    descriptionId: '',
    descriptionEn: '',
    price: '42000',
    stock: '15',
    lowStockThreshold: '5',
    isAvailable: true,
    isFeatured: false,
    image: '/images/menu-aren-oat-latte.webp',
    modifierPreset: 'milk',
    hasTasting: true,
    origin: 'Sumatra Gayo, Aceh',
    altitude: '1.200 - 1.700 mdpl',
    process: 'Wet-Hulled',
    roastLevel: 'Medium',
    acidity: '3',
    body: '4',
    sweetness: '4',
    notes: 'Dark Chocolate, Caramel',
  };
}

function draftFromItem(item: MenuItem): MenuFormDraft {
  let preset = 'none';
  if (item.modifierGroups.length === 4) preset = 'milk';
  else if (item.modifierGroups.length === 3 && item.categoryId === 'non-coffee')
    preset = 'matcha';
  else if (item.modifierGroups.length === 3 && item.categoryId === 'signature')
    preset = 'signature';
  else if (item.modifierGroups.length === 3) preset = 'black';
  else if (item.modifierGroups.length === 2) preset = 'manual';

  return {
    id: item.id,
    name: item.name,
    sku: item.sku,
    categoryId: item.categoryId,
    descriptionId: item.descriptionId,
    descriptionEn: item.descriptionEn,
    price: String(item.price),
    stock: String(item.stock),
    lowStockThreshold: String(item.lowStockThreshold),
    isAvailable: item.isAvailable,
    isFeatured: item.isFeatured,
    image: item.image,
    modifierPreset: preset,
    hasTasting: Boolean(item.tastingProfile),
    origin: item.tastingProfile?.origin ?? 'Sumatra Gayo, Aceh',
    altitude: item.tastingProfile?.altitude ?? '1.200 - 1.700 mdpl',
    process: item.tastingProfile?.process ?? 'Washed',
    roastLevel: item.tastingProfile?.roastLevel ?? 'Medium',
    acidity: String(item.tastingProfile?.acidity ?? 3),
    body: String(item.tastingProfile?.body ?? 3),
    sweetness: String(item.tastingProfile?.sweetness ?? 4),
    notes: item.tastingProfile?.notes.join(', ') ?? '',
  };
}

export function MenuInventoryPage() {
  const items = useCatalogStore((s) => s.items);
  const restockItem = useCatalogStore((s) => s.restockItem);
  const toggleAvailability = useCatalogStore((s) => s.toggleAvailability);
  const upsertItem = useCatalogStore((s) => s.upsertItem);
  const deleteItem = useCatalogStore((s) => s.deleteItem);
  const pushToast = useUiStore((s) => s.pushToast);

  const [categoryFilter, setCategoryFilter] = useState<'all' | MenuCategoryId>('all');
  const [query, setQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<MenuFormDraft>(emptyDraft);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      if (categoryFilter !== 'all' && item.categoryId !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q)
      );
    });
  }, [items, categoryFilter, query]);

  const openAddModal = () => {
    setDraft(emptyDraft());
    setFormErrors({});
    setModalOpen(true);
  };

  const openEditModal = (item: MenuItem) => {
    setDraft(draftFromItem(item));
    setFormErrors({});
    setModalOpen(true);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    setFormErrors({});

    const parsed = menuItemSchema.safeParse({
      name: draft.name,
      sku: draft.sku,
      categoryId: draft.categoryId,
      descriptionId: draft.descriptionId,
      descriptionEn: draft.descriptionEn,
      price: Number.parseInt(draft.price, 10) || 0,
      stock: Number.parseInt(draft.stock, 10) || 0,
      lowStockThreshold: Number.parseInt(draft.lowStockThreshold, 10) || 5,
      isAvailable: draft.isAvailable,
      isFeatured: draft.isFeatured,
      image: draft.image,
    });

    if (!parsed.success) {
      const nextErr: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErr[key]) nextErr[key] = issue.message;
      }
      setFormErrors(nextErr);
      return;
    }

    const clampScale = (v: string): 1 | 2 | 3 | 4 | 5 => {
      const n = Number.parseInt(v, 10);
      if (n <= 1) return 1;
      if (n === 2) return 2;
      if (n === 3) return 3;
      if (n === 4) return 4;
      return 5;
    };

    const tastingProfile: TastingProfile | undefined = draft.hasTasting
      ? {
          origin: draft.origin.trim() || 'Nusantara Blend',
          altitude: draft.altitude.trim() || '1.200 mdpl',
          process: draft.process.trim() || 'Washed',
          roastLevel: draft.roastLevel,
          acidity: clampScale(draft.acidity),
          body: clampScale(draft.body),
          sweetness: clampScale(draft.sweetness),
          notes: draft.notes
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean),
        }
      : undefined;

    const slug = parsed.data.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const savedItem: MenuItem = {
      id: draft.id ?? `menu-${Date.now()}`,
      slug,
      sku: parsed.data.sku.toUpperCase(),
      categoryId: parsed.data.categoryId,
      name: parsed.data.name,
      descriptionId: parsed.data.descriptionId,
      descriptionEn: parsed.data.descriptionEn,
      price: parsed.data.price,
      stock: parsed.data.stock,
      lowStockThreshold: parsed.data.lowStockThreshold,
      isAvailable: parsed.data.isAvailable,
      isFeatured: parsed.data.isFeatured,
      image: parsed.data.image,
      tastingProfile,
      modifierGroups: MODIFIER_PRESETS[draft.modifierPreset] ?? [],
      updatedAt: new Date().toISOString(),
    };

    upsertItem(savedItem);
    setModalOpen(false);
    pushToast({
      tone: 'success',
      title: draft.id ? `Menu ${savedItem.name} diperbarui` : `Menu ${savedItem.name} ditambahkan`,
    });
  };

  const columns: KalaColumn<MenuItem>[] = [
    {
      key: 'name',
      header: 'Produk',
      isRowHeader: true,
      render: (row) => (
        <div className="flex items-center gap-3">
          <img
            src={row.image}
            alt={row.name}
            width={48}
            height={60}
            className="h-12 w-10 shrink-0 rounded-badge border border-line object-cover"
          />
          <div className="min-w-0">
            <p className="font-medium text-ink">{row.name}</p>
            <p className="tabular-mono text-xs text-ink-muted">{row.sku}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Kategori',
      render: (row) => (
        <span className="tabular-mono text-xs font-medium text-ink-muted">
          {CATEGORY_LABEL[row.categoryId]}
        </span>
      ),
    },
    {
      key: 'price',
      header: 'Harga',
      align: 'right',
      render: (row) => (
        <span className="tabular-mono font-semibold text-ink">
          {formatIDR(row.price)}
        </span>
      ),
    },
    {
      key: 'stock',
      header: 'Stok',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-2">
          <Badge
            tone={
              row.stock === 0
                ? 'danger'
                : row.stock <= row.lowStockThreshold
                  ? 'warning'
                  : 'success'
            }
          >
            {row.stock}
          </Badge>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              restockItem(row.id, 10);
              pushToast({
                tone: 'success',
                title: `${row.name} +10 stok`,
              });
            }}
          >
            +10
          </Button>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <button
          type="button"
          role="switch"
          aria-checked={row.isAvailable && row.stock > 0}
          onClick={() => toggleAvailability(row.id)}
          className="kala-pressable inline-flex min-h-[38px] items-center rounded-control border border-line-strong bg-surface px-3 text-xs font-semibold text-ink hover:border-accent"
        >
          {row.isAvailable ? 'Tersedia' : 'Sold Out (Manual)'}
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
            onClick={() => openEditModal(row)}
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
            Menu &amp; Inventory
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Kelola katalog, harga Rupiah, ketersediaan, Coffee Tasting Profile, dan sinkronisasi stok cepat.
          </p>
        </div>
        <Button
          variant="primary"
          leftIcon={<Plus size={17} weight="bold" aria-hidden="true" />}
          onClick={openAddModal}
          className="w-full sm:w-auto"
        >
          Tambah Menu
        </Button>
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
            aria-label="Cari menu atau SKU"
            placeholder="Cari nama menu atau SKU..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-[44px] w-full rounded-control border border-line-strong bg-elevated py-2 pr-3.5 pl-10 text-sm text-ink focus:border-accent"
          />
        </div>

        <div className="w-full sm:w-52">
          <KalaSelect
            ariaLabel="Filter kategori menu"
            value={categoryFilter}
            onChange={(v) => setCategoryFilter(v as 'all' | MenuCategoryId)}
            options={[
              { value: 'all', label: 'Semua Kategori' },
              { value: 'signature', label: 'Signature' },
              { value: 'espresso', label: 'Espresso Based' },
              { value: 'manual-brew', label: 'Manual Brew' },
              { value: 'non-coffee', label: 'Non-Coffee' },
              { value: 'bakery', label: 'Artisan Bakery' },
            ]}
          />
        </div>
      </div>

      <KalaDataTable
        ariaLabel="Tabel inventory menu"
        columns={columns}
        data={filteredItems}
        getRowKey={(m) => m.id}
        emptyTitle="Tidak ada menu yang cocok."
        emptyDescription="Reset filter pencarian atau tambahkan item menu baru."
        emptyAction={
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCategoryFilter('all');
              setQuery('');
            }}
          >
            Reset Filter
          </Button>
        }
      />

      <KalaModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={draft.id ? 'Edit Menu' : 'Tambah Menu Baru'}
        maxWidthClass="max-w-2xl"
        closeLabel="Tutup form menu"
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="menu-crud-form" variant="primary">
              Simpan Menu
            </Button>
          </>
        }
      >
        <form id="menu-crud-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nama Menu"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              error={formErrors.name}
            />
            <Input
              label="SKU"
              value={draft.sku}
              onChange={(e) => setDraft({ ...draft, sku: e.target.value })}
              error={formErrors.sku}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <KalaSelect
              label="Kategori"
              value={draft.categoryId}
              onChange={(val) =>
                setDraft({ ...draft, categoryId: val as MenuCategoryId })
              }
              options={[
                { value: 'signature', label: 'Signature' },
                { value: 'espresso', label: 'Espresso Based' },
                { value: 'manual-brew', label: 'Manual Brew' },
                { value: 'non-coffee', label: 'Non-Coffee' },
                { value: 'bakery', label: 'Artisan Bakery' },
              ]}
            />
            <Input
              type="number"
              label="Harga (IDR)"
              value={draft.price}
              onChange={(e) => setDraft({ ...draft, price: e.target.value })}
              error={formErrors.price}
            />
            <Input
              type="number"
              label="Stok"
              value={draft.stock}
              onChange={(e) => setDraft({ ...draft, stock: e.target.value })}
              error={formErrors.stock}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <KalaSelect
              label="Gambar Aset WebP"
              value={draft.image}
              onChange={(val) => setDraft({ ...draft, image: val })}
              options={IMAGE_OPTIONS}
            />
            <KalaSelect
              label="Preset Varian & Add-ons"
              value={draft.modifierPreset}
              onChange={(val) => setDraft({ ...draft, modifierPreset: val })}
              options={[
                { value: 'milk', label: 'Kopi Susu (Suhu, Gula, Susu, Shot)' },
                { value: 'black', label: 'Kopi Hitam (Suhu, Gula, Shot)' },
                { value: 'signature', label: 'Signature Iced (Gula, Shot)' },
                { value: 'manual', label: 'Manual Brew (Hot/Iced, Gula)' },
                { value: 'matcha', label: 'Matcha (Suhu, Gula, Susu)' },
                { value: 'none', label: 'Tanpa Modifier (Bakery)' },
              ]}
            />
          </div>

          <Textarea
            label="Deskripsi (Bahasa Indonesia)"
            value={draft.descriptionId}
            onChange={(e) =>
              setDraft({ ...draft, descriptionId: e.target.value })
            }
            error={formErrors.descriptionId}
            rows={2}
          />
          <Textarea
            label="Description (English)"
            value={draft.descriptionEn}
            onChange={(e) =>
              setDraft({ ...draft, descriptionEn: e.target.value })
            }
            error={formErrors.descriptionEn}
            rows={2}
          />

          <div className="flex flex-wrap gap-5 pt-1 text-sm">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.isAvailable}
                onChange={(e) =>
                  setDraft({ ...draft, isAvailable: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Tersedia (Aktif)</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.isFeatured}
                onChange={(e) =>
                  setDraft({ ...draft, isFeatured: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Tampilkan di Sorotan Beranda</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={draft.hasTasting}
                onChange={(e) =>
                  setDraft({ ...draft, hasTasting: e.target.checked })
                }
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <span>Sertakan Coffee Tasting Profile</span>
            </label>
          </div>

          {draft.hasTasting && (
            <div className="space-y-3 rounded-card border border-line bg-surface/65 p-4">
              <p className="tabular-mono text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
                Coffee Tasting Profile
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <Input
                  label="Origin"
                  value={draft.origin}
                  onChange={(e) => setDraft({ ...draft, origin: e.target.value })}
                />
                <Input
                  label="Ketinggian"
                  value={draft.altitude}
                  onChange={(e) =>
                    setDraft({ ...draft, altitude: e.target.value })
                  }
                />
                <Input
                  label="Proses"
                  value={draft.process}
                  onChange={(e) =>
                    setDraft({ ...draft, process: e.target.value })
                  }
                />
                <KalaSelect
                  label="Roast Level"
                  value={draft.roastLevel}
                  onChange={(val) =>
                    setDraft({ ...draft, roastLevel: val as RoastLevel })
                  }
                  options={[
                    { value: 'Light', label: 'Light' },
                    { value: 'Medium-Light', label: 'Medium-Light' },
                    { value: 'Medium', label: 'Medium' },
                    { value: 'Medium-Dark', label: 'Medium-Dark' },
                  ]}
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <Input
                  type="number"
                  min={1}
                  max={5}
                  label="Acidity (1-5)"
                  value={draft.acidity}
                  onChange={(e) =>
                    setDraft({ ...draft, acidity: e.target.value })
                  }
                />
                <Input
                  type="number"
                  min={1}
                  max={5}
                  label="Body (1-5)"
                  value={draft.body}
                  onChange={(e) => setDraft({ ...draft, body: e.target.value })}
                />
                <Input
                  type="number"
                  min={1}
                  max={5}
                  label="Sweetness (1-5)"
                  value={draft.sweetness}
                  onChange={(e) =>
                    setDraft({ ...draft, sweetness: e.target.value })
                  }
                />
              </div>
              <Input
                label="Tasting Notes (pisahkan dengan koma)"
                value={draft.notes}
                onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              />
            </div>
          )}
        </form>
      </KalaModal>

      <KalaConfirmModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            deleteItem(deleteTarget.id);
            pushToast({
              tone: 'info',
              title: `Menu ${deleteTarget.name} dihapus`,
            });
          }
        }}
        title="Hapus Item Menu?"
        description={
          deleteTarget
            ? `Menu "${deleteTarget.name}" akan dihapus dari katalog lokal.`
            : ''
        }
        confirmLabel="Hapus Menu"
        destructive
      />
    </div>
  );
}

export const Component = MenuInventoryPage;
export default MenuInventoryPage;
