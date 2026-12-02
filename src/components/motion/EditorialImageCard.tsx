import { useState, type MouseEvent } from 'react';
import { cn } from '@/lib/cn';
import { BatchStamp } from '@/components/ui/BatchStamp';

export interface EditorialImageCardProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  aspectClass?: string;
  batchCode?: string;
  batchMeta?: string;
  hoverLabel?: string;
  priority?: boolean;
  className?: string;
}

export function EditorialImageCard({
  src,
  alt,
  width,
  height,
  aspectClass = 'aspect-[4/3]',
  batchCode,
  batchMeta,
  hoverLabel,
  priority = false,
  className,
}: EditorialImageCardProps) {
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number } | null>(
    null,
  );

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!hoverLabel) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setCursorPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCursorPos(null)}
      className={cn(
        'kala-hover-zoom group relative overflow-hidden rounded-card border border-line bg-surface',
        aspectClass,
        className,
      )}
    >
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : undefined}
        className="h-full w-full object-cover"
      />

      {batchCode && (
        <div className="pointer-events-none absolute top-3 left-3 z-10">
          <BatchStamp code={batchCode} meta={batchMeta} />
        </div>
      )}

      {hoverLabel && cursorPos && (
        <div
          aria-hidden="true"
          style={{
            transform: `translate(${cursorPos.x + 14}px, ${cursorPos.y - 14}px)`,
          }}
          className="pointer-events-none absolute top-0 left-0 z-20 hidden rounded-badge border border-line-strong bg-elevated/95 px-2.5 py-1 text-xs font-medium text-ink shadow-sm [@media(hover:hover)_and_(pointer:fine)]:block"
        >
          {hoverLabel}
        </div>
      )}
    </div>
  );
}
