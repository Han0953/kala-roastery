import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { SEED_CMS } from '@/data/seed';
import { createSafeLocalStorage } from '@/store/storageHelper';
import type { CmsContent, ColorMode, ThemePreset } from '@/types/domain';

let transitionTimer: number | undefined;

export function applyThemeToDocument(
  theme: ThemePreset,
  colorMode: ColorMode,
  withTransition: boolean,
): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;

  if (withTransition) {
    root.classList.add('theme-transitioning');
    if (transitionTimer !== undefined) {
      window.clearTimeout(transitionTimer);
    }
    transitionTimer = window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
      transitionTimer = undefined;
    }, 850);
  }

  root.setAttribute('data-theme', theme);
  if (colorMode === 'dark') {
    root.classList.add('dark');
    root.style.colorScheme = 'dark';
  } else {
    root.classList.remove('dark');
    root.style.colorScheme = 'light';
  }
}

export interface CmsState {
  cms: CmsContent;
  visitorTheme: ThemePreset | null;
  visitorColorMode: ColorMode | null;
  getEffectiveTheme: () => ThemePreset;
  getEffectiveColorMode: () => ColorMode;
  setVisitorTheme: (theme: ThemePreset) => void;
  setVisitorColorMode: (mode: ColorMode) => void;
  toggleColorMode: () => void;
  updateCms: (next: CmsContent, applyToPreview?: boolean) => void;
  resetCms: () => void;
}

export const useCmsStore = create<CmsState>()(
  persist(
    (set, get) => ({
      cms: SEED_CMS,
      visitorTheme: null,
      visitorColorMode: null,

      getEffectiveTheme: () => get().visitorTheme ?? get().cms.defaultTheme,
      getEffectiveColorMode: () =>
        get().visitorColorMode ?? get().cms.defaultColorMode,

      setVisitorTheme: (theme) => {
        const mode = get().getEffectiveColorMode();
        applyThemeToDocument(theme, mode, true);
        set({ visitorTheme: theme });
      },

      setVisitorColorMode: (mode) => {
        const theme = get().getEffectiveTheme();
        applyThemeToDocument(theme, mode, true);
        set({ visitorColorMode: mode });
      },

      toggleColorMode: () => {
        const currentMode = get().getEffectiveColorMode();
        const nextMode: ColorMode = currentMode === 'light' ? 'dark' : 'light';
        get().setVisitorColorMode(nextMode);
      },

      updateCms: (next, applyToPreview = true) => {
        if (applyToPreview) {
          applyThemeToDocument(next.defaultTheme, next.defaultColorMode, true);
          set({
            cms: next,
            visitorTheme: null,
            visitorColorMode: null,
          });
        } else {
          set({ cms: next });
        }
      },

      resetCms: () => {
        applyThemeToDocument(
          SEED_CMS.defaultTheme,
          SEED_CMS.defaultColorMode,
          true,
        );
        set({
          cms: SEED_CMS,
          visitorTheme: null,
          visitorColorMode: null,
        });
      },
    }),
    {
      name: 'kala-roastery-cms-v1',
      version: 1,
      storage: createJSONStorage(() => createSafeLocalStorage()),
      merge: (persisted, current) => {
        const p = persisted as Partial<CmsState> | undefined;
        if (!p || !p.cms || typeof p.cms.brandName !== 'string') {
          return current;
        }
        return {
          ...current,
          cms: { ...SEED_CMS, ...p.cms },
          visitorTheme:
            p.visitorTheme === 'artisan' || p.visitorTheme === 'lab'
              ? p.visitorTheme
              : null,
          visitorColorMode:
            p.visitorColorMode === 'light' || p.visitorColorMode === 'dark'
              ? p.visitorColorMode
              : null,
        };
      },
    },
  ),
);
