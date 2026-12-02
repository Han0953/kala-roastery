import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createSafeLocalStorage } from '@/store/storageHelper';
import type { Language, ToastMessage } from '@/types/domain';

export interface UiState {
  lang: Language;
  isCartOpen: boolean;
  isMobileMenuOpen: boolean;
  toasts: ToastMessage[];
  setLang: (lang: Language) => void;
  setCartOpen: (open: boolean) => void;
  setMobileMenuOpen: (open: boolean) => void;
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      lang: 'id',
      isCartOpen: false,
      isMobileMenuOpen: false,
      toasts: [],

      setLang: (lang) => {
        if (typeof document !== 'undefined') {
          document.documentElement.setAttribute('lang', lang);
        }
        set({ lang });
      },

      setCartOpen: (isCartOpen) => set({ isCartOpen }),
      setMobileMenuOpen: (isMobileMenuOpen) => set({ isMobileMenuOpen }),

      pushToast: (toast) => {
        const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        set((state) => ({
          toasts: [...state.toasts.slice(-3), { ...toast, id }],
        }));
        if (typeof window !== 'undefined') {
          window.setTimeout(() => {
            get().dismissToast(id);
          }, 4200);
        }
      },

      dismissToast: (id) =>
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        })),
    }),
    {
      name: 'kala-roastery-ui-v1',
      version: 1,
      storage: createJSONStorage(() => createSafeLocalStorage()),
      partialize: (state) => ({ lang: state.lang }),
      merge: (persisted, current) => {
        const p = persisted as Partial<UiState> | undefined;
        const lang = p?.lang === 'en' ? 'en' : 'id';
        return { ...current, lang };
      },
    },
  ),
);
