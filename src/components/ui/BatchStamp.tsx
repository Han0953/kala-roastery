import { cn } from '@/lib/cn';

export interface BatchStampProps {
  code: string;
  meta?: string;
  className?: string;
}

export function BatchStamp({ code, meta, className }: BatchStampProps) {
  return (
    <div
      className={cn(
        'tabular-mono inline-flex items-center gap-2.5 rounded-badge border border-line-strong/60 bg-elevated/90 px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.08em] text-ink',
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
      <span>{code}</span>
      {meta && (
        <>
          <span className="text-line-strong" aria-hidden="true">
            /
          </span>
          <span className="text-ink-muted">{meta}</span>
        </>
      )}
    </div>
  );
}
