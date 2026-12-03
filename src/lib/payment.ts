import type { PaymentProof } from '@/types/domain';

export const RESERVATION_DEPOSIT_PER_GUEST = 25000;
export const QRIS_MERCHANT_NMID = 'ID1026004819204';

export const QRIS_CHANNELS = [
  'GoPay',
  'OVO',
  'DANA',
  'BCA Mobile',
  'ShopeePay',
] as const;

export type QrisChannel = (typeof QRIS_CHANNELS)[number];

export function generateQrisReference(): string {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `QRIS-${yy}${mm}${dd}-${suffix}`;
}

export function computePaymentVerificationHash(
  referenceId: string,
  amount: number,
  payerName: string,
): string {
  const input = `${referenceId.trim().toUpperCase()}|${Math.round(amount)}|${payerName.trim().toUpperCase()}|KALA2026`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i += 1) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193) >>> 0;
    h2 ^= ch + i;
    h2 = Math.imul(h2, 0x27d4eb2d) >>> 0;
  }
  const hex =
    h1.toString(16).padStart(8, '0').slice(0, 4).toUpperCase() +
    h2.toString(16).padStart(8, '0').slice(0, 4).toUpperCase();
  return `KALA-CHK-${hex}`;
}

export function verifyPaymentProofIntegrity(proof: PaymentProof): boolean {
  const expected = computePaymentVerificationHash(
    proof.referenceId,
    proof.amount,
    proof.payerName,
  );
  return proof.verificationHash === expected;
}

export function createSimulatedPaymentProof(params: {
  amount: number;
  payerName: string;
  channel: string;
  referenceId?: string;
  paidAt?: string;
  screenshotDataUrl?: string;
}): PaymentProof {
  const referenceId = params.referenceId ?? generateQrisReference();
  const payerName = params.payerName.trim() || 'Tamu KALA';
  const amount = Math.max(0, Math.round(params.amount));
  return {
    referenceId,
    verificationHash: computePaymentVerificationHash(
      referenceId,
      amount,
      payerName,
    ),
    channel: params.channel,
    payerName,
    amount,
    paidAt: params.paidAt ?? new Date().toISOString(),
    screenshotDataUrl: params.screenshotDataUrl,
    isSimulated: true,
  };
}

export function buildSimulatedQrisPayload(
  merchantName: string,
  amount: number,
  referenceId: string,
): string {
  const cleanMerchant = merchantName.trim().toUpperCase().slice(0, 25);
  return `00020101021226580014ID.CO.QRIS.WWW011893600914${QRIS_MERCHANT_NMID}52045814530336054${String(Math.round(amount)).padStart(2, '0')}${Math.round(amount)}5802ID59${cleanMerchant}6007BANDUNG62${referenceId}6304SIM1`;
}

export function calculateReservationDeposit(guestCount: number): number {
  return Math.max(1, Math.round(guestCount)) * RESERVATION_DEPOSIT_PER_GUEST;
}
