import {
  CheckCircle,
  ShieldCheck,
  ShieldWarning,
  WarningCircle,
} from '@phosphor-icons/react';
import { formatDateTimeID, formatIDR } from '@/lib/format';
import { verifyPaymentProofIntegrity } from '@/lib/payment';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { PaymentProof, PaymentStatus } from '@/types/domain';

export function getPaymentStatusMeta(
  status?: PaymentStatus,
  lang: 'id' | 'en' = 'id',
): { label: string; tone: 'success' | 'warning' | 'danger' | 'neutral' } {
  if (status === 'rejected') {
    return {
      label: lang === 'en' ? 'Payment Flagged' : 'Pembayaran Ditolak',
      tone: 'danger',
    };
  }
  if (status === 'verifying') {
    return {
      label: lang === 'en' ? 'Awaiting Cashier Check' : 'Menunggu Cek Kasir',
      tone: 'warning',
    };
  }
  if (status === 'unpaid') {
    return {
      label: lang === 'en' ? 'Unpaid' : 'Belum Dibayar',
      tone: 'neutral',
    };
  }
  return {
    label: lang === 'en' ? 'QRIS Verified (Demo)' : 'QRIS Lunas (Simulasi)',
    tone: 'success',
  };
}

export interface PaymentProofCardProps {
  paymentStatus?: PaymentStatus;
  proof?: PaymentProof;
  linkedOrderCode?: string;
  lang?: 'id' | 'en';
  adminControls?: {
    onVerifyPaid: () => void;
    onReject: () => void;
  };
}

export function PaymentProofCard({
  paymentStatus = 'paid',
  proof,
  linkedOrderCode,
  lang = 'id',
  adminControls,
}: PaymentProofCardProps) {
  const statusMeta = getPaymentStatusMeta(paymentStatus, lang);
  const hashValid = proof ? verifyPaymentProofIntegrity(proof) : true;

  return (
    <section className="space-y-3.5 rounded-card border border-line bg-elevated p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
        <div className="flex items-center gap-2">
          {paymentStatus === 'rejected' || !hashValid ? (
            <ShieldWarning
              size={19}
              weight="bold"
              aria-hidden="true"
              className="text-danger"
            />
          ) : (
            <ShieldCheck
              size={19}
              weight="bold"
              aria-hidden="true"
              className="text-success"
            />
          )}
          <h3 className="text-sm font-semibold text-ink">
            {lang === 'en'
              ? 'Payment Proof & Verification'
              : 'Bukti Pembayaran & Keamanan'}
          </h3>
        </div>
        <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
      </div>

      {paymentStatus === 'rejected' && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-control border border-danger/35 bg-danger-bg p-3 text-xs font-medium text-danger"
        >
          <WarningCircle size={16} weight="bold" aria-hidden="true" className="mt-0.5 shrink-0" />
          <span>
            {lang === 'en'
              ? 'This payment proof was flagged by the cashier. Please verify directly at the bar.'
              : 'Bukti pembayaran ditandai tidak cocok oleh kasir. Silakan konfirmasi langsung di meja kasir.'}
          </span>
        </div>
      )}

      {linkedOrderCode && !proof ? (
        <div className="space-y-1.5 text-xs text-ink-muted">
          <p>
            {lang === 'en'
              ? 'Deposit waived via linked menu order:'
              : 'Bebas deposit karena ditautkan dengan pesanan menu:'}{' '}
            <strong className="tabular-mono font-semibold text-ink">
              {linkedOrderCode}
            </strong>
          </p>
        </div>
      ) : proof ? (
        <div className="space-y-3">
          <dl className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-2">
            <div className="rounded-control border border-line bg-surface/65 px-3 py-2">
              <dt className="text-[11px] text-ink-muted">Ref Transaksi</dt>
              <dd className="tabular-mono mt-0.5 font-semibold text-ink">
                {proof.referenceId}
              </dd>
            </div>
            <div className="rounded-control border border-line bg-surface/65 px-3 py-2">
              <dt className="text-[11px] text-ink-muted">Kode Verifikasi Hash</dt>
              <dd className="tabular-mono mt-0.5 flex items-center gap-1.5 font-semibold text-ink">
                <span>{proof.verificationHash}</span>
                {hashValid && (
                  <CheckCircle
                    size={14}
                    weight="fill"
                    aria-label="Hash valid"
                    className="shrink-0 text-success"
                  />
                )}
              </dd>
            </div>
            <div className="rounded-control border border-line bg-surface/65 px-3 py-2">
              <dt className="text-[11px] text-ink-muted">Kanal &amp; Pengirim</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {proof.channel} • {proof.payerName}
              </dd>
            </div>
            <div className="rounded-control border border-line bg-surface/65 px-3 py-2">
              <dt className="text-[11px] text-ink-muted">Nominal &amp; Waktu</dt>
              <dd className="tabular-mono mt-0.5 font-semibold text-ink">
                {formatIDR(proof.amount)} • {formatDateTimeID(proof.paidAt)}
              </dd>
            </div>
          </dl>

          {proof.screenshotDataUrl && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-medium text-ink-muted">
                Lampiran Bukti Transfer Tamu:
              </p>
              <img
                src={proof.screenshotDataUrl}
                alt={`Bukti transfer ${proof.referenceId}`}
                className="max-h-56 w-auto rounded-control border border-line object-contain"
              />
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-ink-muted">
            {hashValid
              ? lang === 'en'
                ? 'Checksum matches exact nominal and reference ID (simulated anti-tamper check).'
                : 'Kode hash cocok dengan nominal dan nomor referensi transaksi (simulasi verifikasi anti-edit).'
              : 'Peringatan: Hash verifikasi tidak cocok dengan nominal transaksi.'}
          </p>
        </div>
      ) : (
        <p className="text-xs text-ink-muted">
          Belum ada catatan bukti pembayaran QRIS pada transaksi ini.
        </p>
      )}

      {adminControls && proof && (
        <div className="flex flex-col gap-2 border-t border-line pt-3 sm:flex-row">
          <Button
            variant="primary"
            size="sm"
            disabled={paymentStatus === 'paid'}
            onClick={adminControls.onVerifyPaid}
            className="w-full whitespace-nowrap sm:flex-1"
          >
            Verifikasi Sah (Lunas)
          </Button>
          <Button
            variant="danger"
            size="sm"
            disabled={paymentStatus === 'rejected'}
            onClick={adminControls.onReject}
            className="w-full whitespace-nowrap sm:flex-1"
          >
            Tandai Mencurigakan
          </Button>
        </div>
      )}
    </section>
  );
}
