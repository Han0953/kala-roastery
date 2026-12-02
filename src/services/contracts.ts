import type {
  CafeTable,
  CmsContent,
  MenuItem,
  Order,
  OrderStatus,
  Reservation,
  ReservationStatus,
  Voucher,
} from '@/types/domain';

export interface CatalogService {
  getMenuItems(): Promise<MenuItem[]>;
  saveMenuItem(item: MenuItem): Promise<MenuItem>;
  deleteMenuItem(id: string): Promise<void>;
  restockItem(id: string, amount: number): Promise<MenuItem | null>;
}

export interface OrderService {
  getOrders(): Promise<Order[]>;
  createOrder(order: Order): Promise<{ ok: true; order: Order } | { ok: false; error: string }>;
  updateOrderStatus(id: string, nextStatus: OrderStatus): Promise<Order | null>;
}

export interface OperationsService {
  getTables(): Promise<CafeTable[]>;
  saveTable(table: CafeTable): Promise<CafeTable>;
  deleteTable(id: string): Promise<void>;
  getReservations(): Promise<Reservation[]>;
  createReservation(reservation: Reservation): Promise<Reservation>;
  updateReservationStatus(id: string, status: ReservationStatus): Promise<Reservation | null>;
  getVouchers(): Promise<Voucher[]>;
  saveVoucher(voucher: Voucher): Promise<Voucher>;
  deleteVoucher(id: string): Promise<void>;
}

export interface CmsService {
  getCmsContent(): Promise<CmsContent>;
  updateCmsContent(next: CmsContent): Promise<CmsContent>;
}
