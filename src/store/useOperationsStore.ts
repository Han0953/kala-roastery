import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  SEED_RESERVATIONS,
  SEED_TABLES,
  SEED_VOUCHERS,
} from '@/data/seed';
import { generateBookingCode } from '@/lib/format';
import { sortCafeTables } from '@/lib/tables';
import { createSafeLocalStorage } from '@/store/storageHelper';
import type {
  CafeTable,
  PaymentProof,
  PaymentStatus,
  Reservation,
  ReservationRequirementMode,
  ReservationStatus,
  TableArea,
  Voucher,
} from '@/types/domain';

export interface OperationsState {
  tables: CafeTable[];
  reservations: Reservation[];
  vouchers: Voucher[];
  upsertTable: (table: CafeTable) => void;
  deleteTable: (id: string) => void;
  createReservation: (input: {
    guestName: string;
    guestContact: string;
    date: string;
    timeSlot: string;
    guestCount: number;
    area: TableArea;
    notes?: string;
    requirementMode?: ReservationRequirementMode;
    linkedOrderCode?: string;
    depositAmount?: number;
    paymentStatus?: PaymentStatus;
    paymentProof?: PaymentProof;
  }) => Reservation;
  updateReservationStatus: (id: string, status: ReservationStatus) => void;
  updateReservationPaymentStatus: (id: string, status: PaymentStatus) => void;
  upsertVoucher: (voucher: Voucher) => void;
  deleteVoucher: (id: string) => void;
  resetOperations: () => void;
}

export const useOperationsStore = create<OperationsState>()(
  persist(
    (set) => ({
      tables: sortCafeTables(SEED_TABLES),
      reservations: SEED_RESERVATIONS,
      vouchers: SEED_VOUCHERS,

      upsertTable: (table) =>
        set((state) => {
          const exists = state.tables.some((t) => t.id === table.id);
          const nextTables = exists
            ? state.tables.map((t) => (t.id === table.id ? table : t))
            : [...state.tables, table];
          return {
            tables: sortCafeTables(nextTables),
          };
        }),

      deleteTable: (id) =>
        set((state) => ({
          tables: sortCafeTables(state.tables.filter((t) => t.id !== id)),
        })),

      createReservation: (input) => {
        const reservation: Reservation = {
          id: `rsv-${Date.now()}`,
          bookingCode: generateBookingCode(),
          guestName: input.guestName.trim(),
          guestContact: input.guestContact.trim(),
          date: input.date,
          timeSlot: input.timeSlot,
          guestCount: input.guestCount,
          area: input.area,
          notes: input.notes?.trim() || undefined,
          status: 'pending',
          requirementMode: input.requirementMode ?? 'deposit-qris',
          linkedOrderCode: input.linkedOrderCode,
          depositAmount: input.depositAmount ?? 0,
          paymentStatus: input.paymentStatus ?? 'paid',
          paymentProof: input.paymentProof,
          createdAt: new Date().toISOString(),
        };
        set((state) => ({
          reservations: [reservation, ...state.reservations],
        }));
        return reservation;
      },

      updateReservationStatus: (id, status) =>
        set((state) => ({
          reservations: state.reservations.map((r) =>
            r.id === id ? { ...r, status } : r,
          ),
        })),

      updateReservationPaymentStatus: (id, paymentStatus) =>
        set((state) => ({
          reservations: state.reservations.map((r) =>
            r.id === id ? { ...r, paymentStatus } : r,
          ),
        })),

      upsertVoucher: (voucher) =>
        set((state) => {
          const normalized = {
            ...voucher,
            code: voucher.code.trim().toUpperCase(),
          };
          const exists = state.vouchers.some((v) => v.id === normalized.id);
          return {
            vouchers: exists
              ? state.vouchers.map((v) =>
                  v.id === normalized.id ? normalized : v,
                )
              : [normalized, ...state.vouchers],
          };
        }),

      deleteVoucher: (id) =>
        set((state) => ({
          vouchers: state.vouchers.filter((v) => v.id !== id),
        })),

      resetOperations: () =>
        set({
          tables: sortCafeTables(SEED_TABLES),
          reservations: SEED_RESERVATIONS,
          vouchers: SEED_VOUCHERS,
        }),
    }),
    {
      name: 'kala-roastery-operations-v1',
      version: 1,
      storage: createJSONStorage(() => createSafeLocalStorage()),
      merge: (persisted, current) => {
        const p = persisted as Partial<OperationsState> | undefined;
        if (
          !p ||
          !Array.isArray(p.tables) ||
          !Array.isArray(p.reservations) ||
          !Array.isArray(p.vouchers)
        ) {
          return current;
        }
        return {
          ...current,
          tables: sortCafeTables(p.tables),
          reservations: p.reservations,
          vouchers: p.vouchers,
        };
      },
    },
  ),
);
