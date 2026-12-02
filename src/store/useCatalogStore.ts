import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { SEED_MENU } from '@/data/seed';
import { createSafeLocalStorage } from '@/store/storageHelper';
import type { MenuItem } from '@/types/domain';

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
      items: SEED_MENU,
      setItems: (items) => set({ items }),
      upsertItem: (item) =>
        set((state) => {
          const exists = state.items.some((m) => m.id === item.id);
          const nextItems = exists
            ? state.items.map((m) => (m.id === item.id ? item : m))
            : [item, ...state.items];
          return { items: nextItems };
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
      resetCatalog: () => set({ items: SEED_MENU }),
    }),
    {
      name: 'kala-roastery-catalog-v1',
      version: 1,
      storage: createJSONStorage(() => createSafeLocalStorage()),
      merge: (persisted, current) => {
        const p = persisted as Partial<CatalogState> | undefined;
        if (!p || !Array.isArray(p.items)) return current;
        return { ...current, items: p.items };
      },
    },
  ),
);
