import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { createPortal } from 'react-dom';
import {
  CalendarBlank,
  CaretDown,
  CaretLeft,
  CaretRight,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';

export interface KalaDatePickerProps {
  label?: string;
  value: string;
  min?: string;
  onChange: (nextDate: string) => void;
  error?: string;
  lang?: 'id' | 'en';
  id?: string;
  className?: string;
}

interface PopoverPos {
  left: number;
  width: number;
  placeAbove: boolean;
  top?: number;
  bottom?: number;
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function parseIsoDate(iso: string): Date {
  const parts = iso.split('-').map((n) => Number.parseInt(n, 10));
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return new Date(parts[0]!, parts[1]! - 1, parts[2]!);
  }
  return new Date();
}

const WEEKDAYS: Record<'id' | 'en', string[]> = {
  id: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
};

export function KalaDatePicker({
  label,
  value,
  min,
  onChange,
  error,
  lang = 'id',
  id,
  className,
}: KalaDatePickerProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const dialogId = `${triggerId}-calendar`;
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const tomorrowIso = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return toIsoDate(d);
  }, []);

  const selectedDate = useMemo(() => parseIsoDate(value), [value]);
  const [isOpen, setIsOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() => selectedDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(() => selectedDate.getMonth());
  const [pos, setPos] = useState<PopoverPos>({
    left: 12,
    width: 312,
    placeAbove: false,
    top: 64,
  });

  useEffect(() => {
    const parsed = parseIsoDate(value);
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  }, [value]);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const vpW = window.innerWidth;
    const vpH = window.innerHeight;
    const width = Math.min(312, vpW - 24);
    const left = Math.min(Math.max(12, rect.left), Math.max(12, vpW - width - 12));
    const spaceBelow = vpH - rect.bottom;
    const spaceAbove = rect.top;
    const placeAbove = spaceBelow < 340 && spaceAbove > spaceBelow;

    setPos({
      left,
      width,
      placeAbove,
      top: placeAbove ? undefined : rect.bottom + 6,
      bottom: placeAbove ? vpH - rect.top + 6 : undefined,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      const inContainer = containerRef.current?.contains(target) ?? false;
      const inPopover = popoverRef.current?.contains(target) ?? false;
      if (!inContainer && !inPopover) {
        setIsOpen(false);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleScroll = () => updatePosition();

    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', handleScroll, true);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen, updatePosition]);

  const formattedTrigger = useMemo(() => {
    const locale = lang === 'en' ? 'en-GB' : 'id-ID';
    return new Intl.DateTimeFormat(locale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(selectedDate);
  }, [selectedDate, lang]);

  const monthHeading = useMemo(() => {
    const locale = lang === 'en' ? 'en-GB' : 'id-ID';
    return new Intl.DateTimeFormat(locale, {
      month: 'long',
      year: 'numeric',
    }).format(new Date(viewYear, viewMonth, 1));
  }, [viewYear, viewMonth, lang]);

  const contextualTag =
    value === todayIso
      ? lang === 'en'
        ? 'Today'
        : 'Hari Ini'
      : value === tomorrowIso
        ? lang === 'en'
          ? 'Tomorrow'
          : 'Besok'
        : null;

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    const jsDay = firstDayOfMonth.getDay();
    const mondayOffset = (jsDay + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: Array<{ iso: string | null; dayNum?: number }> = [];
    for (let i = 0; i < mondayOffset; i += 1) {
      cells.push({ iso: null });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      cells.push({
        iso: toIsoDate(new Date(viewYear, viewMonth, d)),
        dayNum: d,
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const selectDate = (iso: string) => {
    if (min && iso < min) return;
    onChange(iso);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const portalTarget =
    typeof document !== 'undefined'
      ? (triggerRef.current?.closest('dialog[open]') ?? document.body)
      : null;

  const popoverStyle: CSSProperties = {
    position: 'fixed',
    zIndex: 100,
    left: pos.left,
    width: pos.width,
    top: pos.top,
    bottom: pos.bottom,
    transformOrigin: pos.placeAbove ? 'bottom center' : 'top center',
    boxShadow: 'var(--shadow-float)',
  };

  const popoverNode = isOpen ? (
    <div
      ref={popoverRef}
      id={dialogId}
      role="dialog"
      aria-label={label ?? (lang === 'en' ? 'Choose date' : 'Pilih tanggal')}
      data-lenis-prevent=""
      style={popoverStyle}
      className="kala-select-popover rounded-card border border-line-strong bg-elevated p-3.5 text-ink"
    >
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-line pb-2.5">
        <button
          type="button"
          onClick={() => shiftMonth(-1)}
          aria-label={lang === 'en' ? 'Previous month' : 'Bulan sebelumnya'}
          className="kala-pressable inline-flex h-9 w-9 items-center justify-center rounded-control border border-line bg-surface text-ink hover:border-accent"
        >
          <CaretLeft size={16} weight="bold" aria-hidden="true" />
        </button>

        <span className="font-display text-sm font-semibold text-ink">
          {monthHeading}
        </span>

        <button
          type="button"
          onClick={() => shiftMonth(1)}
          aria-label={lang === 'en' ? 'Next month' : 'Bulan berikutnya'}
          className="kala-pressable inline-flex h-9 w-9 items-center justify-center rounded-control border border-line bg-surface text-ink hover:border-accent"
        >
          <CaretRight size={16} weight="bold" aria-hidden="true" />
        </button>
      </div>

      <div className="mb-1.5 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS[lang].map((wd) => (
          <span
            key={wd}
            className="tabular-mono text-[11px] font-semibold text-ink-muted"
          >
            {wd}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((cell, idx) => {
          if (!cell.iso || !cell.dayNum) {
            return <span key={`empty-${idx}`} aria-hidden="true" />;
          }
          const isDisabled = Boolean(min && cell.iso < min);
          const isSelected = cell.iso === value;
          const isToday = cell.iso === todayIso;
          return (
            <button
              key={cell.iso}
              type="button"
              disabled={isDisabled}
              onClick={() => selectDate(cell.iso!)}
              aria-current={isToday ? 'date' : undefined}
              aria-pressed={isSelected}
              className={cn(
                'tabular-mono inline-flex h-9 w-full items-center justify-center rounded-control text-xs font-medium transition-colors',
                isSelected
                  ? 'bg-accent font-semibold text-accent-ink'
                  : isDisabled
                    ? 'cursor-not-allowed text-ink-muted/35'
                    : isToday
                      ? 'border border-accent/65 bg-accent-soft text-ink hover:bg-accent hover:text-accent-ink'
                      : 'text-ink hover:bg-surface',
              )}
            >
              {cell.dayNum}
            </button>
          );
        })}
      </div>

      <div className="mt-3 flex items-center gap-2 border-t border-line pt-2.5">
        <button
          type="button"
          disabled={Boolean(min && todayIso < min)}
          onClick={() => selectDate(todayIso)}
          className="kala-pressable flex-1 rounded-control border border-line-strong bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-accent disabled:opacity-40"
        >
          {lang === 'en' ? 'Today' : 'Hari Ini'}
        </button>
        <button
          type="button"
          disabled={Boolean(min && tomorrowIso < min)}
          onClick={() => selectDate(tomorrowIso)}
          className="kala-pressable flex-1 rounded-control border border-line-strong bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-accent disabled:opacity-40"
        >
          {lang === 'en' ? 'Tomorrow' : 'Besok'}
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div ref={containerRef} className={cn('relative flex flex-col gap-1.5', className)}>
      {label && (
        <label htmlFor={triggerId} className="text-sm font-medium text-ink">
          {label}
        </label>
      )}

      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={dialogId}
        onClick={() => setIsOpen((o) => !o)}
        className={cn(
          'kala-pressable flex min-h-[44px] w-full items-center justify-between gap-2 rounded-control border bg-elevated px-3.5 py-2 text-left text-sm font-medium text-ink transition-colors duration-150',
          error
            ? 'border-danger'
            : isOpen
              ? 'border-accent'
              : 'border-line-strong hover:border-ink',
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          <CalendarBlank
            size={18}
            weight="duotone"
            aria-hidden="true"
            className="shrink-0 text-accent"
          />
          <span className="truncate">{formattedTrigger}</span>
          {contextualTag && (
            <span className="tabular-mono shrink-0 rounded-badge bg-accent-soft px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.04em] text-accent">
              {contextualTag}
            </span>
          )}
        </span>

        <CaretDown
          size={15}
          weight="bold"
          aria-hidden="true"
          className={cn(
            'shrink-0 text-ink-muted transition-transform duration-200 ease-[var(--ease-out)]',
            isOpen && 'rotate-180 text-accent',
          )}
        />
      </button>

      {error && (
        <p className="text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      )}

      {portalTarget && popoverNode ? createPortal(popoverNode, portalTarget) : popoverNode}
    </div>
  );
}
