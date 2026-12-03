import { forwardRef, useState, type RefObject } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { DownloadSimple, Printer } from '@phosphor-icons/react';
import { formatDateTimeID, formatIDR } from '@/lib/format';
import { downloadElementAsPng } from '@/lib/receiptExport';
import { useTranslation } from '@/i18n/useTranslation';
import { useCmsStore } from '@/store/useCmsStore';
import { useUiStore } from '@/store/useUiStore';
import { Button } from '@/components/ui/Button';
import type { Reservation, ReservationStatus } from '@/types/domain';

export function getReservationStatusLabel(
  status: ReservationStatus,
  lang: 'id' | 'en' = 'id',
): string {
  if (lang === 'en') {
    switch (status) {
      case 'confirmed':
        return 'Confirmed';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return 'Pending Confirmation';
    }
  }
  switch (status) {
    case 'confirmed':
      return 'Terkonfirmasi';
    case 'completed':
      return 'Selesai';
    case 'cancelled':
      return 'Dibatalkan';
    default:
      return 'Menunggu Konfirmasi';
  }
}

export function getReservationStatusTone(
  status: ReservationStatus,
): 'warning' | 'success' | 'neutral' | 'danger' {
  if (status === 'cancelled') return 'danger';
  if (status === 'confirmed') return 'success';
  if (status === 'completed') return 'neutral';
  return 'warning';
}

export interface ReservationPassPreviewProps {
  reservation: Reservation;
}

export const ReservationPassPreview = forwardRef<
  HTMLDivElement,
  ReservationPassPreviewProps
>(({ reservation }, ref) => {
  const { lang } = useTranslation();
  const cms = useCmsStore((s) => s.cms);

  const statusText = getReservationStatusLabel(reservation.status, lang);
  const statusPillClass =
    reservation.status === 'cancelled'
      ? 'border-[#B42318]/35 bg-[#FEF3F2] text-[#B42318]'
      : reservation.status === 'confirmed'
        ? 'border-[#1F6644]/35 bg-[#ECFDF3] text-[#1F6644]'
        : reservation.status === 'completed'
          ? 'border-[#8C7C6B]/35 bg-[#F2ECE3] text-[#4E433C]'
          : 'border-[#B45309]/35 bg-[#FEF7EC] text-[#92400E]';

  return (
    <div
      ref={ref}
      id="kala-printable-reservation"
      className="tabular-mono mx-auto w-full max-w-[380px] rounded-card border border-[#D9CFC0] bg-[#FFFDF9] p-6 text-[#1F1A17] shadow-sm"
    >
      <div className="border-b border-dashed border-[#8C7C6B] pb-4 text-center">
        <p className="text-base font-bold uppercase tracking-[0.14em] text-[#1F1A17]">
          {cms.brandName}
        </p>
        <p className="mt-0.5 text-[11px] uppercase tracking-[0.08em] text-[#9A4322]">
          {lang === 'en' ? 'Table Reservation Pass' : 'Tiket Reservasi Meja'}
        </p>
        <p className="mt-1 text-[11px] text-[#594E46]">{cms.addressLine}</p>
        <p className="text-[11px] text-[#594E46]">{cms.contactPhone}</p>
      </div>

      <div className="border-b border-dashed border-[#8C7C6B] py-4 text-center">
        <p className="text-[10px] uppercase tracking-[0.1em] text-[#594E46]">
          {lang === 'en' ? 'Booking Code' : 'Kode Booking'}
        </p>
        <p className="mt-1 text-2xl font-bold tracking-[0.06em] text-[#9A4322]">
          {reservation.bookingCode}
        </p>
        <div className="mt-2.5 flex justify-center">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusPillClass}`}
          >
            {statusText}
          </span>
        </div>

        <div className="mx-auto mt-3.5 inline-flex rounded-control border border-[#E5DDD0] bg-white p-2.5">
          <QRCodeCanvas
            value={`KALA-RSV:${reservation.bookingCode}`}
            size={116}
            level="M"
            bgColor="#FFFFFF"
            fgColor="#1F1A17"
          />
        </div>
      </div>

      <dl className="space-y-2 border-b border-dashed border-[#8C7C6B] py-4 text-xs">
        <div className="flex justify-between gap-2">
          <dt className="text-[#594E46]">{lang === 'en' ? 'Guest' : 'Nama Tamu'}</dt>
          <dd className="text-right font-semibold text-[#1F1A17]">
            {reservation.guestName}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-[#594E46]">{lang === 'en' ? 'Contact' : 'Kontak'}</dt>
          <dd className="text-right text-[#1F1A17]">{reservation.guestContact}</dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-[#594E46]">{lang === 'en' ? 'Date' : 'Tanggal'}</dt>
          <dd className="text-right font-semibold text-[#1F1A17]">
            {reservation.date}
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-[#594E46]">{lang === 'en' ? 'Time' : 'Jam'}</dt>
          <dd className="text-right font-semibold text-[#1F1A17]">
            {reservation.timeSlot} WIB
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-[#594E46]">{lang === 'en' ? 'Area' : 'Area Ruang'}</dt>
          <dd className="text-right font-semibold text-[#1F1A17]">
            {reservation.area === 'indoor' ? 'Indoor' : 'Outdoor'} (
            {reservation.guestCount} {lang === 'en' ? 'guests' : 'tamu'})
          </dd>
        </div>
        <div className="flex justify-between gap-2">
          <dt className="text-[#594E46]">
            {lang === 'en' ? 'Booking Term' : 'Syarat Meja'}
          </dt>
          <dd className="text-right font-semibold text-[#1F1A17]">
            {reservation.requirementMode === 'linked-order' &&
            reservation.linkedOrderCode
              ? `${lang === 'en' ? 'Order' : 'Pesanan'} ${reservation.linkedOrderCode}`
              : reservation.depositAmount && reservation.depositAmount > 0
                ? `Deposit ${formatIDR(reservation.depositAmount)}`
                : lang === 'en'
                  ? 'Verified'
                  : 'Tercatat'}
          </dd>
        </div>
        {reservation.paymentProof && (
          <>
            <div className="flex justify-between gap-2">
              <dt className="text-[#594E46]">Ref QRIS</dt>
              <dd className="text-right font-medium text-[#1F1A17]">
                {reservation.paymentProof.referenceId}
              </dd>
            </div>
            <div className="flex justify-between gap-2">
              <dt className="text-[#594E46]">Hash Keamanan</dt>
              <dd className="text-right font-semibold text-[#1F6644]">
                {reservation.paymentProof.verificationHash}
              </dd>
            </div>
          </>
        )}
        {reservation.notes && (
          <div className="pt-1">
            <dt className="text-[#594E46]">
              {lang === 'en' ? 'Notes' : 'Catatan'}
            </dt>
            <dd className="mt-0.5 text-[11px] italic text-[#1F1A17]">
              &ldquo;{reservation.notes}&rdquo;
            </dd>
          </div>
        )}
      </dl>

      <div className="pt-4 text-center text-[11px] leading-relaxed text-[#594E46]">
        <p>
          {lang === 'en'
            ? 'Show this pass at the bar upon arrival.'
            : 'Tunjukkan tiket ini kepada barista saat kedatangan.'}
        </p>
        <p className="mt-1 text-[10px]">
          {lang === 'en' ? 'Saved' : 'Tercatat'}: {formatDateTimeID(reservation.createdAt)}
        </p>
      </div>
    </div>
  );
});

ReservationPassPreview.displayName = 'ReservationPassPreview';

export interface ReservationPassActionsProps {
  passRef: RefObject<HTMLDivElement | null>;
  bookingCode: string;
}

export function ReservationPassActions({
  passRef,
  bookingCode,
}: ReservationPassActionsProps) {
  const { lang } = useTranslation();
  const pushToast = useUiStore((s) => s.pushToast);
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadPng = async () => {
    if (!passRef.current) return;
    setIsExporting(true);
    try {
      await downloadElementAsPng(
        passRef.current,
        `tiket-reservasi-${bookingCode}.png`,
      );
      pushToast({
        tone: 'success',
        title:
          lang === 'en'
            ? `Pass ${bookingCode} downloaded`
            : `Tiket ${bookingCode} diunduh`,
      });
    } catch {
      pushToast({
        tone: 'danger',
        title:
          lang === 'en'
            ? 'Failed to download reservation PNG'
            : 'Gagal mengunduh PNG tiket reservasi',
        description:
          lang === 'en'
            ? 'Use the Print button as an alternative.'
            : 'Gunakan tombol Cetak Tiket sebagai alternatif.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="no-print flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3">
      <Button
        variant="primary"
        isLoading={isExporting}
        leftIcon={<DownloadSimple size={18} weight="bold" aria-hidden="true" />}
        onClick={() => void handleDownloadPng()}
        className="w-full whitespace-nowrap sm:w-auto"
      >
        {isExporting
          ? lang === 'en'
            ? 'Preparing PNG...'
            : 'Menyiapkan PNG...'
          : lang === 'en'
            ? 'Download Pass (PNG)'
            : 'Unduh Tiket (PNG)'}
      </Button>
      <Button
        variant="outline"
        leftIcon={<Printer size={18} weight="bold" aria-hidden="true" />}
        onClick={() => window.print()}
        className="w-full whitespace-nowrap sm:w-auto"
      >
        {lang === 'en' ? 'Print Pass' : 'Cetak Tiket'}
      </Button>
    </div>
  );
}
