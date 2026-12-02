import type { StateStorage } from 'zustand/middleware';

export function createSafeLocalStorage(): StateStorage {
  return {
    getItem: (name: string): string | null => {
      if (typeof window === 'undefined') return null;
      try {
        const raw = window.localStorage.getItem(name);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as unknown;
        if (
          typeof parsed !== 'object' ||
          parsed === null ||
          !('state' in parsed)
        ) {
          window.localStorage.removeItem(name);
          return null;
        }
        return raw;
      } catch {
        try {
          window.localStorage.removeItem(name);
        } catch {
          // ignore storage removal errors
        }
        return null;
      }
    },
    setItem: (name: string, value: string): void => {
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.setItem(name, value);
      } catch {
        // ignore quota errors
      }
    },
    removeItem: (name: string): void => {
      if (typeof window === 'undefined') return;
      try {
        window.localStorage.removeItem(name);
      } catch {
        // ignore removal errors
      }
    },
  };
}

export function createSafeSessionStorage(): StateStorage {
  return {
    getItem: (name: string): string | null => {
      if (typeof window === 'undefined') return null;
      try {
        const raw = window.sessionStorage.getItem(name);
        if (!raw) return null;
        JSON.parse(raw);
        return raw;
      } catch {
        return null;
      }
    },
    setItem: (name: string, value: string): void => {
      if (typeof window === 'undefined') return;
      try {
        window.sessionStorage.setItem(name, value);
      } catch {
        // ignore quota errors
      }
    },
    removeItem: (name: string): void => {
      if (typeof window === 'undefined') return;
      try {
        window.sessionStorage.removeItem(name);
      } catch {
        // ignore removal errors
      }
    },
  };
}
