import { useTranslation } from '@/i18n/useTranslation';
import type { TastingProfile } from '@/types/domain';

export interface TastingSpecSheetProps {
  profile: TastingProfile;
}

function MeterBar({ label, value }: { label: string; value: 1 | 2 | 3 | 4 | 5 }) {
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
            className={
              step <= value
                ? 'h-1.5 flex-1 rounded-full bg-accent'
                : 'h-1.5 flex-1 rounded-full bg-line'
            }
          />
        ))}
      </div>
      <span className="tabular-mono w-7 text-right text-xs font-medium text-ink">
        {value}/5
      </span>
    </div>
  );
}

export function TastingSpecSheet({ profile }: TastingSpecSheetProps) {
  const { t } = useTranslation();

  return (
    <section
      aria-label={t.menu.tastingTitle}
      className="rounded-card border border-line bg-surface/80 p-4"
    >
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-line pb-2.5">
        <h3 className="tabular-mono text-xs font-semibold uppercase tracking-[0.08em] text-ink">
          {t.menu.tastingTitle}
        </h3>
        <span className="tabular-mono rounded-badge border border-line-strong px-2 py-0.5 text-[11px] font-medium text-ink">
          {profile.roastLevel}
        </span>
      </div>

      <dl className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-3">
        <div>
          <dt className="tabular-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
            Origin
          </dt>
          <dd className="mt-0.5 font-medium text-ink">{profile.origin}</dd>
        </div>
        <div>
          <dt className="tabular-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
            {t.home.specAltitude}
          </dt>
          <dd className="tabular-mono mt-0.5 font-medium text-ink">
            {profile.altitude}
          </dd>
        </div>
        <div>
          <dt className="tabular-mono text-[11px] uppercase tracking-[0.04em] text-ink-muted">
            {t.home.specProcess}
          </dt>
          <dd className="mt-0.5 font-medium text-ink">{profile.process}</dd>
        </div>
      </dl>

      <div className="mt-4 space-y-2">
        <MeterBar label={t.home.specAcidity} value={profile.acidity} />
        <MeterBar label={t.home.specBody} value={profile.body} />
        <MeterBar label={t.home.specSweetness} value={profile.sweetness} />
      </div>

      {profile.notes.length > 0 && (
        <div className="mt-3.5 flex flex-wrap items-center gap-1.5 border-t border-line pt-3">
          <span className="tabular-mono mr-1 text-[11px] uppercase tracking-[0.04em] text-ink-muted">
            {t.home.specNotes}:
          </span>
          {profile.notes.map((note) => (
            <span
              key={note}
              className="rounded-badge border border-line bg-elevated px-2 py-0.5 text-xs font-medium text-ink"
            >
              {note}
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
