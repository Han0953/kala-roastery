import { useRef, type KeyboardEvent } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/cn';

export interface KalaTabItem {
  id: string;
  label: string;
  count?: number;
}

export interface KalaTabsProps {
  ariaLabel: string;
  items: KalaTabItem[];
  activeId: string;
  onChange: (id: string) => void;
  layoutGroupId: string;
  className?: string;
}

export function KalaTabs({
  ariaLabel,
  items,
  activeId,
  onChange,
  layoutGroupId,
  className,
}: KalaTabsProps) {
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const selectByIndex = (index: number) => {
    const item = items[index];
    if (!item) return;
    onChange(item.id);
    const el = tabRefs.current[index];
    if (el) {
      el.focus();
      el.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      selectByIndex((idx + 1) % items.length);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      selectByIndex((idx - 1 + items.length) % items.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      selectByIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      selectByIndex(items.length - 1);
    }
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      style={{ scrollSnapType: 'inline proximity' }}
      className={cn(
        'kala-no-scrollbar flex items-center gap-2 overflow-x-auto border-b border-line pb-1',
        className,
      )}
    >
      {items.map((item, idx) => {
        const isSelected = item.id === activeId;
        return (
          <button
            key={item.id}
            ref={(el) => {
              tabRefs.current[idx] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => {
              onChange(item.id);
              tabRefs.current[idx]?.scrollIntoView({
                block: 'nearest',
                inline: 'nearest',
              });
            }}
            onKeyDown={(e) => handleKeyDown(e, idx)}
            style={{ scrollSnapAlign: 'start' }}
            className={cn(
              'relative inline-flex min-h-[44px] shrink-0 items-center gap-2 rounded-control px-3.5 py-2 text-sm whitespace-nowrap transition-colors duration-150',
              isSelected
                ? 'font-semibold text-ink'
                : 'font-medium text-ink-muted hover:text-ink',
            )}
          >
            <span>{item.label}</span>
            {typeof item.count === 'number' && (
              <span className="tabular-mono rounded-badge bg-surface px-1.5 py-0.5 text-[11px] text-ink-muted">
                {item.count}
              </span>
            )}
            {isSelected && (
              <motion.span
                layoutId={layoutGroupId}
                transition={{ type: 'spring', duration: 0.4, bounce: 0.15 }}
                aria-hidden="true"
                className="absolute inset-x-2 -bottom-[5px] h-[2.5px] bg-accent"
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
