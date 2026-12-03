import { describe, expect, it } from 'vitest';
import {
  calculateReservationDeposit,
  computePaymentVerificationHash,
  createSimulatedPaymentProof,
  verifyPaymentProofIntegrity,
} from '@/lib/payment';

describe('QRIS simulated payment proof & integrity checks', () => {
  it('generates deterministic verification hash and validates untampered proof', () => {
    const proof = createSimulatedPaymentProof({
      amount: 71060,
      payerName: 'Budi Santoso',
      channel: 'GoPay',
      referenceId: 'QRIS-261203-ABC123',
      paidAt: '2026-12-03T10:00:00+07:00',
    });

    expect(proof.verificationHash).toMatch(/^KALA-CHK-[0-9A-F]{8}$/);
    expect(proof.verificationHash).toBe(
      computePaymentVerificationHash('QRIS-261203-ABC123', 71060, 'Budi Santoso'),
    );
    expect(verifyPaymentProofIntegrity(proof)).toBe(true);
  });

  it('detects tampered payment amount or reference id', () => {
    const proof = createSimulatedPaymentProof({
      amount: 50000,
      payerName: 'Nadia Kusuma',
      channel: 'BCA Mobile',
      referenceId: 'QRIS-261203-XYZ789',
    });

    expect(verifyPaymentProofIntegrity({ ...proof, amount: 1000 })).toBe(false);
    expect(
      verifyPaymentProofIntegrity({ ...proof, referenceId: 'QRIS-FAKE-000' }),
    ).toBe(false);
  });

  it('computes reservation deposit proportionally per guest', () => {
    expect(calculateReservationDeposit(2)).toBe(50000);
    expect(calculateReservationDeposit(4)).toBe(100000);
  });
});
