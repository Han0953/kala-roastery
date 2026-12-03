import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  Check,
  CheckCircle,
  DownloadSimple,
  Info,
  MagnifyingGlass,
  QrCode,
  Receipt,
  Ticket,
  WarningCircle,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { formatIDR } from '@/lib/format';
import {
  RESERVATION_DEPOSIT_PER_GUEST,
  calculateReservationDeposit,
} from '@/lib/payment';
import { reservationSchema } from '@/lib/validation';
import { useTranslation } from '@/i18n/useTranslation';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';
import { AppLink } from '@/components/ui/AppLink';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { KalaDatePicker } from '@/components/ui/KalaDatePicker';
import { KalaModal } from '@/components/ui/KalaModal';
import { KalaSelect } from '@/components/ui/KalaSelect';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import { QrisPaymentModal } from '@/components/payment/QrisPaymentModal';
import { PaymentProofCard } from '@/components/payment/PaymentProofCard';
import {
  ReservationPassActions,
  ReservationPassPreview,
  getReservationStatusLabel,
  getReservationStatusTone,
} from '@/components/reservation/ReservationPassPreview';
import type {
  PaymentProof,
  PaymentStatus,
  ReservationRequirementMode,
  TableArea,
} from '@/types/domain';

const TIME_SLOTS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '13:00',
  '14:00',
  '15:30',
  '17:00',
  '18:30',
  '20:00',
  '20:30',
];

function getTodayDateString(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function ReservationPage() {
  const { lang, t } = useTranslation();
  const reservations = useOperationsStore((s) => s.reservations);
  const createReservation = useOperationsStore((s) => s.createReservation);
  const orders = useOrderStore((s) => s.orders);
  const pushToast = useUiStore((s) => s.pushToast);

  const eligibleOrders = useMemo(
    () =>
      orders.filter(
        (o) => o.status !== 'cancelled' && o.paymentStatus !== 'rejected',
      ),
    [orders],
  );

  const todayStr = getTodayDateString();
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState('10:00');
  const [guestCount, setGuestCount] = useState('2');
  const [area, setArea] = useState<TableArea>('indoor');
  const [guestName, setGuestName] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [notes, setNotes] = useState('');
  const [requirementMode, setRequirementMode] =
    useState<ReservationRequirementMode>('deposit-qris');
  const [linkedOrderCode, setLinkedOrderCode] = useState<string>(
    eligibleOrders[0]?.orderCode ?? '',
  );
  const [agreedTerms, setAgreedTerms] = useState(false);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const [depositQrisOpen, setDepositQrisOpen] = useState(false);

  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [inspectReservationId, setInspectReservationId] = useState<string | null>(
    null,
  );

  const confirmedPassRef = useRef<HTMLDivElement>(null);
  const modalPassRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!confirmedId) return;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [confirmedId]);

  const parsedGuestCount = Number.parseInt(guestCount, 10) || 2;
  const depositAmount = calculateReservationDeposit(parsedGuestCount);

  const confirmed = confirmedId
    ? reservations.find((r) => r.id === confirmedId) ?? null
    : null;
  const inspectedReservation = inspectReservationId
    ? reservations.find((r) => r.id === inspectReservationId) ?? null
    : null;

  const timeOptions = TIME_SLOTS.map((slot) => ({
    value: slot,
    label: `${slot} WIB`,
  }));

  const guestOptions = Array.from({ length: 12 }, (_, idx) => {
    const count = idx + 1;
    return {
      value: String(count),
      label: `${count} ${lang === 'en' ? 'guests' : 'orang'}`,
    };
  });

  const orderOptions = eligibleOrders.map((o) => ({
    value: o.orderCode,
    label: `${o.orderCode} • ${o.customerName}`,
    meta: `${formatIDR(o.totalAmount)}`,
  }));

  const validateBaseForm = (): boolean => {
    setErrors({});
    const parsed = reservationSchema.safeParse({
      guestName,
      guestContact,
      date,
      timeSlot,
      guestCount: parsedGuestCount,
      area,
      notes,
    });

    const nextErrors: Record<string, string> = {};
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
    }

    if (requirementMode === 'linked-order') {
      const selectedOrder = eligibleOrders.find(
        (o) => o.orderCode === linkedOrderCode,
      );
      if (!selectedOrder) {
        nextErrors.linkedOrderCode =
          lang === 'en'
            ? 'Please place a menu order first or choose QRIS deposit.'
            : 'Pilih pesanan menu yang aktif terlebih dahulu atau gunakan Deposit QRIS.';
      }
    }

    if (!agreedTerms) {
      nextErrors.agreedTerms =
        lang === 'en'
          ? 'Please agree to the KALA ROASTERY reservation terms.'
          : 'Centang persetujuan syarat & ketentuan reservasi terlebih dahulu.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return false;
    }

    return true;
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!validateBaseForm()) return;

    if (requirementMode === 'deposit-qris') {
      setDepositQrisOpen(true);
      return;
    }

    const created = createReservation({
      guestName: guestName.trim(),
      guestContact: guestContact.trim(),
      date,
      timeSlot,
      guestCount: parsedGuestCount,
      area,
      notes,
      requirementMode: 'linked-order',
      linkedOrderCode,
      depositAmount: 0,
      paymentStatus: 'paid',
    });

    setConfirmedId(created.id);
    pushToast({
      tone: 'success',
      title: `${t.reservation.confirmedTitle}: ${created.bookingCode}`,
      description:
        lang === 'en'
          ? `Deposit waived via order ${linkedOrderCode}. Saved locally.`
          : `Bebas deposit lewat pesanan ${linkedOrderCode}. Tersimpan otomatis di perangkat ini.`,
    });
  };

  const handleDepositComplete = (
    proof: PaymentProof,
    paymentStatus: PaymentStatus,
  ) => {
    setDepositQrisOpen(false);
    const created = createReservation({
      guestName: guestName.trim(),
      guestContact: guestContact.trim(),
      date,
      timeSlot,
      guestCount: parsedGuestCount,
      area,
      notes,
      requirementMode: 'deposit-qris',
      depositAmount,
      paymentStatus,
      paymentProof: proof,
    });

    setConfirmedId(created.id);
    pushToast({
      tone: paymentStatus === 'paid' ? 'success' : 'warning',
      title: `${t.reservation.confirmedTitle}: ${created.bookingCode}`,
      description: `${proof.referenceId} • Deposit ${formatIDR(depositAmount)}`,
    });
  };

  const handleLookupReservation = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = lookupQuery.trim().toLowerCase();
    if (!cleaned) {
      setLookupError(
        lang === 'en'
          ? 'Enter a booking code (e.g. RSV-2612-01), phone number, or guest name.'
          : 'Masukkan kode booking (contoh: RSV-2612-01), kontak, atau nama tamu.',
      );
      return;
    }

    const matched = reservations.find(
      (r) =>
        r.bookingCode.toLowerCase() === cleaned ||
        r.guestContact.toLowerCase().includes(cleaned) ||
        r.guestName.toLowerCase().includes(cleaned),
    );

    if (!matched) {
      setLookupError(
        lang === 'en'
          ? 'Reservation not found in this browser storage.'
          : 'Reservasi tidak ditemukan pada penyimpanan perangkat ini.',
      );
      return;
    }

    setLookupError(null);
    setInspectReservationId(matched.id);
  };

  if (confirmed) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="space-y-6 rounded-card border border-line bg-elevated p-5 sm:p-8">
          <div className="no-print flex items-start gap-3">
            <CheckCircle
              size={28}
              weight="bold"
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-success"
            />
            <div className="space-y-1">
              <h1 className="font-display text-2xl font-medium text-ink">
                {t.reservation.confirmedTitle}
              </h1>
              <p className="text-sm text-ink-muted">
                {t.reservation.confirmedBody}{' '}
                {lang === 'en'
                  ? 'Your booking is also auto-saved locally on this device.'
                  : 'Data booking juga otomatis tersimpan lokal di perangkat ini jika belum sempat mengunduh.'}
              </p>
            </div>
          </div>

          <ReservationPassPreview ref={confirmedPassRef} reservation={confirmed} />

          <ReservationPassActions
            passRef={confirmedPassRef}
            bookingCode={confirmed.bookingCode}
          />

          <div className="no-print">
            <PaymentProofCard
              paymentStatus={confirmed.paymentStatus}
              proof={confirmed.paymentProof}
              linkedOrderCode={confirmed.linkedOrderCode}
              lang={lang}
            />
          </div>

          <div className="no-print flex flex-col gap-2.5 border-t border-line pt-5 sm:flex-row sm:justify-center sm:gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setConfirmedId(null);
                setGuestName('');
                setGuestContact('');
                setNotes('');
                setAgreedTerms(false);
              }}
              className="w-full whitespace-nowrap sm:w-auto"
            >
              {t.reservation.makeAnother}
            </Button>
            <AppLink
              to="/menu"
              className="kala-btn-secondary inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-control px-4 py-2 text-sm font-medium text-ink sm:w-auto"
            >
              <span>{t.nav.menu}</span>
              <ArrowRight size={15} weight="bold" aria-hidden="true" />
            </AppLink>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <ScrollReveal immediate className="mb-8 max-w-2xl space-y-2.5">
        <h1
          style={{ fontSize: 'var(--text-page-title)' }}
          className="font-display font-medium leading-[1.1] tracking-[-0.02em] text-ink"
        >
          {t.reservation.title}
        </h1>
        <p className="text-base text-ink-muted">{t.reservation.subtitle}</p>
      </ScrollReveal>

      {/* Cek Reservasi (Lookup by Booking Code / Contact / Name) */}
      <ScrollReveal immediate delay={0.05} className="mb-6">
        <form
          id="cek-reservasi"
          onSubmit={handleLookupReservation}
          noValidate
          className="space-y-2.5 rounded-card border border-line bg-elevated p-5"
        >
          <label
            htmlFor="reservation-lookup-input"
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted"
          >
            <Ticket size={16} weight="bold" aria-hidden="true" className="text-accent" />
            <span>
              {lang === 'en'
                ? 'Check Saved Reservation & Download Pass'
                : 'Cek Status Reservasi & Unduh Ulang Tiket'}
            </span>
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <MagnifyingGlass
                size={18}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
              />
              <input
                id="reservation-lookup-input"
                type="text"
                value={lookupQuery}
                onChange={(e) => {
                  setLookupQuery(e.target.value);
                  if (lookupError) setLookupError(null);
                }}
                placeholder={
                  lang === 'en'
                    ? 'Enter booking code (RSV-2612-01), phone, or name...'
                    : 'Masukkan kode booking (RSV-2612-01), nomor HP, atau nama...'
                }
                className="min-h-[44px] w-full rounded-control border border-line-strong bg-surface py-2 pr-3.5 pl-10 text-sm text-ink placeholder:text-ink-muted/75 focus:border-accent"
              />
            </div>
            <Button
              type="submit"
              variant="secondary"
              className="w-full whitespace-nowrap sm:w-auto"
            >
              {lang === 'en' ? 'Check Reservation' : 'Cek Reservasi'}
            </Button>
          </div>
          {lookupError && (
            <p
              role="alert"
              className="flex items-center gap-2 text-xs font-medium text-danger"
            >
              <WarningCircle size={15} weight="bold" aria-hidden="true" />
              <span>{lookupError}</span>
            </p>
          )}
        </form>
      </ScrollReveal>

      {/* Syarat & Ketentuan Reservasi */}
      <ScrollReveal immediate delay={0.08} className="mb-8">
        <section className="space-y-3 rounded-card border border-accent/30 bg-accent-soft/50 p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-accent">
            <Info size={16} weight="bold" aria-hidden="true" />
            <span>
              {lang === 'en'
                ? 'Table Reservation Policy'
                : 'Syarat & Ketentuan Reservasi Meja'}
            </span>
          </div>
          <ul className="grid gap-2 text-xs leading-relaxed text-ink sm:grid-cols-3 sm:gap-4">
            <li className="rounded-control border border-line bg-elevated/90 p-3">
              <p className="font-semibold text-ink">
                1. Deposit QRIS atau Tautan Pesanan
              </p>
              <p className="mt-1 text-ink-muted">
                Tidak wajib pesan menu dulu: pilih <strong>Deposit QRIS {formatIDR(RESERVATION_DEPOSIT_PER_GUEST)}/tamu</strong> (100% jadi potongan belanja di bar), atau <strong>Bebas Deposit Rp 0</strong> bila sudah punya pesanan menu aktif.
              </p>
            </li>
            <li className="rounded-control border border-line bg-elevated/90 p-3">
              <p className="font-semibold text-ink">2. Toleransi 15 Menit</p>
              <p className="mt-1 text-ink-muted">
                Meja ditahan maksimal 15 menit setelah jadwal kunjungan. Lewat batas waktu tanpa konfirmasi, meja dapat dialihkan ke tamu walk-in.
              </p>
            </li>
            <li className="rounded-control border border-line bg-elevated/90 p-3">
              <p className="font-semibold text-ink">3. Pembatalan &amp; Keamanan</p>
              <p className="mt-1 text-ink-muted">
                Perubahan jadwal maksimal 2 jam sebelumnya. Tiket reservasi memuat kode QR &amp; hash verifikasi unik untuk keamanan di kasir.
              </p>
            </li>
          </ul>
        </section>
      </ScrollReveal>

      <ScrollReveal immediate delay={0.12}>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-8 rounded-card border border-line bg-elevated p-5 sm:p-8"
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <KalaDatePicker
              label={t.reservation.dateLabel}
              min={todayStr}
              value={date}
              onChange={setDate}
              error={errors.date}
              lang={lang}
            />

            <KalaSelect
              label={t.reservation.timeSlotLabel}
              options={timeOptions}
              value={timeSlot}
              onChange={setTimeSlot}
              error={errors.timeSlot}
            />

            <KalaSelect
              label={t.reservation.guestCountLabel}
              options={guestOptions}
              value={guestCount}
              onChange={setGuestCount}
            />
          </div>

          <fieldset className="space-y-3">
            <legend className="text-sm font-medium text-ink">
              {t.reservation.areaLabel}
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              {(
                [
                  {
                    id: 'indoor' as const,
                    title: t.reservation.areaIndoorTitle,
                    desc: t.reservation.areaIndoorDesc,
                    img: '/images/space-indoor.webp',
                  },
                  {
                    id: 'outdoor' as const,
                    title: t.reservation.areaOutdoorTitle,
                    desc: t.reservation.areaOutdoorDesc,
                    img: '/images/space-outdoor.webp',
                  },
                ] as const
              ).map((opt) => {
                const selected = area === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setArea(opt.id)}
                    className={cn(
                      'kala-pressable flex flex-col overflow-hidden rounded-card border text-left transition-colors',
                      selected
                        ? 'border-accent bg-accent-soft'
                        : 'border-line-strong bg-surface/60 hover:border-ink',
                    )}
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden border-b border-line sm:aspect-[4/3]">
                      <img
                        src={opt.img}
                        alt={opt.title}
                        width={1400}
                        height={1050}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex items-start justify-between gap-3 p-4">
                      <div>
                        <p className="text-base font-semibold text-ink">
                          {opt.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                          {opt.desc}
                        </p>
                      </div>
                      {selected && (
                        <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-ink">
                          <Check size={14} weight="bold" aria-hidden="true" />
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </fieldset>

          {/* Pilihan Syarat Reservasi: Deposit QRIS vs Tautkan Pesanan */}
          <fieldset className="space-y-3 rounded-card border border-line bg-surface/60 p-4 sm:p-5">
            <legend className="text-sm font-semibold text-ink">
              {lang === 'en'
                ? 'Choose Reservation Requirement'
                : 'Pilih Syarat Konfirmasi Meja'}
            </legend>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                aria-pressed={requirementMode === 'deposit-qris'}
                onClick={() => {
                  setRequirementMode('deposit-qris');
                  if (errors.linkedOrderCode) {
                    setErrors({ ...errors, linkedOrderCode: '' });
                  }
                }}
                className={cn(
                  'kala-pressable flex flex-col items-start gap-1.5 rounded-control border p-3.5 text-left transition-colors',
                  requirementMode === 'deposit-qris'
                    ? 'border-accent bg-accent-soft text-ink'
                    : 'border-line-strong bg-elevated text-ink hover:border-accent',
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                    <QrCode size={16} weight="bold" aria-hidden="true" className="text-accent" />
                    <span>Deposit QRIS (Simulasi)</span>
                  </span>
                  <span className="tabular-mono text-xs font-bold text-accent">
                    {formatIDR(depositAmount)}
                  </span>
                </div>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Reservasi langsung tanpa pesan menu dulu. Deposit {formatIDR(RESERVATION_DEPOSIT_PER_GUEST)} x {parsedGuestCount} tamu jadi saldo belanja di kasir.
                </p>
              </button>

              <button
                type="button"
                aria-pressed={requirementMode === 'linked-order'}
                onClick={() => setRequirementMode('linked-order')}
                className={cn(
                  'kala-pressable flex flex-col items-start gap-1.5 rounded-control border p-3.5 text-left transition-colors',
                  requirementMode === 'linked-order'
                    ? 'border-accent bg-accent-soft text-ink'
                    : 'border-line-strong bg-elevated text-ink hover:border-accent',
                )}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold">
                    <Receipt size={16} weight="bold" aria-hidden="true" className="text-accent" />
                    <span>Sudah Pesan Menu</span>
                  </span>
                  <Badge tone="success">Bebas Deposit</Badge>
                </div>
                <p className="text-xs leading-relaxed text-ink-muted">
                  Tautkan kode pesanan aktif Anda (`KALA-...`) untuk reservasi meja tanpa biaya deposit tambahan.
                </p>
              </button>
            </div>

            {requirementMode === 'linked-order' && (
              <div className="pt-2">
                {eligibleOrders.length > 0 ? (
                  <KalaSelect
                    label="Pilih Pesanan Menu Anda"
                    options={orderOptions}
                    value={linkedOrderCode}
                    onChange={setLinkedOrderCode}
                    error={errors.linkedOrderCode}
                  />
                ) : (
                  <div className="flex flex-col gap-3 rounded-control border border-warning/40 bg-warning-bg p-3.5 text-xs text-ink sm:flex-row sm:items-center sm:justify-between">
                    <p>
                      Belum ada pesanan menu aktif di perangkat ini. Pesan menu dulu agar bebas deposit, atau gunakan opsi Deposit QRIS.
                    </p>
                    <AppLink
                      to="/menu"
                      className="kala-btn-primary inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-control px-4 py-2 text-xs font-semibold"
                    >
                      <span>Pesan Menu Dulu</span>
                      <ArrowRight size={14} weight="bold" aria-hidden="true" />
                    </AppLink>
                  </div>
                )}
              </div>
            )}
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              id="reservation-guest-name"
              name="guestName"
              autoComplete="name"
              label={t.reservation.guestNameLabel}
              placeholder={t.reservation.guestNamePlaceholder}
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              error={errors.guestName}
              maxLength={60}
            />
            <Input
              id="reservation-guest-contact"
              name="guestContact"
              inputMode="tel"
              autoComplete="tel"
              label={t.reservation.guestContactLabel}
              placeholder={t.reservation.guestContactPlaceholder}
              value={guestContact}
              onChange={(e) => setGuestContact(e.target.value)}
              error={errors.guestContact}
              maxLength={80}
            />
          </div>

          <Textarea
            label={t.reservation.notesLabel}
            placeholder={t.reservation.notesPlaceholder}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={240}
          />

          <div className="space-y-2 border-t border-line pt-5">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-ink sm:text-sm">
              <input
                id="reservation-agree-terms"
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => {
                  setAgreedTerms(e.target.checked);
                  if (errors.agreedTerms) {
                    setErrors({ ...errors, agreedTerms: '' });
                  }
                }}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
              />
              <span>
                Saya menyetujui syarat reservasi KALA ROASTERY (toleransi keterlambatan 15 menit serta ketentuan deposit / tautan pesanan).
              </span>
            </label>
            {errors.agreedTerms && (
              <p role="alert" className="text-xs font-medium text-danger">
                {errors.agreedTerms}
              </p>
            )}
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full whitespace-nowrap sm:w-auto"
              leftIcon={
                requirementMode === 'deposit-qris' ? (
                  <QrCode size={18} weight="bold" aria-hidden="true" />
                ) : (
                  <CalendarCheck size={18} weight="bold" aria-hidden="true" />
                )
              }
            >
              {requirementMode === 'deposit-qris'
                ? `Lanjut Deposit QRIS • ${formatIDR(depositAmount)}`
                : t.reservation.submitButton}
            </Button>
          </div>
        </form>
      </ScrollReveal>

      {reservations.length > 0 && (
        <section className="mt-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-medium text-ink">
              {t.reservation.myReservationsTitle}
            </h2>
            <span className="tabular-mono rounded-badge bg-surface px-2.5 py-0.5 text-xs font-semibold text-ink-muted">
              {reservations.length}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {reservations.slice(0, 6).map((res) => (
              <div
                key={res.id}
                className="flex flex-col justify-between gap-3 rounded-card border border-line bg-elevated p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="tabular-mono text-sm font-bold text-ink">
                      {res.bookingCode}
                    </p>
                    <p className="truncate text-xs text-ink-muted">
                      {res.guestName} • {res.guestContact}
                    </p>
                  </div>
                  <Badge tone={getReservationStatusTone(res.status)}>
                    {getReservationStatusLabel(res.status, lang)}
                  </Badge>
                </div>

                <p className="tabular-mono text-xs text-ink-muted">
                  {res.date} • {res.timeSlot} WIB •{' '}
                  {res.area === 'indoor' ? 'Indoor' : 'Outdoor'} ({res.guestCount}{' '}
                  {lang === 'en' ? 'guests' : 'tamu'})
                </p>

                <div className="border-t border-line pt-2.5">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={
                      <DownloadSimple size={15} weight="bold" aria-hidden="true" />
                    }
                    onClick={() => setInspectReservationId(res.id)}
                    className="w-full whitespace-nowrap"
                  >
                    {lang === 'en'
                      ? 'View Pass & Download'
                      : 'Lihat Tiket & Unduh'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      <QrisPaymentModal
        open={depositQrisOpen}
        onClose={() => setDepositQrisOpen(false)}
        title="Deposit Reservasi via QRIS (Simulasi)"
        subtitle={`Deposit ${formatIDR(RESERVATION_DEPOSIT_PER_GUEST)} x ${parsedGuestCount} tamu (100% potongan belanja di bar).`}
        amount={depositAmount}
        payerName={guestName}
        onPaymentComplete={handleDepositComplete}
      />

      <KalaModal
        open={Boolean(inspectedReservation)}
        onClose={() => setInspectReservationId(null)}
        title={
          inspectedReservation
            ? `${lang === 'en' ? 'Reservation Pass' : 'Tiket Reservasi'} ${inspectedReservation.bookingCode}`
            : ''
        }
        closeLabel={t.menu.closeModal}
      >
        {inspectedReservation && (
          <div className="space-y-5">
            <PaymentProofCard
              paymentStatus={inspectedReservation.paymentStatus}
              proof={inspectedReservation.paymentProof}
              linkedOrderCode={inspectedReservation.linkedOrderCode}
              lang={lang}
            />
            <ReservationPassPreview
              ref={modalPassRef}
              reservation={inspectedReservation}
            />
            <ReservationPassActions
              passRef={modalPassRef}
              bookingCode={inspectedReservation.bookingCode}
            />
          </div>
        )}
      </KalaModal>
    </div>
  );
}
