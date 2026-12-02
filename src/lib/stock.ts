import type {
  CartItem,
  MenuItem,
  Order,
  SelectedModifier,
  Voucher,
} from '@/types/domain';

export function calculateItemUnitPrice(
  unitBasePrice: number,
  modifiers: SelectedModifier[],
): number {
  const deltaSum = modifiers.reduce((sum, mod) => sum + mod.priceDelta, 0);
  return Math.max(0, unitBasePrice + deltaSum);
}

export interface VoucherEvaluation {
  valid: boolean;
  discountAmount: number;
  reason?: 'empty' | 'not-found' | 'inactive' | 'min-subtotal';
  minSubtotal?: number;
}

export function evaluateVoucher(
  codeInput: string | undefined,
  subtotal: number,
  vouchers: Voucher[],
): VoucherEvaluation {
  const normalized = (codeInput ?? '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, discountAmount: 0, reason: 'empty' };
  }

  const voucher = vouchers.find((v) => v.code.toUpperCase() === normalized);
  if (!voucher) {
    return { valid: false, discountAmount: 0, reason: 'not-found' };
  }

  if (!voucher.isActive) {
    return { valid: false, discountAmount: 0, reason: 'inactive' };
  }

  if (subtotal < voucher.minSubtotal) {
    return {
      valid: false,
      discountAmount: 0,
      reason: 'min-subtotal',
      minSubtotal: voucher.minSubtotal,
    };
  }

  let discount =
    voucher.discountType === 'percent'
      ? Math.round((subtotal * voucher.discountValue) / 100)
      : voucher.discountValue;

  if (voucher.discountType === 'percent' && voucher.maxDiscount !== undefined) {
    discount = Math.min(discount, voucher.maxDiscount);
  }

  discount = Math.max(0, Math.min(discount, subtotal));

  return { valid: true, discountAmount: discount };
}

export function calculateOrderTotals(
  items: CartItem[],
  voucher: VoucherEvaluation,
  taxRatePercent: number,
): {
  subtotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
} {
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitFinalPrice * item.quantity,
    0,
  );
  const discountAmount = voucher.valid
    ? Math.min(voucher.discountAmount, subtotal)
    : 0;
  const taxable = Math.max(0, subtotal - discountAmount);
  const safeRate = Math.max(0, taxRatePercent);
  const taxAmount = Math.round((taxable * safeRate) / 100);
  const totalAmount = taxable + taxAmount;
  return { subtotal, discountAmount, taxAmount, totalAmount };
}

export interface StockValidationResult {
  ok: boolean;
  failures: Array<{
    menuItemId: string;
    menuName: string;
    requested: number;
    available: number;
  }>;
}

export function validateCartStock(
  cartItems: CartItem[],
  catalog: MenuItem[],
): StockValidationResult {
  const requestedByItem = new Map<
    string,
    { menuName: string; quantity: number }
  >();

  for (const item of cartItems) {
    const prev = requestedByItem.get(item.menuItemId);
    if (prev) {
      prev.quantity += item.quantity;
    } else {
      requestedByItem.set(item.menuItemId, {
        menuName: item.menuName,
        quantity: item.quantity,
      });
    }
  }

  const failures: StockValidationResult['failures'] = [];
  for (const [menuItemId, req] of requestedByItem.entries()) {
    const found = catalog.find((m) => m.id === menuItemId);
    const available = found && found.isAvailable ? found.stock : 0;
    if (!found || !found.isAvailable || req.quantity > available) {
      failures.push({
        menuItemId,
        menuName: found?.name ?? req.menuName,
        requested: req.quantity,
        available,
      });
    }
  }

  return { ok: failures.length === 0, failures };
}

export function applyOrderStockDeduction(
  catalog: MenuItem[],
  orderItems: Array<{ menuItemId: string; quantity: number }>,
  nowIso: string = new Date().toISOString(),
): MenuItem[] {
  const deductMap = new Map<string, number>();
  for (const item of orderItems) {
    deductMap.set(
      item.menuItemId,
      (deductMap.get(item.menuItemId) ?? 0) + item.quantity,
    );
  }

  return catalog.map((item) => {
    const qty = deductMap.get(item.id);
    if (!qty) return item;
    const nextStock = Math.max(0, item.stock - qty);
    return {
      ...item,
      stock: nextStock,
      updatedAt: nowIso,
    };
  });
}

export function applyOrderCancellationRestore(
  catalog: MenuItem[],
  order: Order,
  nowIso: string = new Date().toISOString(),
): { nextCatalog: MenuItem[]; nextOrder: Order; restored: boolean } {
  if (!order.stockDeducted || order.stockRestored) {
    return {
      nextCatalog: catalog,
      nextOrder: {
        ...order,
        status: 'cancelled',
        updatedAt: nowIso,
      },
      restored: false,
    };
  }

  const restoreMap = new Map<string, number>();
  for (const item of order.items) {
    restoreMap.set(
      item.menuItemId,
      (restoreMap.get(item.menuItemId) ?? 0) + item.quantity,
    );
  }

  const nextCatalog = catalog.map((item) => {
    const qty = restoreMap.get(item.id);
    if (!qty) return item;
    return {
      ...item,
      stock: item.stock + qty,
      updatedAt: nowIso,
    };
  });

  const nextOrder: Order = {
    ...order,
    status: 'cancelled',
    stockRestored: true,
    updatedAt: nowIso,
  };

  return { nextCatalog, nextOrder, restored: true };
}
