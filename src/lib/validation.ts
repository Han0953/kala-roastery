import { z } from 'zod';

export const TABLE_CODE_REGEX = /^[A-Za-z0-9-]{2,16}$/;

export function isValidTableCodeFormat(code: string | null | undefined): boolean {
  if (!code) return false;
  return TABLE_CODE_REGEX.test(code.trim());
}

export const checkoutSchema = z
  .object({
    customerName: z
      .string()
      .trim()
      .min(2, 'Nama pemesan minimal 2 karakter')
      .max(60, 'Nama pemesan maksimal 60 karakter'),
    orderType: z.enum(['dine-in', 'takeaway']),
    tableCode: z.string().trim().optional(),
    pickupTime: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.orderType === 'dine-in') {
      if (!data.tableCode || !TABLE_CODE_REGEX.test(data.tableCode)) {
        ctx.addIssue({
          code: 'custom',
          path: ['tableCode'],
          message: 'Pilih nomor meja yang valid untuk pesanan Dine-In',
        });
      }
    }
    if (data.orderType === 'takeaway' && !data.pickupTime) {
      ctx.addIssue({
        code: 'custom',
        path: ['pickupTime'],
        message: 'Pilih estimasi waktu ambil untuk Takeaway',
      });
    }
  });

export const reservationSchema = z.object({
  guestName: z
    .string()
    .trim()
    .min(2, 'Nama tamu minimal 2 karakter')
    .max(60, 'Nama tamu maksimal 60 karakter'),
  guestContact: z
    .string()
    .trim()
    .min(6, 'Masukkan nomor telepon atau email yang dapat dihubungi')
    .max(80, 'Kontak terlalu panjang'),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Format tanggal kunjungan tidak valid'),
  timeSlot: z.string().min(4, 'Pilih jam kunjungan'),
  guestCount: z.number().int().min(1).max(12),
  area: z.enum(['indoor', 'outdoor']),
  notes: z.string().trim().max(240).optional(),
});

export const menuItemSchema = z.object({
  name: z.string().trim().min(2, 'Nama menu minimal 2 karakter').max(80),
  sku: z.string().trim().min(3, 'SKU minimal 3 karakter').max(24),
  categoryId: z.enum(['espresso', 'signature', 'manual-brew', 'non-coffee', 'bakery']),
  descriptionId: z.string().trim().min(10, 'Deskripsi ID minimal 10 karakter').max(320),
  descriptionEn: z.string().trim().min(10, 'Deskripsi EN minimal 10 karakter').max(320),
  price: z.number().int().min(1000, 'Harga minimal Rp 1.000').max(10000000),
  stock: z.number().int().min(0, 'Stok tidak boleh negatif').max(10000),
  lowStockThreshold: z.number().int().min(1).max(100),
  isAvailable: z.boolean(),
  isFeatured: z.boolean(),
  image: z.string().trim().min(5),
});

export const tableSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(TABLE_CODE_REGEX, 'Kode meja hanya huruf, angka, atau tanda hubung (2-16 karakter)'),
  label: z.string().trim().min(3, 'Label meja minimal 3 karakter').max(40),
  area: z.enum(['indoor', 'outdoor']),
  capacity: z.number().int().min(1).max(16),
  isActive: z.boolean(),
});

export const voucherSchema = z.object({
  code: z
    .string()
    .trim()
    .min(3, 'Kode promo minimal 3 karakter')
    .max(20)
    .regex(/^[A-Za-z0-9_-]+$/, 'Kode hanya huruf, angka, garis bawah, atau tanda hubung'),
  description: z.string().trim().min(5, 'Deskripsi minimal 5 karakter').max(160),
  discountType: z.enum(['percent', 'fixed']),
  discountValue: z.number().int().min(1, 'Nilai diskon harus lebih dari 0'),
  minSubtotal: z.number().int().min(0),
  maxDiscount: z.number().int().min(0).optional(),
  isActive: z.boolean(),
});

export const cmsSchema = z.object({
  brandName: z.string().trim().min(2).max(50),
  heroHeadlineId: z.string().trim().min(5).max(120),
  heroHeadlineEn: z.string().trim().min(5).max(120),
  heroSubheadlineId: z.string().trim().min(10).max(240),
  heroSubheadlineEn: z.string().trim().min(10).max(240),
  storyExcerptId: z.string().trim().min(10).max(400),
  storyExcerptEn: z.string().trim().min(10).max(400),
  openingHoursLabel: z.string().trim().min(3).max(40),
  openHour: z.number().int().min(0).max(23),
  closeHour: z.number().int().min(0).max(23),
  addressLine: z.string().trim().min(5).max(120),
  cityRegion: z.string().trim().min(3).max(80),
  contactEmail: z.string().trim().email('Format email tidak valid'),
  contactPhone: z.string().trim().min(5).max(30),
  taxRatePercent: z.number().min(0).max(25),
  enableBilingualToggle: z.boolean(),
  defaultTheme: z.enum(['artisan', 'lab']),
  defaultColorMode: z.enum(['light', 'dark']),
});

export function safeParsePersistedJson<T>(
  raw: string | null,
  validator: z.ZodType<T>,
  fallback: T,
): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw) as unknown;
    const result = validator.safeParse(parsed);
    if (result.success) {
      return result.data;
    }
    return fallback;
  } catch {
    return fallback;
  }
}
