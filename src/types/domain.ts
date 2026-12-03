export type MenuCategoryId =
  | 'espresso'
  | 'signature'
  | 'manual-brew'
  | 'non-coffee'
  | 'bakery';

export type RoastLevel = 'Light' | 'Medium-Light' | 'Medium' | 'Medium-Dark';

export interface TastingProfile {
  origin: string;
  altitude: string;
  process: string;
  roastLevel: RoastLevel;
  acidity: 1 | 2 | 3 | 4 | 5;
  body: 1 | 2 | 3 | 4 | 5;
  sweetness: 1 | 2 | 3 | 4 | 5;
  notes: string[];
}

export interface ModifierOption {
  id: string;
  label: string;
  priceDelta: number;
}

export interface ModifierGroup {
  id: 'temperature' | 'sugar' | 'milk' | 'addon';
  titleId: string;
  titleEn: string;
  required: boolean;
  multiSelect: boolean;
  options: ModifierOption[];
}

export interface MenuItem {
  id: string;
  slug: string;
  sku: string;
  categoryId: MenuCategoryId;
  name: string;
  descriptionId: string;
  descriptionEn: string;
  price: number;
  stock: number;
  lowStockThreshold: number;
  isAvailable: boolean;
  isFeatured: boolean;
  image: string;
  tastingProfile?: TastingProfile;
  modifierGroups: ModifierGroup[];
  updatedAt: string;
}

export type OrderType = 'dine-in' | 'takeaway';

export type OrderStatus =
  | 'pending'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'cancelled';

export type PaymentMethod = 'qris';

export type PaymentStatus = 'unpaid' | 'verifying' | 'paid' | 'rejected';

export interface PaymentProof {
  referenceId: string;
  verificationHash: string;
  channel: string;
  payerName: string;
  amount: number;
  paidAt: string;
  screenshotDataUrl?: string;
  isSimulated: true;
}

export type ReservationRequirementMode = 'deposit-qris' | 'linked-order';

export interface SelectedModifier {
  groupId: string;
  optionId: string;
  label: string;
  priceDelta: number;
}

export interface CartItem {
  cartItemId: string;
  menuItemId: string;
  menuName: string;
  image: string;
  unitBasePrice: number;
  modifiers: SelectedModifier[];
  unitFinalPrice: number;
  quantity: number;
  note?: string;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  menuName: string;
  unitBasePrice: number;
  modifiers: SelectedModifier[];
  unitFinalPrice: number;
  quantity: number;
  lineTotal: number;
  note?: string;
}

export interface Order {
  id: string;
  orderCode: string;
  customerName: string;
  orderType: OrderType;
  tableCode?: string;
  pickupTime?: string;
  items: OrderItem[];
  subtotal: number;
  voucherCode?: string;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  status: OrderStatus;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  paymentProof?: PaymentProof;
  stockDeducted: boolean;
  stockRestored: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TableArea = 'indoor' | 'outdoor';

export interface CafeTable {
  id: string;
  code: string;
  label: string;
  area: TableArea;
  capacity: number;
  isActive: boolean;
}

export type ReservationStatus =
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled';

export interface Reservation {
  id: string;
  bookingCode: string;
  guestName: string;
  guestContact: string;
  date: string;
  timeSlot: string;
  guestCount: number;
  area: TableArea;
  notes?: string;
  status: ReservationStatus;
  requirementMode?: ReservationRequirementMode;
  linkedOrderCode?: string;
  depositAmount?: number;
  paymentStatus?: PaymentStatus;
  paymentProof?: PaymentProof;
  createdAt: string;
}

export interface Voucher {
  id: string;
  code: string;
  description: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minSubtotal: number;
  maxDiscount?: number;
  isActive: boolean;
}

export type ThemePreset = 'artisan' | 'lab';
export type ColorMode = 'light' | 'dark';
export type Language = 'id' | 'en';

export interface CmsContent {
  brandName: string;
  heroHeadlineId: string;
  heroHeadlineEn: string;
  heroSubheadlineId: string;
  heroSubheadlineEn: string;
  storyExcerptId: string;
  storyExcerptEn: string;
  openingHoursLabel: string;
  openHour: number;
  closeHour: number;
  addressLine: string;
  cityRegion: string;
  contactEmail: string;
  contactPhone: string;
  taxRatePercent: number;
  enableBilingualToggle: boolean;
  defaultTheme: ThemePreset;
  defaultColorMode: ColorMode;
}

export interface OriginStorySpec {
  id: string;
  regionName: string;
  province: string;
  altitude: string;
  process: string;
  roastLevel: RoastLevel;
  acidity: 1 | 2 | 3 | 4 | 5;
  body: 1 | 2 | 3 | 4 | 5;
  sweetness: 1 | 2 | 3 | 4 | 5;
  notes: string[];
  summaryId: string;
  summaryEn: string;
  brewUseId: string;
  brewUseEn: string;
  recommendedMenuSlug: string;
  batchCode: string;
}

export interface ToastMessage {
  id: string;
  tone: 'info' | 'success' | 'warning' | 'danger';
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
}
