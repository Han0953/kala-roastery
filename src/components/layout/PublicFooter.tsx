import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUp } from '@phosphor-icons/react';
import { useTranslation } from '@/i18n/useTranslation';
import { useCmsStore } from '@/store/useCmsStore';
import { AppLink } from '@/components/ui/AppLink';
import { useSafeLenis } from '@/components/motion/LenisProvider';

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function PublicFooter() {
  const { t } = useTranslation();
  const cms = useCmsStore((s) => s.cms);
  const lenis = useSafeLenis();
  const footerRef = useRef<HTMLElement>(null);
  const wordmarkWrapRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      if (reduced || !wordmarkWrapRef.current) return;

      gsap.fromTo(
        '.kala-footer-wordmark',
        { yPercent: 34, scale: 0.96, opacity: 0.35 },
        {
          yPercent: 0,
          scale: 1,
          opacity: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wordmarkWrapRef.current,
            start: 'top bottom',
            end: 'bottom bottom',
            scrub: 0.75,
          },
        },
      );
    },
    { scope: footerRef },
  );

  const handleBackToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.05 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer
      ref={footerRef}
      className="no-print border-t border-line bg-surface/85 pb-[calc(5.25rem+env(safe-area-inset-bottom))] text-ink sm:pb-0"
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:gap-10 sm:px-6 sm:py-14 md:grid-cols-12 lg:px-8">
        <div className="space-y-3.5 md:col-span-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/favicon.svg"
              alt=""
              width={28}
              height={28}
              className="h-7 w-7 shrink-0"
            />
            <span className="font-display text-xl font-semibold tracking-[-0.02em]">
              {cms.brandName}
            </span>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-ink-muted">
            {t.footer.tagline}
          </p>
          <p className="tabular-mono text-xs uppercase tracking-[0.06em] text-ink-muted">
            {t.status.roasteryTag} • {cms.openingHoursLabel}
          </p>
        </div>

        <div className="space-y-3 md:col-span-3">
          <h2 className="tabular-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
            {t.footer.exploreHeading}
          </h2>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm md:grid-cols-1 md:gap-y-2">
            <li>
              <AppLink to="/menu" className="hover:text-accent">
                {t.nav.menu}
              </AppLink>
            </li>
            <li>
              <AppLink to="/scan" className="hover:text-accent">
                {t.nav.scanQr}
              </AppLink>
            </li>
            <li>
              <AppLink to="/orders" className="hover:text-accent">
                {t.nav.orders}
              </AppLink>
            </li>
            <li>
              <AppLink to="/reservation" className="hover:text-accent">
                {t.nav.reservation}
              </AppLink>
            </li>
            <li>
              <AppLink to="/story" className="hover:text-accent">
                {t.nav.story}
              </AppLink>
            </li>
            <li>
              <AppLink to="/locations" className="hover:text-accent">
                {t.nav.locations}
              </AppLink>
            </li>
          </ul>
        </div>

        <div className="space-y-3 md:col-span-3">
          <h2 className="tabular-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink-muted">
            {t.footer.visitHeading}
          </h2>
          <div className="space-y-1.5 text-sm text-ink-muted">
            <p className="text-ink">{cms.addressLine}</p>
            <p>{cms.cityRegion}</p>
            <p className="tabular-mono pt-1 text-xs">{cms.contactPhone}</p>
            <p className="tabular-mono break-all text-xs sm:break-normal">
              {cms.contactEmail}
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 text-xs text-ink-muted sm:px-6 lg:px-8">
          <div className="min-w-0 space-y-0.5 sm:flex sm:items-center sm:gap-4 sm:space-y-0">
            <p className="leading-snug">{t.footer.copyright}</p>
            <p className="tabular-mono text-[11px] sm:text-xs">
              {t.footer.hoursLabel}: {cms.openingHoursLabel}
            </p>
          </div>

          <button
            type="button"
            onClick={handleBackToTop}
            aria-label={t.footer.backToTop}
            title={t.footer.backToTop}
            className="kala-btn-secondary group inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control text-ink"
          >
            <ArrowUp
              size={18}
              weight="bold"
              aria-hidden="true"
              className="transition-transform duration-200 ease-[var(--ease-out)] group-hover:-translate-y-0.5"
            />
          </button>
        </div>
      </div>

      {/* Giant Editorial Parallax Brand Wordmark */}
      <div
        ref={wordmarkWrapRef}
        aria-hidden="true"
        className="overflow-hidden border-t border-line/60 px-2 pt-5 pb-3 sm:px-4 sm:pt-8 sm:pb-5"
      >
        <p
          style={{ fontSize: 'clamp(2.25rem, 11.2vw, 10.2rem)' }}
          className="kala-footer-wordmark select-none whitespace-nowrap text-center font-display font-semibold uppercase leading-[0.88] tracking-[-0.04em] text-ink/[0.11] will-change-transform dark:text-ink/[0.14]"
        >
          {cms.brandName}
        </p>
      </div>
    </footer>
  );
}
