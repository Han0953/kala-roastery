import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { SEED_MENU } from '@/data/seed';
import { createSafeLocalStorage } from '@/store/storageHelper';
import type { MenuCategoryId, MenuItem } from '@/types/domain';

const CATEGORY_RANK: Record<MenuCategoryId, number> = {
  signature: 0,
  espresso: 1,
  'manual-brew': 2,
  'non-coffee': 3,
  bakery: 4,
};

function sortCatalogItems(items: readonly MenuItem[]): MenuItem[] {
  return [...items].sort((a, b) => {
    const catDiff = CATEGORY_RANK[a.categoryId] - CATEGORY_RANK[b.categoryId];
    if (catDiff !== 0) return catDiff;
    return a.sku.localeCompare(b.sku, undefined, {
      numeric: true,
      sensitivity: 'base',
    });
  });
}

export interface CatalogState {
  items: MenuItem[];
  setItems: (items: MenuItem[]) => void;
  upsertItem: (item: MenuItem) => void;
  deleteItem: (id: string) => void;
  restockItem: (id: string, delta: number) => void;
  toggleAvailability: (id: string) => void;
  resetCatalog: () => void;
}

export const useCatalogStore = create<CatalogState>()(
  persist(
    (set) => ({
      items: sortCatalogItems(SEED_MENU),
      setItems: (items) => set({ items: sortCatalogItems(items) }),
      upsertItem: (item) =>
        set((state) => {
          const exists = state.items.some((m) => m.id === item.id);
          const nextItems = exists
            ? state.items.map((m) => (m.id === item.id ? item : m))
            : [...state.items, item];
          return { items: sortCatalogItems(nextItems) };
        }),
      deleteItem: (id) =>
        set((state) => ({
          items: state.items.filter((m) => m.id !== id),
        })),
      restockItem: (id, delta) =>
        set((state) => ({
          items: state.items.map((m) =>
            m.id === id
              ? {
                  ...m,
                  stock: Math.max(0, m.stock + delta),
                  isAvailable: m.stock + delta > 0 ? true : m.isAvailable,
                  updatedAt: new Date().toISOString(),
                }
              : m,
          ),
        })),
      toggleAvailability: (id) =>
        set((state) => ({
          items: state.items.map((m) =>
            m.id === id
              ? {
                  ...m,
                  isAvailable: !m.isAvailable,
                  updatedAt: new Date().toISOString(),
                }
              : m,
          ),
        })),
      resetCatalog: () => set({ items: sortCatalogItems(SEED_MENU) }),
    }),
    {
      name: 'kala-roastery-catalog-v1',
      version: 1,
      storage: createJSONStorage(() => createSafeLocalStorage()),
      merge: (persisted, current) => {
        const p = persisted as Partial<CatalogState> | undefined;
        if (!p || !Array.isArray(p.items)) return current;
        return { ...current, items: sortCatalogItems(p.items) };
      },
    },
  ),
);
