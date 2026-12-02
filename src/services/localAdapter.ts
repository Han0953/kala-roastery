import type {
  CatalogService,
  CmsService,
  OperationsService,
  OrderService,
} from '@/services/contracts';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useCmsStore } from '@/store/useCmsStore';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useOrderStore } from '@/store/useOrderStore';

export const localCatalogService: CatalogService = {
  async getMenuItems() {
    return useCatalogStore.getState().items;
  },
  async saveMenuItem(item) {
    useCatalogStore.getState().upsertItem(item);
    return item;
  },
  async deleteMenuItem(id) {
    useCatalogStore.getState().deleteItem(id);
  },
  async restockItem(id, amount) {
    useCatalogStore.getState().restockItem(id, amount);
    return useCatalogStore.getState().items.find((i) => i.id === id) ?? null;
  },
};

export const localOrderService: OrderService = {
  async getOrders() {
    return useOrderStore.getState().orders;
  },
  async createOrder(order) {
    const result = useOrderStore.getState().placeOrder(order.customerName);
    if (!result.ok || !result.order) {
      return { ok: false, error: result.error ?? 'Gagal membuat pesanan' };
    }
    return { ok: true, order: result.order };
  },
  async updateOrderStatus(id, nextStatus) {
    useOrderStore.getState().updateOrderStatus(id, nextStatus);
    return useOrderStore.getState().orders.find((o) => o.id === id) ?? null;
  },
};

export const localOperationsService: OperationsService = {
  async getTables() {
    return useOperationsStore.getState().tables;
  },
  async saveTable(table) {
    useOperationsStore.getState().upsertTable(table);
    return table;
  },
  async deleteTable(id) {
    useOperationsStore.getState().deleteTable(id);
  },
  async getReservations() {
    return useOperationsStore.getState().reservations;
  },
  async createReservation(reservation) {
    return useOperationsStore.getState().createReservation({
      guestName: reservation.guestName,
      guestContact: reservation.guestContact,
      date: reservation.date,
      timeSlot: reservation.timeSlot,
      guestCount: reservation.guestCount,
      area: reservation.area,
      notes: reservation.notes,
    });
  },
  async updateReservationStatus(id, status) {
    useOperationsStore.getState().updateReservationStatus(id, status);
    return (
      useOperationsStore.getState().reservations.find((r) => r.id === id) ?? null
    );
  },
  async getVouchers() {
    return useOperationsStore.getState().vouchers;
  },
  async saveVoucher(voucher) {
    useOperationsStore.getState().upsertVoucher(voucher);
    return voucher;
  },
  async deleteVoucher(id) {
    useOperationsStore.getState().deleteVoucher(id);
  },
};

export const localCmsService: CmsService = {
  async getCmsContent() {
    return useCmsStore.getState().cms;
  },
  async updateCmsContent(next) {
    useCmsStore.getState().updateCms(next, true);
    return next;
  },
};
