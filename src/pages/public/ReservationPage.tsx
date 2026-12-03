import { useState, type FormEvent } from 'react';
import { ArrowRight, CalendarCheck, Check, CheckCircle } from '@phosphor-icons/react';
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
import { KalaSelect } from '@/components/ui/KalaSelect';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import type { Reservation, TableArea } from '@/types/domain';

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
  const [confirmed, setConfirmed] = useState<Reservation | null>(null);

  const timeOptions = TIME_SLOTS.map((slot) => ({
    value: slot,
    label: `${slot} WIB`,
  }));

  const guestOptions = Array.from({ length: 12 }, (_, idx) => {
    const count = idx + 1;
    return {
      value: String(count),
      label: `${count} orang`,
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
    setConfirmed(created);
    pushToast({
      tone: 'success',
      title: `${t.reservation.confirmedTitle}: ${created.bookingCode}`,
    });
  };

  if (confirmed) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="space-y-6 rounded-card border border-line bg-elevated p-6 sm:p-8">
          <div className="flex items-start gap-3">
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
                {t.reservation.confirmedBody}
              </p>
            </div>
          </div>

          <div className="rounded-control border border-line bg-surface/75 p-4 text-center">
            <p className="tabular-mono text-xs uppercase tracking-[0.08em] text-ink-muted">
              {t.reservation.bookingCodeLabel}
            </p>
            <p className="tabular-mono mt-1 text-2xl font-bold text-accent">
              {confirmed.bookingCode}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-4 border-y border-line py-4 text-sm">
            <div>
              <dt className="text-xs text-ink-muted">{t.reservation.guestNameLabel}</dt>
              <dd className="mt-0.5 font-medium text-ink">{confirmed.guestName}</dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">{t.reservation.areaLabel}</dt>
              <dd className="mt-0.5 font-medium text-ink">
                {confirmed.area === 'indoor' ? 'Indoor' : 'Outdoor'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">{t.reservation.dateLabel}</dt>
              <dd className="tabular-mono mt-0.5 font-medium text-ink">
                {confirmed.date}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-ink-muted">{t.reservation.timeSlotLabel}</dt>
              <dd className="tabular-mono mt-0.5 font-medium text-ink">
                {confirmed.timeSlot} WIB ({confirmed.guestCount} tamu)
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              onClick={() => {
                setConfirmed(null);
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

      <ScrollReveal immediate delay={0.08}>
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
          <h2 className="font-display text-xl font-medium text-ink">
            {t.reservation.myReservationsTitle}
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {reservations.slice(0, 4).map((res) => (
              <div
                key={res.id}
                className="flex flex-col justify-between gap-3 rounded-card border border-line bg-elevated p-4"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="tabular-mono text-sm font-bold text-ink">
                      {res.bookingCode}
                    </p>
                    <p className="text-xs text-ink-muted">{res.guestName}</p>
                  </div>
                  <Badge
                    tone={
                      res.status === 'cancelled'
                        ? 'danger'
                        : res.status === 'confirmed' || res.status === 'completed'
                          ? 'success'
                          : 'warning'
                    }
                  >
                    {res.status}
                  </Badge>
                </div>
                <p className="tabular-mono text-xs text-ink-muted">
                  {res.date} • {res.timeSlot} WIB •{' '}
                  {res.area === 'indoor' ? 'Indoor' : 'Outdoor'} ({res.guestCount}{' '}
                  {lang === 'en' ? 'guests' : 'tamu'})
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
