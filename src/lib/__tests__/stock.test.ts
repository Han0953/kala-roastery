import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { SEED_CMS, SEED_MENU, SEED_VOUCHERS } from '@/data/seed';
import { formatIDR } from '@/lib/format';
import {
  applyOrderCancellationRestore,
  applyOrderStockDeduction,
  calculateItemUnitPrice,
  calculateOrderTotals,
  evaluateVoucher,
  validateCartStock,
} from '@/lib/stock';
import { isValidTableCodeFormat, safeParsePersistedJson } from '@/lib/validation';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useOrderStore } from '@/store/useOrderStore';
import type { CartItem, Order } from '@/types/domain';

describe('KALA ROASTERY Domain Logic & Stock Sync', () => {
  it('1. menghitung harga satuan item dengan modifier Oat Milk dan Extra Shot serta formatIDR', () => {
    const basePrice = 38000;
    const unitPrice = calculateItemUnitPrice(basePrice, [
      { groupId: 'milk', optionId: 'oat-milk', label: 'Oat Milk', priceDelta: 10000 },
      { groupId: 'addon', optionId: 'extra-shot', label: 'Extra Shot', priceDelta: 8000 },
    ]);

    expect(unitPrice).toBe(56000);
    expect(formatIDR(unitPrice)).toBe('Rp 56.000');
  });

  it('2. memvalidasi voucher persentase NGOPIPAGI (plafon maxDiscount) dan nominal KALAFIRST', () => {
    // 15% dari 200.000 = 30.000 -> terpotong plafon maxDiscount 25.000
    const percentRes = evaluateVoucher('ngopipagi', 200000, SEED_VOUCHERS);
    expect(percentRes.valid).toBe(true);
    expect(percentRes.discountAmount).toBe(25000);

    // Di bawah minSubtotal 50.000 -> gagal
    const belowMin = evaluateVoucher('NGOPIPAGI', 40000, SEED_VOUCHERS);
    expect(belowMin.valid).toBe(false);
    expect(belowMin.reason).toBe('min-subtotal');

    // Nominal tetap KALAFIRST
    const fixedRes = evaluateVoucher('KALAFIRST', 45000, SEED_VOUCHERS);
    expect(fixedRes.valid).toBe(true);
    expect(fixedRes.discountAmount).toBe(10000);

    const totals = calculateOrderTotals(
      [
        {
          cartItemId: 'c1',
          menuItemId: 'menu-cafe-latte',
          menuName: 'Cafe Latte',
          image: '/images/menu-espresso-latte.webp',
          unitBasePrice: 38000,
          modifiers: [],
          unitFinalPrice: 45000,
          quantity: 1,
        },
      ],
      fixedRes,
      SEED_CMS.taxRatePercent,
    );
    expect(totals.subtotal).toBe(45000);
    expect(totals.discountAmount).toBe(10000);
    expect(totals.taxAmount).toBe(3500);
    expect(totals.totalAmount).toBe(38500);
  });

  it('3. memotong stok saat checkout hingga 0 dan menolak kuantitas melebihi stok tersisa', () => {
    const croissant = SEED_MENU.find((m) => m.id === 'menu-butter-croissant')!;
    expect(croissant.stock).toBe(3);

    const overCart: CartItem[] = [
      {
        cartItemId: 'c-over',
        menuItemId: croissant.id,
        menuName: croissant.name,
        image: croissant.image,
        unitBasePrice: croissant.price,
        modifiers: [],
        unitFinalPrice: croissant.price,
        quantity: 4,
      },
    ];
    const invalidCheck = validateCartStock(overCart, SEED_MENU);
    expect(invalidCheck.ok).toBe(false);
    expect(invalidCheck.failures[0]?.available).toBe(3);

    const exactCart: CartItem[] = [
      { ...overCart[0]!, quantity: 3 },
    ];
    expect(validateCartStock(exactCart, SEED_MENU).ok).toBe(true);

    const nextCatalog = applyOrderStockDeduction(SEED_MENU, [
      { menuItemId: croissant.id, quantity: 3 },
    ]);
    const updatedCroissant = nextCatalog.find((m) => m.id === croissant.id)!;
    expect(updatedCroissant.stock).toBe(0);
  });

  it('4. mengembalikan stok otomatis saat pesanan dibatalkan dan menjamin idempotensi (anti double-restore)', () => {
    useCatalogStore.getState().resetCatalog();
    useOrderStore.getState().resetOrders();

    const v60 = useCatalogStore.getState().items.find((m) => m.id === 'menu-v60-halu')!;
    const initialStock = v60.stock; // 4

    const addResult = useOrderStore.getState().addToCart({
      menuItem: v60,
      modifiers: [],
      quantity: 2,
    });
    expect(addResult.ok).toBe(true);

    const placeResult = useOrderStore.getState().placeOrder('Penguji Stok');
    expect(placeResult.ok).toBe(true);
    const createdOrder = placeResult.order!;

    const stockAfterOrder = useCatalogStore
      .getState()
      .items.find((m) => m.id === 'menu-v60-halu')!.stock;
    expect(stockAfterOrder).toBe(initialStock - 2);

    // Pembatalan pertama -> stok kembali ke 4
    const firstCancel = useOrderStore
      .getState()
      .updateOrderStatus(createdOrder.id, 'cancelled');
    expect(firstCancel.updated).toBe(true);
    expect(firstCancel.restoredStock).toBe(true);

    const stockAfterCancel = useCatalogStore
      .getState()
      .items.find((m) => m.id === 'menu-v60-halu')!.stock;
    expect(stockAfterCancel).toBe(initialStock);

    // Pembatalan kedua -> idempoten, tidak menggandakan stok
    const secondCancel = useOrderStore
      .getState()
      .updateOrderStatus(createdOrder.id, 'cancelled');
    expect(secondCancel.updated).toBe(false);
    expect(secondCancel.restoredStock).toBe(false);

    const stockAfterSecond = useCatalogStore
      .getState()
      .items.find((m) => m.id === 'menu-v60-halu')!.stock;
    expect(stockAfterSecond).toBe(initialStock);

    // Verifikasi fungsi murni juga idempoten langsung
    const orderAlreadyRestored: Order = {
      ...createdOrder,
      status: 'cancelled',
      stockRestored: true,
    };
    const pureSecond = applyOrderCancellationRestore(
      useCatalogStore.getState().items,
      orderAlreadyRestored,
    );
    expect(pureSecond.restored).toBe(false);
  });

  it('5. melakukan fallback aman jika payload localStorage korup dan memvalidasi kode meja QR', () => {
    const schema = z.object({ theme: z.enum(['artisan', 'lab']) });
    const fallback = { theme: 'artisan' as const };

    expect(safeParsePersistedJson('{corrupt-json', schema, fallback)).toEqual(
      fallback,
    );
    expect(
      safeParsePersistedJson('{"theme":"invalid"}', schema, fallback),
    ).toEqual(fallback);
    expect(
      safeParsePersistedJson('{"theme":"lab"}', schema, fallback),
    ).toEqual({ theme: 'lab' });

    expect(isValidTableCodeFormat('IN-03')).toBe(true);
    expect(isValidTableCodeFormat('OUT-01')).toBe(true);
    expect(isValidTableCodeFormat('<script>alert(1)</script>')).toBe(false);
    expect(isValidTableCodeFormat('')).toBe(false);
  });
});
