import { cn } from '@/lib/cn';
import { ORIGIN_STORIES } from '@/data/seed';

export interface OriginMarqueeProps {
  variant?: 'default' | 'hero';
}

export function OriginMarquee({ variant = 'default' }: OriginMarqueeProps) {
  const items = ORIGIN_STORIES.map(
    (origin) => `${origin.regionName} (${origin.altitude})`,
  );

  return (
    <div
      aria-label="Panen single origin Nusantara aktif"
      className={cn(
        'kala-marquee-wrap overflow-hidden',
        variant === 'hero'
          ? 'relative z-10 border-t border-[#F3ECE1]/15 bg-transparent py-3.5'
          : 'border-y border-line bg-surface/75 py-3',
      )}
    >
      <div
        className={cn(
          'kala-marquee-track tabular-mono text-xs font-medium uppercase tracking-[0.09em]',
          variant === 'hero' ? 'text-[#E5D9C8]/85' : 'text-ink-muted',
        )}
      >
        {[0, 1].map((dupIndex) => (
          <div
            key={dupIndex}
            aria-hidden={dupIndex === 1}
            className="flex shrink-0 items-center gap-8 pr-8"
          >
            {items.map((label) => (
              <span key={`${dupIndex}-${label}`} className="inline-flex items-center gap-8">
                <span>{label}</span>
                <span
                  className={cn(
                    'h-1 w-1 rounded-full',
                    variant === 'hero' ? 'bg-[#D9774A]' : 'bg-accent',
                  )}
                  aria-hidden="true"
                />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
