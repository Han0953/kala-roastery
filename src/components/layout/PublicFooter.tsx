import { ArrowUp } from '@phosphor-icons/react';
import { useTranslation } from '@/i18n/useTranslation';
import { useCmsStore } from '@/store/useCmsStore';
import { AppLink } from '@/components/ui/AppLink';
import { useSafeLenis } from '@/components/motion/LenisProvider';

export function PublicFooter() {
  const { t } = useTranslation();
  const cms = useCmsStore((s) => s.cms);
  const lenis = useSafeLenis();

  const handleBackToTop = () => {
    if (lenis) {
      lenis.scrollTo(0, { duration: 1.05 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <footer className="no-print border-t border-line bg-surface/85 text-ink">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-12 lg:px-8">
        <div className="space-y-4 md:col-span-6">
          <div className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" width={28} height={28} className="h-7 w-7" />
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
          <ul className="space-y-2 text-sm">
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
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-ink-muted sm:px-6 lg:px-8">
          <p>{t.footer.copyright}</p>
          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <p className="tabular-mono">
              {t.footer.hoursLabel}: {cms.openingHoursLabel}
            </p>
            <button
              type="button"
              onClick={handleBackToTop}
              aria-label={t.footer.backToTop}
              className="kala-btn-secondary inline-flex min-h-[40px] items-center gap-1.5 rounded-control px-3 py-1.5 text-xs font-semibold text-ink"
            >
              <span>{t.footer.backToTop}</span>
              <ArrowUp size={14} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
