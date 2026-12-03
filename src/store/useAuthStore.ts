import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createSafeSessionStorage } from '@/store/storageHelper';

export interface AuthState {
  isAuthenticated: boolean;
  adminUsername: string | null;
  failedAttempts: number;
  cooldownUntil: number;
  login: (credentials: { username: string; password: string }) => {
    ok: boolean;
    reason?: 'cooldown' | 'invalid-credentials';
    retryAfterSeconds?: number;
  };
  logout: () => void;
}

export function getConfiguredAdminCredentials(): {
  username: string;
  password: string;
} {
  const rawUser = import.meta.env.VITE_ADMIN_USERNAME;
  const rawPass = import.meta.env.VITE_ADMIN_PASSWORD;
  const rawFallbackKey = import.meta.env.VITE_ADMIN_ACCESS_KEY;

  const username =
    typeof rawUser === 'string' && rawUser.trim().length > 0
      ? rawUser.trim()
      : 'admin';

  const password =
    typeof rawPass === 'string' && rawPass.trim().length > 0
      ? rawPass.trim()
      : typeof rawFallbackKey === 'string' && rawFallbackKey.trim().length > 0
        ? rawFallbackKey.trim()
        : 'kala-admin-2026';

  return { username, password };
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      adminUsername: null,
      failedAttempts: 0,
      cooldownUntil: 0,

      login: ({ username, password }) => {
        const expected = getConfiguredAdminCredentials();
        const now = Date.now();
        const state = get();

        if (state.cooldownUntil > now) {
          return {
            ok: false,
            reason: 'cooldown',
            retryAfterSeconds: Math.ceil((state.cooldownUntil - now) / 1000),
          };
        }

        if (
          username.trim().toLowerCase() === expected.username.toLowerCase() &&
          password.trim() === expected.password
        ) {
          set({
            isAuthenticated: true,
            adminUsername: expected.username,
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
          reason: shouldCooldown ? 'cooldown' : 'invalid-credentials',
          retryAfterSeconds: shouldCooldown ? 2 : undefined,
        };
      },

      logout: () => set({ isAuthenticated: false, adminUsername: null }),
    }),
    {
      name: 'kala-roastery-admin-session',
      version: 2,
      storage: createJSONStorage(() => createSafeSessionStorage()),
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        adminUsername: state.adminUsername,
      }),
    },
  ),
);
