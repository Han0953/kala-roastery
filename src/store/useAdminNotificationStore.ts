import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createSafeLocalStorage } from '@/store/storageHelper';

export interface AdminNotificationState {
  readIds: string[];
  markRead: (id: string) => void;
  markAllRead: (ids: string[]) => void;
  clearRead: () => void;
}

export const useAdminNotificationStore = create<AdminNotificationState>()(
  persist(
    (set) => ({
      readIds: [],
      markRead: (id) =>
        set((state) =>
          state.readIds.includes(id)
            ? state
            : { readIds: [...state.readIds.slice(-200), id] },
        ),
      markAllRead: (ids) =>
        set((state) => {
          const merged = new Set([...state.readIds, ...ids]);
          return { readIds: Array.from(merged).slice(-240) };
        }),
      clearRead: () => set({ readIds: [] }),
    }),
    {
      name: 'kala-roastery-admin-notif-v1',
      version: 1,
      storage: createJSONStorage(() => createSafeLocalStorage()),
      merge: (persisted, current) => {
        const p = persisted as Partial<AdminNotificationState> | undefined;
        if (!p || !Array.isArray(p.readIds)) return current;
        return {
          ...current,
          readIds: p.readIds.filter((x): x is string => typeof x === 'string'),
        };
      },
    },
  ),
);
