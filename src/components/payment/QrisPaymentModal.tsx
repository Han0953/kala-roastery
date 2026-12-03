import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  CheckCircle,
  Clock,
  Image as ImageIcon,
  ShieldCheck,
  Trash,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { formatIDR } from '@/lib/format';
import {
  QRIS_CHANNELS,
  QRIS_MERCHANT_NMID,
  buildSimulatedQrisPayload,
  createSimulatedPaymentProof,
  generateQrisReference,
  type QrisChannel,
} from '@/lib/payment';
import { useTranslation } from '@/i18n/useTranslation';
import { useCmsStore } from '@/store/useCmsStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { KalaModal } from '@/components/ui/KalaModal';
import type { PaymentProof, PaymentStatus } from '@/types/domain';

export interface QrisPaymentModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  amount: number;
  payerName: string;
  onPaymentComplete: (proof: PaymentProof, status: PaymentStatus) => void;
}

async function compressProofImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid'));
      img.onload = () => {
        const maxWidth = 420;
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function QrisPaymentModal({
  open,
  onClose,
  title,
  subtitle,
  amount,
  payerName,
  onPaymentComplete,
}: QrisPaymentModalProps) {
  const { lang } = useTranslation();
  const cms = useCmsStore((s) => s.cms);

  const [referenceId, setReferenceId] = useState<string>(() =>
    generateQrisReference(),
  );
  const [channel, setChannel] = useState<QrisChannel>('GoPay');
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [screenshotDataUrl, setScreenshotDataUrl] = useState<string | undefined>();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [stage, setStage] = useState<'idle' | 'scanning' | 'verifying' | 'done'>(
    'idle',
  );

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    if (open) {
      setReferenceId(generateQrisReference());
      setSecondsLeft(300);
      setScreenshotDataUrl(undefined);
      setUploadError(null);
      setStage('idle');
    } else {
      for (const t of timersRef.current) window.clearTimeout(t);
      timersRef.current = [];
    }
  }, [open]);

  useEffect(() => {
    if (!open || stage !== 'idle') return undefined;
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [open, stage]);

  useEffect(() => {
    return () => {
      for (const t of timersRef.current) window.clearTimeout(t);
    };
  }, []);

  const qrisPayload = useMemo(
    () => buildSimulatedQrisPayload(cms.brandName, amount, referenceId),
    [cms.brandName, amount, referenceId],
  );

  const minutesStr = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secondsStr = String(secondsLeft % 60).padStart(2, '0');

  const handleUploadProof = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadError(null);
    try {
      const compressed = await compressProofImage(file);
      setScreenshotDataUrl(compressed);
    } catch {
      setUploadError(
        lang === 'en'
          ? 'Could not process image file. Try a standard JPG or PNG.'
          : 'Gagal memproses gambar bukti. Gunakan foto JPG atau PNG standar.',
      );
    }
  };

  const runRealtimeSimulation = (targetStatus: 'paid' | 'verifying') => {
    if (stage !== 'idle') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finalize = () => {
      const proof = createSimulatedPaymentProof({
        amount,
        payerName: payerName.trim() || 'Tamu KALA',
        channel: `QRIS • ${channel}`,
        referenceId,
        screenshotDataUrl,
      });
      setStage('done');
      const doneTimer = window.setTimeout(() => {
        onPaymentComplete(proof, targetStatus);
      }, reduced ? 120 : 420);
      timersRef.current.push(doneTimer);
    };

    if (reduced) {
      finalize();
      return;
    }

    setStage('scanning');
    const t1 = window.setTimeout(() => {
      setStage('verifying');
    }, 450);
    const t2 = window.setTimeout(() => {
      finalize();
    }, 1050);
    timersRef.current.push(t1, t2);
  };

  const isBusy = stage !== 'idle';

  return (
    <KalaModal
      open={open}
      onClose={() => {
        if (!isBusy) onClose();
      }}
      title={
        title ??
        (lang === 'en' ? 'QRIS Payment (Demo)' : 'Pembayaran QRIS (Simulasi)')
      }
      subtitle={
        subtitle ??
        (lang === 'en'
          ? 'Realtime payment simulation with anti-tamper security proof.'
          : 'Simulasi pembayaran realtime lengkap dengan bukti keamanan anti-palsu.')
      }
      maxWidthClass="max-w-md"
      closeLabel={lang === 'en' ? 'Close QRIS payment' : 'Tutup pembayaran QRIS'}
      footer={
        <div className="flex w-full flex-col gap-2.5">
          <Button
            variant="primary"
            size="lg"
            isLoading={isBusy}
            disabled={secondsLeft === 0}
            leftIcon={<ShieldCheck size={18} weight="bold" aria-hidden="true" />}
            onClick={() => runRealtimeSimulation('paid')}
            className="w-full whitespace-nowrap"
          >
            {stage === 'scanning'
              ? lang === 'en'
                ? 'Scanning QRIS...'
                : 'Memindai QRIS...'
              : stage === 'verifying'
                ? lang === 'en'
                  ? 'Verifying hash...'
                  : 'Memverifikasi hash keamanan...'
                : stage === 'done'
                  ? lang === 'en'
                    ? 'Payment Verified'
                    : 'Pembayaran Terverifikasi'
                  : lang === 'en'
                    ? 'Simulate Instant Payment'
                    : 'Simulasikan Pembayaran Masuk'}
          </Button>
          <Button
            variant="secondary"
            size="sm"
            disabled={isBusy || secondsLeft === 0}
            onClick={() => runRealtimeSimulation('verifying')}
            className="w-full whitespace-nowrap"
          >
            {lang === 'en'
              ? 'Send Proof for Cashier Check'
              : 'Kirim untuk Verifikasi Kasir'}
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-line bg-surface/75 px-3.5 py-2.5">
          <Badge tone="accent">SIMULASI REALTIME</Badge>
          <span className="tabular-mono inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
            <Clock size={14} weight="bold" aria-hidden="true" className="text-accent" />
            <span>
              {minutesStr}:{secondsStr}
            </span>
          </span>
        </div>

        {/* Dynamic QRIS Card */}
        <div className="rounded-card border border-[#D9CFC0] bg-[#FFFDF9] p-4 text-center text-[#1F1A17]">
          <div className="flex items-center justify-between border-b border-dashed border-[#C7BBAE] pb-2.5 text-[11px]">
            <span className="tabular-mono font-bold tracking-[0.08em] text-[#9A4322]">
              QRIS DEMO
            </span>
            <span className="tabular-mono text-[#594E46]">
              NMID {QRIS_MERCHANT_NMID}
            </span>
          </div>

          <p className="mt-2.5 font-display text-base font-semibold text-[#1F1A17]">
            {cms.brandName} BANDUNG
          </p>
          <p className="tabular-mono mt-0.5 text-xl font-bold text-[#9A4322]">
            {formatIDR(amount)}
          </p>

          <div className="relative mx-auto mt-3 inline-flex items-center justify-center rounded-card border border-[#E5DDD0] bg-white p-3">
            <QRCodeCanvas
              value={qrisPayload}
              size={168}
              level="M"
              bgColor="#FFFFFF"
              fgColor="#1F1A17"
            />
            {stage === 'done' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center rounded-card bg-[#FFFDF9]/92 text-[#1F6644]">
                <CheckCircle size={42} weight="fill" aria-hidden="true" />
                <span className="mt-1 text-xs font-bold uppercase tracking-[0.06em]">
                  {lang === 'en' ? 'Verified' : 'Lunas'}
                </span>
              </div>
            )}
          </div>

          <p className="tabular-mono mt-2.5 text-[11px] text-[#594E46]">
            Ref: {referenceId}
          </p>
        </div>

        {/* Simulated E-Wallet Selector */}
        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
            {lang === 'en' ? 'Simulated E-Wallet / Bank' : 'Kanal E-Wallet Simulasi'}
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {QRIS_CHANNELS.map((ch) => {
              const selected = channel === ch;
              return (
                <button
                  key={ch}
                  type="button"
                  disabled={isBusy}
                  aria-pressed={selected}
                  onClick={() => setChannel(ch)}
                  className={cn(
                    'kala-pressable min-h-[36px] rounded-badge border px-3 py-1 text-xs font-medium transition-colors',
                    selected
                      ? 'border-accent bg-accent text-accent-ink font-semibold'
                      : 'border-line-strong bg-surface text-ink hover:border-accent',
                  )}
                >
                  {ch}
                </button>
              );
            })}
          </div>
        </fieldset>

        {/* Optional Screenshot Proof Upload */}
        <div className="space-y-2 rounded-control border border-line bg-surface/60 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-ink">
              {lang === 'en'
                ? 'Payment Screenshot (Optional)'
                : 'Unggah Bukti Bayar (Opsional)'}
            </span>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={(e) => void handleUploadProof(e)}
              className="sr-only"
              aria-label="Unggah bukti pembayaran"
            />
            <button
              type="button"
              disabled={isBusy}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-badge border border-line-strong bg-elevated px-2.5 py-1 text-xs font-semibold text-ink hover:border-accent"
            >
              <ImageIcon size={14} weight="bold" aria-hidden="true" />
              <span>{screenshotDataUrl ? 'Ganti Foto' : 'Pilih Foto'}</span>
            </button>
          </div>

          <p className="text-[11px] leading-relaxed text-ink-muted">
            {lang === 'en'
              ? 'Every simulated payment automatically generates a unique verification hash so the cashier can detect tampered screenshots.'
              : 'Setiap pembayaran simulasi otomatis membuat kode hash verifikasi unik agar kasir bisa mengecek keaslian bukti di panel admin.'}
          </p>

          {uploadError && (
            <p role="alert" className="text-xs font-medium text-danger">
              {uploadError}
            </p>
          )}

          {screenshotDataUrl && (
            <div className="flex items-center justify-between gap-3 rounded-badge border border-line bg-elevated p-2">
              <div className="flex min-w-0 items-center gap-2.5">
                <img
                  src={screenshotDataUrl}
                  alt="Pratinjau bukti pembayaran"
                  className="h-11 w-11 shrink-0 rounded-badge border border-line object-cover"
                />
                <span className="truncate text-xs font-medium text-ink">
                  Bukti terlampir
                </span>
              </div>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setScreenshotDataUrl(undefined)}
                aria-label="Hapus foto bukti"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-badge text-danger hover:bg-danger-bg"
              >
                <Trash size={14} aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </KalaModal>
  );
}
