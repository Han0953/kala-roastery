import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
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
  const prefersReducedMotion = useReducedMotion();

  const pageRef = useRef<HTMLDivElement>(null);
  const [activeOriginId, setActiveOriginId] = useState<string>(
    ORIGIN_STORIES[0]?.id ?? 'origin-gayo',
  );
  const [activeRoastIdx, setActiveRoastIdx] = useState<number>(0);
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
        const heroTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        heroTl
          .fromTo(
            '.kala-hero-bg img',
            { scale: 1.09, opacity: 0.45 },
            { scale: 1, opacity: 1, duration: 1.25, ease: 'power2.out' },
            0,
          )
          .fromTo(
            '.kala-hero-eyebrow',
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.75 },
            0.08,
          )
          .fromTo(
            '.kala-hero-title',
            { y: 32, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.95 },
            0.16,
          )
          .fromTo(
            '.kala-hero-sub',
            { y: 22, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.85 },
            0.28,
          )
          .fromTo(
            '.kala-hero-ctas',
            { y: 18, opacity: 0 },
            { y: 0, opacity: 1, duration: 0.8 },
            0.38,
          )
          .fromTo(
            '.kala-hero-card-inner',
            { y: 34, scale: 0.96, opacity: 0 },
            { y: 0, scale: 1, opacity: 1, duration: 1.0 },
            0.3,
          );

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

  const activeRoastStage =
    t.home.roastStages[activeRoastIdx] ?? t.home.roastStages[0]!;
  const roastCoords = [
    { x: 34, y: 54 },
    { x: 118, y: 40 },
    { x: 206, y: 20 },
    { x: 288, y: 15 },
  ];
  const activeRoastPoint = roastCoords[activeRoastIdx] ?? roastCoords[0]!;

  return (
    <div ref={pageRef}>
      {/* BAB 1: HERO FULL VIEWPORT + HEADER & MARQUEE MENYATU */}
      <section className="kala-hero-section relative flex min-h-[100svh] flex-col justify-between overflow-hidden border-b border-line bg-[#14110F] pt-20 pb-16 sm:pt-24 sm:pb-0">
        <div className="kala-hero-bg absolute inset-0 overflow-hidden will-change-transform">
          <img
            src="/images/hero-bar-wide.webp"
            alt="Bar seduh kopi minimalis KALA ROASTERY bermaterial kayu walnut dan batu travertine"
            width={1920}
            height={1080}
            loading="eager"
            fetchPriority="high"
            className="h-full w-full object-cover object-[64%_center] sm:object-center"
          />
        </div>

        {/* Directional scrim strictly behind text & top edge for transparent header contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#14110F]/65 via-transparent to-[#14110F]/85 lg:bg-gradient-to-r lg:from-[#14110F]/88 lg:via-[#14110F]/54 lg:to-[#14110F]/25"
        />

        <div className="relative z-10 mx-auto my-auto grid w-full max-w-7xl items-end gap-8 px-4 py-6 sm:px-6 sm:py-16 lg:grid-cols-12 lg:px-8 lg:py-16">
          <div className="kala-hero-copy space-y-5 sm:space-y-6 lg:col-span-7">
            <p className="kala-hero-eyebrow tabular-mono text-xs font-medium uppercase tracking-[0.07em] text-[#E5D9C8]">
              {t.home.heroBatchLabel}
            </p>

            <h1
              style={{ fontSize: 'var(--text-hero)' }}
              className="kala-hero-title font-display font-medium leading-[1.06] tracking-[-0.03em] text-[#FFFDF9]"
            >
              {heroHeadline}
            </h1>

            <p
              style={{ fontSize: 'var(--text-lead)' }}
              className="kala-hero-sub max-w-[54ch] leading-[1.65] text-[#F3ECE1]/90"
            >
              {heroSubheadline}
            </p>

            <div className="kala-hero-ctas flex flex-col gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
              <AppLink
                to="/menu"
                className="kala-btn-primary inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-control px-6 py-3 text-base font-medium sm:w-auto"
              >
                <span>{t.home.heroCtaPrimary}</span>
                <span className="kala-btn-icon-right inline-flex shrink-0 transition-transform duration-200 ease-[var(--ease-out)]">
                  <ArrowRight size={18} weight="bold" aria-hidden="true" />
                </span>
              </AppLink>

              <AppLink
                to="/scan"
                className="kala-btn-hero-glass inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-control px-5 py-3 text-base font-medium sm:w-auto"
              >
                <QrCode size={18} weight="bold" aria-hidden="true" />
                <span>{t.home.heroCtaSecondary}</span>
              </AppLink>
            </div>
          </div>

          <div className="kala-hero-inset hidden lg:col-span-5 lg:flex lg:justify-end">
            <div className="kala-hero-card-inner w-64 overflow-hidden rounded-card border border-[#F3ECE1]/25 bg-[#1E1916]/90 p-2.5 shadow-2xl">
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

        <OriginMarquee variant="hero" />
      </section>

      {/* BAB 2: DARI BIJI HIJAU KE DRUM SANGRAI + KURVA SANGRAI INTERAKTIF */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6 lg:sticky lg:top-24">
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

          <div className="space-y-6 lg:col-span-6">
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

            {/* Interactive 4-Stage Roast Curve Explorer */}
            <ScrollReveal delay={0.12}>
              <div className="rounded-card border border-line bg-elevated p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <p className="tabular-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-muted">
                    {t.home.roastCurveLabel}
                  </p>
                  <span className="tabular-mono rounded-badge bg-accent-soft px-2 py-0.5 text-[11px] font-semibold text-accent">
                    {activeRoastStage.step} • {activeRoastStage.temp}
                  </span>
                </div>

                <svg
                  viewBox="0 0 320 72"
                  role="img"
                  aria-label={t.home.roastCurveLabel}
                  className="mb-4 h-16 w-full rounded-control border border-line bg-surface/65 p-1"
                >
                  <path
                    d="M 20 58 Q 85 52, 130 36 T 215 19 T 300 15"
                    fill="none"
                    stroke="var(--border-strong)"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />
                  <path
                    d="M 20 58 Q 85 52, 130 36 T 215 19 T 300 15"
                    fill="none"
                    stroke="var(--accent)"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  {roastCoords.map((pt, i) => (
                    <circle
                      key={pt.x}
                      cx={pt.x}
                      cy={pt.y}
                      r={i === activeRoastIdx ? 6 : 3.5}
                      fill={
                        i === activeRoastIdx
                          ? 'var(--accent)'
                          : 'var(--bg-elevated)'
                      }
                      stroke="var(--accent)"
                      strokeWidth="2"
                    />
                  ))}
                  <circle
                    cx={activeRoastPoint.x}
                    cy={activeRoastPoint.y}
                    r={11}
                    fill="var(--accent)"
                    opacity={0.18}
                  />
                </svg>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {t.home.roastStages.map((stage, idx) => {
                    const isSelected = idx === activeRoastIdx;
                    return (
                      <button
                        key={stage.step}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setActiveRoastIdx(idx)}
                        className={cn(
                          'kala-pressable min-h-[44px] rounded-control border px-2.5 py-2 text-left transition-colors',
                          isSelected
                            ? 'border-accent bg-accent text-accent-ink'
                            : 'border-line-strong bg-surface/60 text-ink hover:border-accent',
                        )}
                      >
                        <span className="tabular-mono block text-[10px] opacity-80">
                          {stage.step}
                        </span>
                        <span className="block truncate text-xs font-semibold">
                          {stage.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeRoastStage.step}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, transform: 'translateY(6px)' }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 1, transform: 'translateY(0px)' }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, transform: 'translateY(-4px)' }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.14 : 0.24,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                    className="mt-4 space-y-1.5 border-t border-line pt-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-ink">
                        {activeRoastStage.name}
                      </p>
                      <span className="tabular-mono text-xs text-ink-muted">
                        {activeRoastStage.window} • {activeRoastStage.temp}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                      {activeRoastStage.summary}
                    </p>
                  </motion.div>
                </AnimatePresence>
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
          <ScrollReveal className="mb-10 max-w-2xl space-y-3 sm:mb-14">
            <h2
              style={{ fontSize: 'var(--text-section)' }}
              className="font-display font-medium leading-[1.12] tracking-[-0.02em] text-ink"
            >
              {t.home.chapter3Title}
            </h2>
            <p className="text-base leading-relaxed text-ink-muted">
              {t.home.chapter3Subtitle}
            </p>
          </ScrollReveal>

          {/* Mobile Origin Selector */}
          <div className="mb-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:hidden">
            {ORIGIN_STORIES.map((origin) => {
              const active = origin.id === activeOrigin.id;
              return (
                <button
                  key={origin.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveOriginId(origin.id)}
                  className={cn(
                    'kala-pressable min-h-[44px] rounded-control border px-3 py-2 text-center text-xs font-medium sm:px-3.5 sm:text-sm',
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
                    className="aspect-[16/10] w-full object-cover sm:aspect-[4/3]"
                  />
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeOrigin.id}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, transform: 'translateY(8px)' }
                    }
                    animate={
                      prefersReducedMotion
                        ? { opacity: 1 }
                        : { opacity: 1, transform: 'translateY(0px)' }
                    }
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, transform: 'translateY(-6px)' }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.14 : 0.26,
                      ease: [0.23, 1, 0.32, 1],
                    }}
                  >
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

                    <div className="mt-5 flex flex-col gap-2.5 border-t border-line pt-4 sm:flex-row">
                      <AppLink
                        to={`/menu?item=${encodeURIComponent(activeOrigin.recommendedMenuSlug)}`}
                        className="kala-btn-primary inline-flex min-h-[44px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-control px-4 py-2 text-sm font-medium sm:flex-1"
                      >
                        <span>{t.home.chapter3MenuCta}</span>
                        <span className="kala-btn-icon-right inline-flex shrink-0 transition-transform duration-200 ease-[var(--ease-out)]">
                          <ArrowRight size={15} weight="bold" aria-hidden="true" />
                        </span>
                      </AppLink>
                      <AppLink
                        to="/story"
                        className="kala-btn-secondary inline-flex min-h-[44px] w-full items-center justify-center whitespace-nowrap rounded-control px-4 py-2 text-sm font-medium sm:w-auto"
                      >
                        {t.home.chapter3Cta}
                      </AppLink>
                    </div>
                  </motion.div>
                </AnimatePresence>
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

      {/* BAB 4: MEJA CUPPING & TIGA RITUAL EKSTRAKSI */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <ScrollReveal mode="clip-up">
              <EditorialImageCard
                src="/images/story-cupping-table.webp"
                alt="Meja cupping roastery dengan empat mangkuk keramik dan sendok perak di atas batu travertine"
                width={1400}
                height={1050}
                aspectClass="aspect-[16/10] sm:aspect-[4/3]"
                batchCode="CUPPING • TDS 135 PPM"
              />
            </ScrollReveal>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <ScrollReveal>
              <p className="tabular-mono text-xs font-medium uppercase tracking-[0.08em] text-accent">
                {t.home.ritualEyebrow}
              </p>
              <h2
                style={{ fontSize: 'var(--text-section)' }}
                className="mt-2 font-display font-medium leading-[1.12] tracking-[-0.02em] text-ink"
              >
                {t.home.ritualTitle}
              </h2>
              <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-ink-muted">
                {t.home.ritualSubtitle}
              </p>
            </ScrollReveal>
          </div>
        </div>

        <div className="kala-no-scrollbar mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-3 md:overflow-visible">
          {t.home.ritualItems.map((ritual, idx) => (
            <ScrollReveal
              key={ritual.code}
              delay={idx * 0.07}
              className="w-[82vw] max-w-[20rem] shrink-0 snap-start md:w-auto md:max-w-none"
            >
              <article className="flex h-full flex-col justify-between rounded-card border border-line bg-elevated p-5 sm:p-6">
                <div className="space-y-2.5">
                  <span className="tabular-mono block text-[11px] font-semibold uppercase tracking-[0.06em] text-accent">
                    {ritual.code}
                  </span>
                  <h3 className="font-display text-xl font-medium text-ink">
                    {ritual.title}
                  </h3>
                  <p className="tabular-mono text-xs font-medium text-ink">
                    {ritual.params}
                  </p>
                  <p className="text-sm leading-relaxed text-ink-muted">
                    {ritual.note}
                  </p>
                </div>
                <div className="mt-5 border-t border-line pt-4">
                  <AppLink
                    to={ritual.to}
                    className="kala-btn-secondary inline-flex min-h-[42px] w-full items-center justify-between gap-2 rounded-control px-3.5 py-2 text-xs font-semibold"
                  >
                    <span>{t.home.ritualAction}</span>
                    <span className="kala-btn-icon-right inline-flex shrink-0 transition-transform duration-200 ease-[var(--ease-out)]">
                      <ArrowRight size={14} weight="bold" aria-hidden="true" />
                    </span>
                  </AppLink>
                </div>
              </article>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* BAB 5: KURASI MENU ANDALAN (ASYMMETRIC SHOWCASE) */}
      <section className="mx-auto max-w-7xl border-t border-line px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <ScrollReveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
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
            className="kala-btn-secondary inline-flex min-h-[44px] items-center gap-2 rounded-control px-4 py-2 text-sm font-medium"
          >
            <span>{t.home.chapter4AllMenu}</span>
            <span className="kala-btn-icon-right inline-flex shrink-0 transition-transform duration-200 ease-[var(--ease-out)]">
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </span>
          </AppLink>
        </ScrollReveal>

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
              <ScrollReveal mode="clip-up" delay={0} className="kala-space-indoor space-y-2.5">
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
              </ScrollReveal>

              <ScrollReveal mode="clip-up" delay={0.12} className="kala-space-outdoor space-y-2.5 sm:mt-8">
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
              </ScrollReveal>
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

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <AppLink
                  to="/reservation"
                  className="kala-btn-primary inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-control px-5 py-2.5 text-sm font-medium sm:w-auto"
                >
                  <CalendarCheck size={18} weight="bold" aria-hidden="true" />
                  <span>{t.home.chapter5CtaReserve}</span>
                </AppLink>
                <AppLink
                  to="/locations"
                  className="kala-btn-secondary inline-flex min-h-[46px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-control px-5 py-2.5 text-sm font-medium sm:w-auto"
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
