import { useAdminNotificationStore } from '@/store/useAdminNotificationStore';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useCmsStore } from '@/store/useCmsStore';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';

export function resetAllDemoData(): void {
  if (typeof window !== 'undefined') {
    const keys = [
      'kala-roastery-catalog-v1',
      'kala-roastery-orders-v1',
      'kala-roastery-operations-v1',
      'kala-roastery-cms-v1',
      'kala-roastery-admin-notif-v1',
    ];
    for (const key of keys) {
      window.localStorage.removeItem(key);
    }
  }

  useCatalogStore.getState().resetCatalog();
  useOrderStore.getState().resetOrders();
  useOperationsStore.getState().resetOperations();
  useCmsStore.getState().resetCms();
  useAdminNotificationStore.getState().clearRead();
  useUiStore.getState().setLang('id');
}
