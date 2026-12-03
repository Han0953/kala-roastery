import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { SEED_ORDERS } from '@/data/seed';
import { generateOrderCode } from '@/lib/format';
import {
  applyOrderCancellationRestore,
  applyOrderStockDeduction,
  calculateItemUnitPrice,
  calculateOrderTotals,
  evaluateVoucher,
  validateCartStock,
} from '@/lib/stock';
import { createSimulatedPaymentProof } from '@/lib/payment';
import { createSafeLocalStorage } from '@/store/storageHelper';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useCmsStore } from '@/store/useCmsStore';
import { useOperationsStore } from '@/store/useOperationsStore';
import type {
  CartItem,
  MenuItem,
  Order,
  OrderItem,
  OrderStatus,
  OrderType,
  PaymentProof,
  PaymentStatus,
  SelectedModifier,
} from '@/types/domain';

export interface PlaceOrderResult {
  ok: boolean;
  order?: Order;
  error?: string;
}

export interface OrderState {
  cart: CartItem[];
  orderType: OrderType;
  tableCode: string;
  pickupTime: string;
  voucherCode: string;
  orders: Order[];
  addToCart: (params: {
    menuItem: MenuItem;
    modifiers: SelectedModifier[];
    quantity: number;
    note?: string;
  }) => { ok: boolean; reason?: 'sold-out' | 'exceeds-stock' };
  updateCartQuantity: (cartItemId: string, nextQty: number) => void;
  removeCartItem: (cartItemId: string) => void;
  clearCart: () => void;
  setOrderType: (mode: OrderType) => void;
  setTableCode: (code: string) => void;
  lockTableFromQr: (code: string) => void;
  setPickupTime: (slot: string) => void;
  setVoucherCode: (code: string) => void;
  placeOrder: (
    customerName: string,
    payment?: { proof?: PaymentProof; paymentStatus?: PaymentStatus },
  ) => PlaceOrderResult;
  updateOrderStatus: (orderId: string, nextStatus: OrderStatus) => {
    updated: boolean;
    restoredStock: boolean;
  };
  updateOrderPaymentStatus: (
    orderId: string,
    nextPaymentStatus: PaymentStatus,
  ) => void;
  resetOrders: () => void;
}

function buildCartItemKey(
  menuItemId: string,
  modifiers: SelectedModifier[],
  note?: string,
): string {
  const modKey = [...modifiers]
    .map((m) => `${m.groupId}:${m.optionId}`)
    .sort()
    .join('|');
  return `${menuItemId}::${modKey}::${(note ?? '').trim()}`;
}

export const useOrderStore = create<OrderState>()(
  persist(
    (set, get) => ({
      cart: [],
      orderType: 'dine-in',
      tableCode: 'IN-01',
      pickupTime: 'ASAP',
      voucherCode: '',
      orders: SEED_ORDERS,

      addToCart: ({ menuItem, modifiers, quantity, note }) => {
        const catalogItem =
          useCatalogStore.getState().items.find((i) => i.id === menuItem.id) ??
          menuItem;
        if (!catalogItem.isAvailable || catalogItem.stock <= 0) {
          return { ok: false, reason: 'sold-out' };
        }

        const existingTotalForMenu = get()
          .cart.filter((c) => c.menuItemId === catalogItem.id)
          .reduce((sum, c) => sum + c.quantity, 0);

        if (existingTotalForMenu + quantity > catalogItem.stock) {
          return { ok: false, reason: 'exceeds-stock' };
        }

        const cartItemId = buildCartItemKey(catalogItem.id, modifiers, note);
        const unitFinalPrice = calculateItemUnitPrice(
          catalogItem.price,
          modifiers,
        );

        set((state) => {
          const existing = state.cart.find((c) => c.cartItemId === cartItemId);
          if (existing) {
            return {
              cart: state.cart.map((c) =>
                c.cartItemId === cartItemId
                  ? { ...c, quantity: c.quantity + quantity }
                  : c,
              ),
            };
          }
          const nextItem: CartItem = {
            cartItemId,
            menuItemId: catalogItem.id,
            menuName: catalogItem.name,
            image: catalogItem.image,
            unitBasePrice: catalogItem.price,
            modifiers,
            unitFinalPrice,
            quantity,
            note: note?.trim() || undefined,
          };
          return { cart: [...state.cart, nextItem] };
        });

        return { ok: true };
      },

      updateCartQuantity: (cartItemId, nextQty) => {
        if (nextQty <= 0) {
          get().removeCartItem(cartItemId);
          return;
        }
        const target = get().cart.find((c) => c.cartItemId === cartItemId);
        if (!target) return;

        const catalogItem = useCatalogStore
          .getState()
          .items.find((i) => i.id === target.menuItemId);
        const maxAvailable = catalogItem?.stock ?? target.quantity;
        const otherQty = get()
          .cart.filter(
            (c) =>
              c.menuItemId === target.menuItemId && c.cartItemId !== cartItemId,
          )
          .reduce((sum, c) => sum + c.quantity, 0);

        const clamped = Math.min(nextQty, Math.max(1, maxAvailable - otherQty));
        set((state) => ({
          cart: state.cart.map((c) =>
            c.cartItemId === cartItemId ? { ...c, quantity: clamped } : c,
          ),
        }));
      },

      removeCartItem: (cartItemId) =>
        set((state) => ({
          cart: state.cart.filter((c) => c.cartItemId !== cartItemId),
        })),

      clearCart: () => set({ cart: [], voucherCode: '' }),

      setOrderType: (orderType) => set({ orderType }),
      setTableCode: (tableCode) => set({ tableCode }),
      lockTableFromQr: (tableCode) =>
        set({ orderType: 'dine-in', tableCode }),
      setPickupTime: (pickupTime) => set({ pickupTime }),
      setVoucherCode: (voucherCode) => set({ voucherCode: voucherCode.toUpperCase() }),

      placeOrder: (customerName, payment) => {
        const state = get();
        if (state.cart.length === 0) {
          return { ok: false, error: 'Keranjang masih kosong.' };
        }

        const catalog = useCatalogStore.getState().items;
        const stockCheck = validateCartStock(state.cart, catalog);
        if (!stockCheck.ok) {
          const firstFail = stockCheck.failures[0];
          return {
            ok: false,
            error: firstFail
              ? `Stok ${firstFail.menuName} tersisa ${firstFail.available} porsi.`
              : 'Stok menu tidak mencukupi.',
          };
        }

        const vouchers = useOperationsStore.getState().vouchers;
        const cms = useCmsStore.getState().cms;
        const rawSubtotal = state.cart.reduce(
          (sum, c) => sum + c.unitFinalPrice * c.quantity,
          0,
        );
        const voucherEval = evaluateVoucher(
          state.voucherCode,
          rawSubtotal,
          vouchers,
        );
        const totals = calculateOrderTotals(
          state.cart,
          voucherEval,
          cms.taxRatePercent,
        );

        const nowIso = new Date().toISOString();
        const orderItems: OrderItem[] = state.cart.map((c, idx) => ({
          id: `oi-${Date.now()}-${idx}`,
          menuItemId: c.menuItemId,
          menuName: c.menuName,
          unitBasePrice: c.unitBasePrice,
          modifiers: c.modifiers,
          unitFinalPrice: c.unitFinalPrice,
          quantity: c.quantity,
          lineTotal: c.unitFinalPrice * c.quantity,
          note: c.note,
        }));

        const resolvedProof =
          payment?.proof ??
          createSimulatedPaymentProof({
            amount: totals.totalAmount,
            payerName: customerName.trim(),
            channel: 'QRIS',
            paidAt: nowIso,
          });

        const order: Order = {
          id: `ord-${Date.now()}`,
          orderCode: generateOrderCode(),
          customerName: customerName.trim(),
          orderType: state.orderType,
          tableCode: state.orderType === 'dine-in' ? state.tableCode : undefined,
          pickupTime: state.orderType === 'takeaway' ? state.pickupTime : undefined,
          items: orderItems,
          subtotal: totals.subtotal,
          voucherCode: voucherEval.valid
            ? state.voucherCode.trim().toUpperCase()
            : undefined,
          discountAmount: totals.discountAmount,
          taxAmount: totals.taxAmount,
          totalAmount: totals.totalAmount,
          status: 'pending',
          paymentMethod: 'qris',
          paymentStatus: payment?.paymentStatus ?? 'paid',
          paymentProof: resolvedProof,
          stockDeducted: true,
          stockRestored: false,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        const nextCatalog = applyOrderStockDeduction(catalog, orderItems, nowIso);
        useCatalogStore.getState().setItems(nextCatalog);

        set((prev) => ({
          orders: [order, ...prev.orders],
          cart: [],
          voucherCode: '',
        }));

        return { ok: true, order };
      },

      updateOrderPaymentStatus: (orderId, nextPaymentStatus) => {
        const nowIso = new Date().toISOString();
        set((prev) => ({
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? { ...o, paymentStatus: nextPaymentStatus, updatedAt: nowIso }
              : o,
          ),
        }));
      },

      updateOrderStatus: (orderId, nextStatus) => {
        const currentOrder = get().orders.find((o) => o.id === orderId);
        if (!currentOrder) {
          return { updated: false, restoredStock: false };
        }
        if (currentOrder.status === 'cancelled') {
          return { updated: false, restoredStock: false };
        }

        const nowIso = new Date().toISOString();

        if (nextStatus === 'cancelled') {
          const catalog = useCatalogStore.getState().items;
          const { nextCatalog, nextOrder, restored } =
            applyOrderCancellationRestore(catalog, currentOrder, nowIso);

          if (restored) {
            useCatalogStore.getState().setItems(nextCatalog);
          }

          set((prev) => ({
            orders: prev.orders.map((o) => (o.id === orderId ? nextOrder : o)),
          }));
          return { updated: true, restoredStock: restored };
        }

        set((prev) => ({
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? { ...o, status: nextStatus, updatedAt: nowIso }
              : o,
          ),
        }));
        return { updated: true, restoredStock: false };
      },

      resetOrders: () =>
        set({
          cart: [],
          orderType: 'dine-in',
          tableCode: 'IN-01',
          pickupTime: 'ASAP',
          voucherCode: '',
          orders: SEED_ORDERS,
        }),
    }),
    {
      name: 'kala-roastery-orders-v1',
      version: 1,
      storage: createJSONStorage(() => createSafeLocalStorage()),
      merge: (persisted, current) => {
        const p = persisted as Partial<OrderState> | undefined;
        if (!p || !Array.isArray(p.orders)) return current;
        return {
          ...current,
          cart: Array.isArray(p.cart) ? p.cart : [],
          orderType: p.orderType === 'takeaway' ? 'takeaway' : 'dine-in',
          tableCode: typeof p.tableCode === 'string' ? p.tableCode : 'IN-01',
          pickupTime: typeof p.pickupTime === 'string' ? p.pickupTime : 'ASAP',
          voucherCode: typeof p.voucherCode === 'string' ? p.voucherCode : '',
          orders: p.orders,
        };
      },
    },
  ),
);
