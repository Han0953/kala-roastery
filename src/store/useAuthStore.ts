import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createSafeSessionStorage } from '@/store/storageHelper';

export interface AuthState {
  isAuthenticated: boolean;
  failedAttempts: number;
  cooldownUntil: number;
  loginWithKey: (inputKey: string) => {
    ok: boolean;
    reason?: 'env-missing' | 'cooldown' | 'invalid-key';
    retryAfterSeconds?: number;
  };
  logout: () => void;
}

export function getConfiguredAdminKey(): string {
  const raw = import.meta.env.VITE_ADMIN_ACCESS_KEY;
  return typeof raw === 'string' ? raw.trim() : '';
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      failedAttempts: 0,
      cooldownUntil: 0,

      loginWithKey: (inputKey) => {
        const expected = getConfiguredAdminKey();
        if (!expected) {
          return { ok: false, reason: 'env-missing' };
        }

        const now = Date.now();
        const state = get();
        if (state.cooldownUntil > now) {
          return {
            ok: false,
            reason: 'cooldown',
            retryAfterSeconds: Math.ceil((state.cooldownUntil - now) / 1000),
          };
        }

        if (inputKey.trim() === expected) {
          set({
            isAuthenticated: true,
            failedAttempts: 0,
            cooldownUntil: 0,
          });
          return { ok: true };
        }

        const nextAttempts = state.failedAttempts + 1;
        const shouldCooldown = nextAttempts >= 5;
        set({
          failedAttempts: shouldCooldown ? 0 : nextAttempts,
          cooldownUntil: shouldCooldown ? now + 2000 : 0,
        });

        return {
          ok: false,
          reason: shouldCooldown ? 'cooldown' : 'invalid-key',
          retryAfterSeconds: shouldCooldown ? 2 : undefined,
        };
      },

      logout: () => set({ isAuthenticated: false }),
    }),
    {
      name: 'kala-roastery-admin-session',
      version: 1,
      storage: createJSONStorage(() => createSafeSessionStorage()),
      partialize: (state) => ({ isAuthenticated: state.isAuthenticated }),
    },
  ),
);
