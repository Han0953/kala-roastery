import {
  ArrowRight,
  CalendarCheck,
  Clock,
  Compass,
  EnvelopeSimple,
  MapPin,
  Phone,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { isCafeOpenNow, padHour } from '@/lib/format';
import { useTranslation } from '@/i18n/useTranslation';
import { useCmsStore } from '@/store/useCmsStore';
import { AppLink } from '@/components/ui/AppLink';
import { ScrollReveal } from '@/components/motion/ScrollReveal';

export function LocationsPage() {
  const { t } = useTranslation();
  const cms = useCmsStore((s) => s.cms);
  const isOpenNow = isCafeOpenNow(cms.openHour, cms.closeHour);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <ScrollReveal immediate className="mb-10 max-w-2xl space-y-2.5">
        <h1
          style={{ fontSize: 'var(--text-page-title)' }}
          className="font-display font-medium leading-[1.1] tracking-[-0.02em] text-ink"
        >
          {t.locations.title}
        </h1>
        <p className="text-base text-ink-muted">{t.locations.subtitle}</p>
      </ScrollReveal>

      {/* Info Grid */}
      <ScrollReveal immediate delay={0.08} className="mb-10 grid gap-5 md:grid-cols-3">
        <div className="rounded-card border border-line bg-elevated p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
            <MapPin size={16} weight="bold" aria-hidden="true" className="text-accent" />
            <span>{t.locations.addressHeading}</span>
          </div>
          <p className="mt-3 text-base font-medium text-ink">{cms.addressLine}</p>
          <p className="mt-1 text-sm text-ink-muted">{cms.cityRegion}</p>
        </div>

        <div className="rounded-card border border-line bg-elevated p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
            <Clock size={16} weight="bold" aria-hidden="true" className="text-accent" />
            <span>{t.locations.hoursHeading}</span>
          </div>
          <p className="tabular-mono mt-3 text-base font-medium text-ink">
            {cms.openingHoursLabel}
          </p>
          <p className="mt-2 inline-flex items-center gap-2 text-xs font-semibold text-ink">
            <span
              aria-hidden="true"
              className={cn(
                'h-2 w-2 rounded-full',
                isOpenNow ? 'bg-success' : 'bg-danger',
              )}
            />
            <span>
              {isOpenNow
                ? t.status.openNow
                : `${t.status.closedOpensAt} ${padHour(cms.openHour)}`}
            </span>
          </p>
        </div>

        <div className="rounded-card border border-line bg-elevated p-5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
            <Phone size={16} weight="bold" aria-hidden="true" className="text-accent" />
            <span>{t.locations.contactHeading}</span>
          </div>
          <p className="tabular-mono mt-3 text-base font-medium text-ink">
            {cms.contactPhone}
          </p>
          <p className="tabular-mono mt-1 flex items-start gap-1.5 break-all text-sm text-ink-muted sm:break-normal">
            <EnvelopeSimple size={15} aria-hidden="true" className="mt-0.5 shrink-0" />
            <span>{cms.contactEmail}</span>
          </p>
        </div>
      </ScrollReveal>

      {/* Indoor & Outdoor Space Breakdown */}
      <ScrollReveal className="mb-10 space-y-5">
        <h2 className="font-display text-2xl font-medium text-ink">
          {t.locations.spacesHeading}
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          <article className="overflow-hidden rounded-card border border-line bg-elevated">
            <img
              src="/images/space-indoor.webp"
              alt={t.locations.indoorHeading}
              width={1400}
              height={1050}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full object-cover sm:aspect-[4/3]"
            />
            <div className="space-y-3 p-5 sm:p-6">
              <h3 className="text-xl font-medium text-ink">
                {t.locations.indoorHeading}
              </h3>
              <ul className="space-y-2 text-sm text-ink-muted">
                {t.locations.indoorPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>

          <article className="overflow-hidden rounded-card border border-line bg-elevated">
            <img
              src="/images/space-outdoor.webp"
              alt={t.locations.outdoorHeading}
              width={1400}
              height={1050}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full object-cover sm:aspect-[4/3]"
            />
            <div className="space-y-3 p-5 sm:p-6">
              <h3 className="text-xl font-medium text-ink">
                {t.locations.outdoorHeading}
              </h3>
              <ul className="space-y-2 text-sm text-ink-muted">
                {t.locations.outdoorPoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent"
                    />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>
      </ScrollReveal>

      {/* Architectural Schematic Map & Directions */}
      <ScrollReveal>
        <section className="grid items-center gap-6 rounded-card border border-line bg-surface/80 p-6 sm:p-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-accent">
            <Compass size={18} weight="bold" aria-hidden="true" />
            <span>{t.locations.mapTitle}</span>
          </div>
          <p className="tabular-mono text-sm font-semibold text-ink">
            {t.locations.mapCoords}
          </p>
          <p className="max-w-[56ch] text-sm leading-relaxed text-ink-muted">
            {t.locations.mapDirectionsHint}
          </p>
          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap">
            <AppLink
              to="/reservation"
              className="kala-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-control px-5 py-2.5 text-sm font-medium sm:w-auto"
            >
              <CalendarCheck size={17} weight="bold" aria-hidden="true" />
              <span>{t.locations.ctaReserve}</span>
            </AppLink>
            <AppLink
              to="/menu"
              className="kala-btn-secondary inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-control px-5 py-2.5 text-sm font-medium sm:w-auto"
            >
              <span>{t.locations.ctaOrder}</span>
              <span className="kala-btn-icon-right inline-flex shrink-0 transition-transform duration-200 ease-[var(--ease-out)]">
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </span>
            </AppLink>
          </div>
        </div>

        <div className="lg:col-span-5">
          <svg
            role="img"
            aria-label="Peta skematik akses Jl. Ciumbuleuit No. 48 Bandung"
            viewBox="0 0 360 220"
            className="w-full rounded-card border border-line bg-elevated"
          >
            <rect x="0" y="0" width="360" height="220" fill="none" />
            <path
              d="M20 165 Q 140 155 340 120"
              stroke="var(--border-strong)"
              strokeWidth="6"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M175 18 L 195 205"
              stroke="var(--border-strong)"
              strokeWidth="10"
              fill="none"
              strokeLinecap="round"
            />
            <path
              d="M195 95 L 285 88"
              stroke="var(--border-subtle)"
              strokeWidth="5"
              fill="none"
              strokeLinecap="round"
            />
            <circle cx="212" cy="82" r="14" fill="var(--accent-soft)" />
            <circle cx="212" cy="82" r="6" fill="var(--accent)" />
            <text
              x="232"
              y="78"
              fill="var(--text-primary)"
              fontSize="11"
              fontFamily="var(--kala-font-mono)"
              fontWeight="600"
            >
              KALA ROASTERY
            </text>
            <text
              x="232"
              y="93"
              fill="var(--text-secondary)"
              fontSize="9.5"
              fontFamily="var(--kala-font-mono)"
            >
              NO. 48 • CIUMBULEUIT
            </text>
            <text
              x="32"
              y="186"
              fill="var(--text-secondary)"
              fontSize="9"
              fontFamily="var(--kala-font-mono)"
            >
              SIMPANG CIUMBULEUIT (150M)
            </text>
          </svg>
        </div>
        </section>
      </ScrollReveal>
    </div>
  );
}
