import { useEffect } from 'react';
import { useAdminNotificationStore } from '@/store/useAdminNotificationStore';
import { useCatalogStore } from '@/store/useCatalogStore';
import { applyThemeToDocument, useCmsStore } from '@/store/useCmsStore';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';

export function useCrossTabSync(): void {
  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (!event.key || !event.key.startsWith('kala-roastery-')) return;

      if (event.key === 'kala-roastery-catalog-v1') {
        void useCatalogStore.persist.rehydrate();
      } else if (event.key === 'kala-roastery-orders-v1') {
        void useOrderStore.persist.rehydrate();
      } else if (event.key === 'kala-roastery-operations-v1') {
        void useOperationsStore.persist.rehydrate();
      } else if (event.key === 'kala-roastery-cms-v1') {
        void Promise.resolve(useCmsStore.persist.rehydrate()).then(() => {
          const state = useCmsStore.getState();
          applyThemeToDocument(
            state.getEffectiveTheme(),
            state.getEffectiveColorMode(),
            true,
          );
        });
      } else if (event.key === 'kala-roastery-ui-v1') {
        void Promise.resolve(useUiStore.persist.rehydrate()).then(() => {
          const lang = useUiStore.getState().lang;
          document.documentElement.setAttribute('lang', lang);
        });
      } else if (event.key === 'kala-roastery-admin-notif-v1') {
        void useAdminNotificationStore.persist.rehydrate();
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);
}
