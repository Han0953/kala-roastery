import { useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowRight, CalendarCheck, MapPin, QrCode } from '@phosphor-icons/react';
import { ORIGIN_STORIES } from '@/data/seed';
import { cn } from '@/lib/cn';
import { isCafeOpenNow, padHour } from '@/lib/format';
import { useTranslation } from '@/i18n/useTranslation';
import { useCatalogStore } from '@/store/useCatalogStore';
import { useCmsStore } from '@/store/useCmsStore';
import { AppLink } from '@/components/ui/AppLink';
import { BatchStamp } from '@/components/ui/BatchStamp';
import { MenuCard } from '@/components/menu/MenuCard';
import { MenuDetailModal } from '@/components/menu/MenuDetailModal';
import { EditorialImageCard } from '@/components/motion/EditorialImageCard';
import { OriginMarquee } from '@/components/motion/OriginMarquee';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import type { MenuItem, RoastLevel } from '@/types/domain';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const ROAST_LEVELS: RoastLevel[] = ['Light', 'Medium-Light', 'Medium', 'Medium-Dark'];

function SpecScaleBar({ label, value }: { label: string; value: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="tabular-mono w-24 text-xs text-ink-muted">{label}</span>
      <div
        role="img"
        aria-label={`${label}: ${value} dari 5`}
        className="flex flex-1 items-center gap-1.5"
      >
        {[1, 2, 3, 4, 5].map((step) => (
          <span
            key={step}
            className={cn(
              'h-2 flex-1 rounded-full transition-colors duration-200',
              step <= value ? 'bg-accent' : 'bg-line',
            )}
          />
        ))}
      </div>
      <span className="tabular-mono w-7 text-right text-xs font-semibold text-ink">
        {value}/5
      </span>
    </div>
  );
}

export function HomePage() {
  const { lang, t } = useTranslation();
  const cms = useCmsStore((s) => s.cms);
  const items = useCatalogStore((s) => s.items);

  const pageRef = useRef<HTMLDivElement>(null);
  const [activeOriginId, setActiveOriginId] = useState<string>(
    ORIGIN_STORIES[0]?.id ?? 'origin-gayo',
  );
  const [selectedMenuItem, setSelectedMenuItem] = useState<MenuItem | null>(null);

  const activeOrigin = useMemo(
    () =>
      ORIGIN_STORIES.find((o) => o.id === activeOriginId) ?? ORIGIN_STORIES[0]!,
    [activeOriginId],
  );

  const featuredPrimary = useMemo(() => {
    const featured = items.filter((i) => i.isFeatured);
    return featured[0] ?? items[0] ?? null;
  }, [items]);

  const curatedSecondary = useMemo(() => {
    const featured = items.filter((i) => i.isFeatured);
    const pool = featured.length > 1 ? featured.slice(1, 5) : items.slice(1, 5);
    if (pool.length >= 4) return pool.slice(0, 4);
    const extras = items.filter(
      (i) => i.id !== featuredPrimary?.id && !pool.some((p) => p.id === i.id),
    );
    return [...pool, ...extras].slice(0, 4);
  }, [items, featuredPrimary]);

  useGSAP(
    () => {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const mm = gsap.matchMedia();

      if (!reduced) {
        mm.add('(min-width: 768px)', () => {
          gsap.fromTo(
            '.kala-hero-bg',
            { yPercent: 0, scale: 1.07 },
            {
              yPercent: 14,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.kala-hero-section',
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            },
          );

          gsap.to('.kala-hero-copy', {
            yPercent: -8,
            ease: 'none',
            scrollTrigger: {
              trigger: '.kala-hero-section',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });

          gsap.to('.kala-hero-inset', {
            yPercent: -14,
            ease: 'none',
            scrollTrigger: {
              trigger: '.kala-hero-section',
              start: 'top top',
              end: 'bottom top',
              scrub: true,
            },
          });

          gsap.fromTo(
            '.kala-space-indoor',
            { yPercent: -4 },
            {
              yPercent: 4,
              ease: 'none',
              scrollTrigger: {
                trigger: '.kala-spaces-section',
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );

          gsap.fromTo(
            '.kala-space-outdoor',
            { yPercent: 4 },
            {
              yPercent: -4,
              ease: 'none',
              scrollTrigger: {
                trigger: '.kala-spaces-section',
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        });

        mm.add('(max-width: 767px)', () => {
          gsap.fromTo(
            '.kala-hero-bg',
            { yPercent: 0, scale: 1.04 },
            {
              yPercent: 7,
              scale: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.kala-hero-section',
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            },
          );
        });
      }

      ORIGIN_STORIES.forEach((origin) => {
        ScrollTrigger.create({
          trigger: `[data-origin-id="${origin.id}"]`,
          start: 'top 52%',
          end: 'bottom 48%',
          onEnter: () => setActiveOriginId(origin.id),
          onEnterBack: () => setActiveOriginId(origin.id),
        });
      });

      return () => mm.revert();
    },
    { scope: pageRef },
  );

  const heroHeadline = lang === 'en' ? cms.heroHeadlineEn : cms.heroHeadlineId;
  const heroSubheadline =
    lang === 'en' ? cms.heroSubheadlineEn : cms.heroSubheadlineId;
  const storyExcerpt = lang === 'en' ? cms.storyExcerptEn : cms.storyExcerptId;
  const isOpenNow = isCafeOpenNow(cms.openHour, cms.closeHour);

  return (
    <div ref={pageRef}>
      {/* BAB 1: HERO DIMENSIONAL PARALLAX */}
      <section className="kala-hero-section relative flex min-h-[82svh] items-end overflow-hidden border-b border-line bg-[#14110F] sm:items-center">
        <div className="kala-hero-bg absolute inset-0 overflow-hidden will-change-transform">
          <img
            src="/images/hero-bar-wide.webp"
            alt="Bar seduh kopi minimalis KALA ROASTERY bermaterial kayu walnut dan batu travertine"
            width={1920}
            height={1080}
            loading="eager"
            fetchPriority="high"
            className="h-full w-full object-cover object-center"
          />
        </div>

        {/* Directional scrim strictly behind text column for 4.5:1+ legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#14110F]/90 via-[#14110F]/55 to-[#14110F]/20 lg:bg-gradient-to-r lg:from-[#14110F]/86 lg:via-[#14110F]/52 lg:to-transparent"
        />

        <div className="relative z-10 mx-auto grid w-full max-w-7xl items-end gap-8 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="kala-hero-copy space-y-6 lg:col-span-7">
            <p className="tabular-mono text-xs font-medium uppercase tracking-[0.12em] text-[#E5D9C8]">
              {t.home.heroBatchLabel}
            </p>

            <h1
              style={{ fontSize: 'var(--text-hero)' }}
              className="font-display font-medium leading-[1.04] tracking-[-0.03em] text-[#FFFDF9]"
            >
              {heroHeadline}
            </h1>

            <p
              style={{ fontSize: 'var(--text-lead)' }}
              className="max-w-[54ch] leading-[1.65] text-[#F3ECE1]/90"
            >
              {heroSubheadline}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <AppLink
                to="/menu"
                className="kala-pressable inline-flex min-h-[48px] items-center gap-2.5 rounded-control bg-accent px-6 py-3 text-base font-medium text-accent-ink hover:bg-accent-hover"
              >
                <span>{t.home.heroCtaPrimary}</span>
                <ArrowRight size={18} weight="bold" aria-hidden="true" />
              </AppLink>

              <AppLink
                to="/scan"
                className="kala-pressable inline-flex min-h-[48px] items-center gap-2.5 rounded-control border border-[#F3ECE1]/45 bg-[#14110F]/55 px-5 py-3 text-base font-medium text-[#FFFDF9] backdrop-blur-sm hover:bg-[#14110F]/80"
              >
                <QrCode size={18} weight="bold" aria-hidden="true" />
                <span>{t.home.heroCtaSecondary}</span>
              </AppLink>
            </div>
          </div>

          <div className="kala-hero-inset hidden lg:col-span-5 lg:flex lg:justify-end">
            <div className="w-64 overflow-hidden rounded-card border border-[#F3ECE1]/25 bg-[#1E1916]/90 p-2.5 shadow-2xl">
              <div className="aspect-[4/5] overflow-hidden rounded-[calc(var(--kala-radius-card)-6px)]">
                <img
                  src="/images/hero-pour-closeup.webp"
                  alt="Tangan barista menuang air panas dari gooseneck kettle ke dripper V60"
                  width={1080}
                  height={1350}
                  loading="eager"
                  fetchPriority="high"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="mt-2.5 flex items-center justify-between px-1 text-[11px] text-[#E5D9C8]">
                <span className="tabular-mono uppercase tracking-[0.06em]">
                  92 C • V60
                </span>
                <span className="tabular-mono">{cms.openingHoursLabel}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <OriginMarquee />

      {/* BAB 2: DARI BIJI HIJAU KE DRUM SANGRAI */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <ScrollReveal mode="clip-up">
              <EditorialImageCard
                src="/images/story-roaster-drum.webp"
                alt="Biji kopi sangrai cokelat tua turun ke cooling tray mesin drum roaster"
                width={1400}
                height={1050}
                aspectClass="aspect-[4/3]"
                batchCode="ROAST-11M"
                batchMeta="FIRST CRACK 198 C"
                hoverLabel={t.home.hoverReadChapter}
              />
            </ScrollReveal>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <ScrollReveal>
              <p className="tabular-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
                {t.home.chapter2Eyebrow}
              </p>
              <h2
                style={{ fontSize: 'var(--text-section)' }}
                className="mt-2 font-display font-medium leading-[1.12] tracking-[-0.02em] text-ink"
              >
                {t.home.chapter2Title}
              </h2>
            </ScrollReveal>

            <ScrollReveal delay={0.08}>
              <div className="max-w-[62ch] space-y-4 text-left text-base leading-[1.68] text-ink-muted">
                <p>{storyExcerpt}</p>
                <p>{t.home.chapter2Body2}</p>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.14}>
              <a
                href="#bab-origin"
                className="inline-flex min-h-[44px] items-center gap-2 border-b border-accent pb-1 text-sm font-semibold text-ink hover:text-accent"
              >
                <span>{t.home.chapter2Bridge}</span>
                <ArrowRight size={16} weight="bold" aria-hidden="true" />
              </a>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* BAB 3: PUNCAK CERITA - EMPAT DATARAN TINGGI NUSANTARA + INTERACTIVE SPEC LENS */}
      <section
        id="bab-origin"
        className="border-y border-line bg-surface/65 py-16 sm:py-28"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 max-w-2xl space-y-3 sm:mb-14">
            <h2
              style={{ fontSize: 'var(--text-section)' }}
              className="font-display font-medium leading-[1.12] tracking-[-0.02em] text-ink"
            >
              {t.home.chapter3Title}
            </h2>
            <p className="text-base leading-relaxed text-ink-muted">
              {t.home.chapter3Subtitle}
            </p>
          </div>

          {/* Mobile Origin Selector */}
          <div className="mb-6 flex flex-wrap gap-2 lg:hidden">
            {ORIGIN_STORIES.map((origin) => {
              const active = origin.id === activeOrigin.id;
              return (
                <button
                  key={origin.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveOriginId(origin.id)}
                  className={cn(
                    'kala-pressable min-h-[44px] rounded-control border px-3.5 py-2 text-sm font-medium',
                    active
                      ? 'border-accent bg-accent text-accent-ink'
                      : 'border-line-strong bg-elevated text-ink',
                  )}
                >
                  {origin.regionName}
                </button>
              );
            })}
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Sticky Interactive Origin & Extraction Spec Lens */}
            <div className="lg:col-span-5">
              <div className="rounded-card border border-line bg-elevated p-5 sm:p-6 lg:sticky lg:top-24">
                <div className="mb-4 overflow-hidden rounded-[calc(var(--kala-radius-card)-4px)] border border-line">
                  <img
                    src="/images/story-origin-beans.webp"
                    alt="Biji kopi single origin Nusantara di dalam mangkuk cupping keramik"
                    width={1200}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
                  <div>
                    <p className="tabular-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                      {activeOrigin.province}
                    </p>
                    <h3 className="text-2xl font-medium text-ink">
                      {activeOrigin.regionName}
                    </h3>
                  </div>
                  <BatchStamp code={activeOrigin.batchCode} />
                </div>

                <dl className="mt-4 grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-control border border-line bg-surface/65 p-2.5">
                    <dt className="tabular-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                      {t.home.specAltitude}
                    </dt>
                    <dd className="tabular-mono mt-1 font-semibold text-ink">
                      {activeOrigin.altitude}
                    </dd>
                  </div>
                  <div className="rounded-control border border-line bg-surface/65 p-2.5">
                    <dt className="tabular-mono text-[10px] uppercase tracking-[0.06em] text-ink-muted">
                      {t.home.specProcess}
                    </dt>
                    <dd className="mt-1 font-semibold text-ink">
                      {activeOrigin.process}
                    </dd>
                  </div>
                </dl>

                {/* Roast Level Spectrum Indicator */}
                <div className="mt-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="tabular-mono text-ink-muted">
                      {t.home.specRoast}
                    </span>
                    <span className="tabular-mono font-semibold text-ink">
                      {activeOrigin.roastLevel}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {ROAST_LEVELS.map((lvl) => (
                      <span
                        key={lvl}
                        className={cn(
                          'h-2 rounded-badge border',
                          lvl === activeOrigin.roastLevel
                            ? 'border-accent bg-accent'
                            : 'border-line bg-surface',
                        )}
                      />
                    ))}
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 border-t border-line pt-4">
                  <SpecScaleBar
                    label={t.home.specAcidity}
                    value={activeOrigin.acidity}
                  />
                  <SpecScaleBar label={t.home.specBody} value={activeOrigin.body} />
                  <SpecScaleBar
                    label={t.home.specSweetness}
                    value={activeOrigin.sweetness}
                  />
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {activeOrigin.notes.map((note) => (
                    <span
                      key={note}
                      className="rounded-badge border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink"
                    >
                      {note}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5 border-t border-line pt-4">
                  <AppLink
                    to={`/menu?item=${encodeURIComponent(activeOrigin.recommendedMenuSlug)}`}
                    className="kala-pressable inline-flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-control bg-accent px-4 py-2 text-sm font-medium text-accent-ink hover:bg-accent-hover"
                  >
                    <span>{t.home.chapter3MenuCta}</span>
                    <ArrowRight size={15} weight="bold" aria-hidden="true" />
                  </AppLink>
                  <AppLink
                    to="/story"
                    className="kala-pressable inline-flex min-h-[44px] items-center justify-center rounded-control border border-line-strong bg-surface px-4 py-2 text-sm font-medium text-ink hover:bg-elevated"
                  >
                    {t.home.chapter3Cta}
                  </AppLink>
                </div>
              </div>
            </div>

            {/* 4 Highland Narrative Blocks */}
            <div className="space-y-5 lg:col-span-7">
              {ORIGIN_STORIES.map((origin) => {
                const isCurrent = origin.id === activeOrigin.id;
                return (
                  <article
                    key={origin.id}
                    data-origin-id={origin.id}
                    onClick={() => setActiveOriginId(origin.id)}
                    className={cn(
                      'cursor-pointer rounded-card border p-6 transition-colors duration-200 sm:p-8',
                      isCurrent
                        ? 'border-accent bg-elevated shadow-sm'
                        : 'border-line bg-elevated/60 hover:border-line-strong hover:bg-elevated',
                    )}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="tabular-mono text-xs font-medium uppercase tracking-[0.06em] text-accent">
                        {origin.province} • {origin.altitude}
                      </span>
                      <span className="tabular-mono text-xs text-ink-muted">
                        {origin.process}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-medium text-ink sm:text-3xl">
                      {origin.regionName}
                    </h3>

                    <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-ink-muted">
                      {lang === 'en' ? origin.summaryEn : origin.summaryId}
                    </p>

                    <p className="mt-4 border-t border-line pt-3 text-sm font-medium text-ink">
                      {lang === 'en' ? origin.brewUseEn : origin.brewUseId}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* BAB 4: KURASI MENU ANDALAN (ASYMMETRIC SHOWCASE) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-xl space-y-2">
            <h2
              style={{ fontSize: 'var(--text-section)' }}
              className="font-display font-medium leading-[1.12] tracking-[-0.02em] text-ink"
            >
              {t.home.chapter4Title}
            </h2>
            <p className="text-base text-ink-muted">{t.home.chapter4Subtitle}</p>
          </div>
          <AppLink
            to="/menu"
            className="kala-pressable inline-flex min-h-[44px] items-center gap-2 rounded-control border border-line-strong bg-elevated px-4 py-2 text-sm font-medium text-ink hover:border-accent"
          >
            <span>{t.home.chapter4AllMenu}</span>
            <ArrowRight size={16} weight="bold" aria-hidden="true" />
          </AppLink>
        </div>

        <div className="space-y-6">
          {featuredPrimary && (
            <ScrollReveal>
              <MenuCard
                item={featuredPrimary}
                variant="featured-wide"
                onSelect={setSelectedMenuItem}
              />
            </ScrollReveal>
          )}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {curatedSecondary.map((item, idx) => (
              <ScrollReveal key={item.id} delay={idx * 0.06}>
                <MenuCard item={item} onSelect={setSelectedMenuItem} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* BAB 5: RUANG INDOOR & OUTDOOR + CALM RESOLVE */}
      <section className="kala-spaces-section border-t border-line bg-surface/75 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              <div className="kala-space-indoor space-y-2.5">
                <EditorialImageCard
                  src="/images/space-indoor.webp"
                  alt="Sudut ruang duduk Indoor KALA ROASTERY dengan meja kayu jati dan tirai linen"
                  width={1400}
                  height={1050}
                  aspectClass="aspect-[4/3]"
                  batchCode="INDOOR"
                />
                <p className="tabular-mono text-xs text-ink-muted">
                  {t.home.chapter5IndoorCaption}
                </p>
              </div>

              <div className="kala-space-outdoor space-y-2.5 sm:mt-8">
                <EditorialImageCard
                  src="/images/space-outdoor.webp"
                  alt="Teras Outdoor teduh di bawah naungan tanaman tropis"
                  width={1400}
                  height={1050}
                  aspectClass="aspect-[4/3]"
                  batchCode="OUTDOOR"
                />
                <p className="tabular-mono text-xs text-ink-muted">
                  {t.home.chapter5OutdoorCaption}
                </p>
              </div>
            </div>

            <div className="space-y-6 lg:col-span-5">
              <ScrollReveal>
                <h2
                  style={{ fontSize: 'var(--text-section)' }}
                  className="font-display font-medium leading-[1.12] tracking-[-0.02em] text-ink"
                >
                  {t.home.chapter5Title}
                </h2>
                <p className="mt-4 max-w-[58ch] text-base leading-relaxed text-ink-muted">
                  {t.home.chapter5Body}
                </p>
              </ScrollReveal>

              <div className="rounded-card border border-line bg-elevated p-4">
                <div className="flex items-center justify-between gap-2 border-b border-line pb-2.5">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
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
                  </span>
                  <span className="tabular-mono text-xs text-ink-muted">
                    {cms.openingHoursLabel}
                  </span>
                </div>
                <p className="mt-2.5 text-sm font-medium text-ink">
                  {cms.addressLine}
                </p>
                <p className="text-xs text-ink-muted">{cms.cityRegion}</p>
              </div>

              <div className="flex flex-wrap gap-3">
                <AppLink
                  to="/reservation"
                  className="kala-pressable inline-flex min-h-[46px] items-center gap-2 rounded-control bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink hover:bg-accent-hover"
                >
                  <CalendarCheck size={18} weight="bold" aria-hidden="true" />
                  <span>{t.home.chapter5CtaReserve}</span>
                </AppLink>
                <AppLink
                  to="/locations"
                  className="kala-pressable inline-flex min-h-[46px] items-center gap-2 rounded-control border border-line-strong bg-elevated px-5 py-2.5 text-sm font-medium text-ink hover:border-accent"
                >
                  <MapPin size={18} aria-hidden="true" />
                  <span>{t.home.chapter5CtaLocations}</span>
                </AppLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      <MenuDetailModal
        item={selectedMenuItem}
        onClose={() => setSelectedMenuItem(null)}
      />
    </div>
  );
}
