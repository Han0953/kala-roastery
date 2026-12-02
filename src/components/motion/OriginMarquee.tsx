import { ORIGIN_STORIES } from '@/data/seed';

export function OriginMarquee() {
  const items = ORIGIN_STORIES.map(
    (origin) => `${origin.regionName} (${origin.altitude})`,
  );

  return (
    <div
      aria-label="Panen single origin Nusantara aktif"
      className="kala-marquee-wrap overflow-hidden border-y border-line bg-surface/75 py-3"
    >
      <div className="kala-marquee-track tabular-mono text-xs font-medium uppercase tracking-[0.09em] text-ink-muted">
        {[0, 1].map((dupIndex) => (
          <div
            key={dupIndex}
            aria-hidden={dupIndex === 1}
            className="flex shrink-0 items-center gap-8 pr-8"
          >
            {items.map((label) => (
              <span key={`${dupIndex}-${label}`} className="inline-flex items-center gap-8">
                <span>{label}</span>
                <span className="h-1 w-1 rounded-full bg-accent" aria-hidden="true" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
