import { useRef, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  Check,
  CheckCircle,
  DownloadSimple,
  MagnifyingGlass,
  Ticket,
  WarningCircle,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { reservationSchema } from '@/lib/validation';
import { useTranslation } from '@/i18n/useTranslation';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useUiStore } from '@/store/useUiStore';
import { AppLink } from '@/components/ui/AppLink';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { KalaDatePicker } from '@/components/ui/KalaDatePicker';
import { KalaModal } from '@/components/ui/KalaModal';
import { KalaSelect } from '@/components/ui/KalaSelect';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import {
  ReservationPassActions,
  ReservationPassPreview,
  getReservationStatusLabel,
  getReservationStatusTone,
} from '@/components/reservation/ReservationPassPreview';
import type { TableArea } from '@/types/domain';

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
  const pushToast = useUiStore((s) => s.pushToast);

  const todayStr = getTodayDateString();
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState('10:00');
  const [guestCount, setGuestCount] = useState('2');
  const [area, setArea] = useState<TableArea>('indoor');
  const [guestName, setGuestName] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmedId, setConfirmedId] = useState<string | null>(null);

  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [inspectReservationId, setInspectReservationId] = useState<string | null>(
    null,
  );

  const confirmedPassRef = useRef<HTMLDivElement>(null);
  const modalPassRef = useRef<HTMLDivElement>(null);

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

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrors({});

    const parsed = reservationSchema.safeParse({
      guestName,
      guestContact,
      date,
      timeSlot,
      guestCount: Number.parseInt(guestCount, 10),
      area,
      notes,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form');
        if (!nextErrors[key]) {
          nextErrors[key] = issue.message;
        }
      }
      setErrors(nextErrors);
      return;
    }

    const created = createReservation(parsed.data);
    setConfirmedId(created.id);
    pushToast({
      tone: 'success',
      title: `${t.reservation.confirmedTitle}: ${created.bookingCode}`,
      description:
        lang === 'en'
          ? 'Saved locally on this device so you can check or download anytime.'
          : 'Otomatis tersimpan di perangkat ini agar bisa dicek dan diunduh kapan saja.',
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

          <div className="no-print flex flex-wrap justify-center gap-3 border-t border-line pt-5">
            <Button
              variant="secondary"
              onClick={() => {
                setConfirmedId(null);
                setGuestName('');
                setGuestContact('');
                setNotes('');
              }}
            >
              {t.reservation.makeAnother}
            </Button>
            <AppLink
              to="/menu"
              className="kala-btn-secondary inline-flex min-h-[44px] items-center gap-2 rounded-control px-4 py-2 text-sm font-medium text-ink"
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
      <ScrollReveal immediate delay={0.05} className="mb-8">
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
            <Button type="submit" variant="secondary" className="sm:w-auto">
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

      <ScrollReveal immediate delay={0.1}>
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

          <div className="flex justify-end border-t border-line pt-5">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full sm:w-auto"
              leftIcon={<CalendarCheck size={18} weight="bold" aria-hidden="true" />}
            >
              {t.reservation.submitButton}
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
                    className="w-full"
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
