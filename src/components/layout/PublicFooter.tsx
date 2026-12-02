import { useTranslation } from '@/i18n/useTranslation';
import { useCmsStore } from '@/store/useCmsStore';
import { AppLink } from '@/components/ui/AppLink';

export function PublicFooter() {
  const { t } = useTranslation();
  const cms = useCmsStore((s) => s.cms);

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
            <p className="tabular-mono text-xs">{cms.contactEmail}</p>
          </div>
          <div className="pt-2">
            <AppLink
              to="/admin"
              className="tabular-mono inline-flex items-center rounded-badge border border-line-strong px-2.5 py-1 text-xs font-medium text-ink-muted hover:border-accent hover:text-ink"
            >
              {t.nav.adminPortal}
            </AppLink>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-ink-muted sm:px-6 lg:px-8">
          <p>{t.footer.copyright}</p>
          <p className="tabular-mono">
            {t.footer.hoursLabel}: {cms.openingHoursLabel}
          </p>
        </div>
      </div>
    </footer>
  );
}
