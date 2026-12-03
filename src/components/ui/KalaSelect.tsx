import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { CaretDown, Check } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';

export interface KalaSelectOption {
  value: string;
  label: string;
  meta?: string;
  disabled?: boolean;
}

export interface KalaSelectProps {
  label?: string;
  options: KalaSelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  leftIcon?: ReactNode;
  error?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  id?: string;
  ariaLabel?: string;
}

interface FloatingPos {
  left: number;
  width: number;
  maxHeight: number;
  placeAbove: boolean;
  top?: number;
  bottom?: number;
}

export function KalaSelect({
  label,
  options,
  value,
  onChange,
  placeholder = 'Pilih...',
  leftIcon,
  error,
  disabled = false,
  className,
  triggerClassName,
  id,
  ariaLabel,
}: KalaSelectProps) {
  const generatedId = useId();
  const triggerId = id ?? generatedId;
  const listboxId = `${triggerId}-listbox`;
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const [isOpen, setIsOpen] = useState(false);
  const [floatingPos, setFloatingPos] = useState<FloatingPos>({
    left: 12,
    width: 200,
    maxHeight: 240,
    placeAbove: false,
    top: 64,
  });
  const [activeIndex, setActiveIndex] = useState(() => {
    const idx = options.findIndex((o) => o.value === value);
    return idx >= 0 ? idx : 0;
  });

  const selectedOption = options.find((o) => o.value === value);

  const updatePosition = useCallback(() => {
    if (!triggerRef.current) return;
    const rect = triggerRef.current.getBoundingClientRect();
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const menuWidth = Math.min(Math.max(rect.width, 196), viewportW - 24);
    const left = Math.min(
      Math.max(12, rect.left),
      Math.max(12, viewportW - menuWidth - 12),
    );
    const spaceBelow = viewportH - rect.bottom;
    const spaceAbove = rect.top;
    const placeAbove = spaceBelow < 220 && spaceAbove > spaceBelow;
    const availableHeight = placeAbove ? spaceAbove : spaceBelow;
    const maxHeight = Math.max(120, Math.min(264, availableHeight - 16));

    setFloatingPos({
      left,
      width: menuWidth,
      maxHeight,
      placeAbove,
      top: placeAbove ? undefined : rect.bottom + 6,
      bottom: placeAbove ? viewportH - rect.top + 6 : undefined,
    });
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    updatePosition();

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      const inContainer = containerRef.current?.contains(target) ?? false;
      const inList = listRef.current?.contains(target) ?? false;
      if (!inContainer && !inList) {
        setIsOpen(false);
      }
    };

    const handleScroll = (event: Event) => {
      if (
        listRef.current &&
        event.target instanceof Node &&
        listRef.current.contains(event.target)
      ) {
        return;
      }
      updatePosition();
    };

    document.addEventListener('mousedown', handleOutsideClick);
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', handleScroll, true);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, [isOpen, updatePosition]);

  useEffect(() => {
    if (!isOpen) return;
    const activeEl = document.getElementById(`${listboxId}-opt-${activeIndex}`);
    activeEl?.scrollIntoView({ block: 'nearest' });
  }, [isOpen, activeIndex, listboxId]);

  const openMenu = () => {
    if (disabled) return;
    updatePosition();
    const selectedIdx = options.findIndex((o) => o.value === value);
    setActiveIndex(selectedIdx >= 0 ? selectedIdx : 0);
    setIsOpen(true);
    requestAnimationFrame(() => {
      listRef.current?.focus();
    });
  };

  const selectOption = (opt: KalaSelectOption) => {
    if (opt.disabled) return;
    onChange(opt.value);
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  const handleTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (disabled) return;
    if (
      e.key === 'ArrowDown' ||
      e.key === 'ArrowUp' ||
      e.key === 'Enter' ||
      e.key === ' '
    ) {
      e.preventDefault();
      openMenu();
    }
  };

  const handleListKeyDown = (e: KeyboardEvent<HTMLUListElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      triggerRef.current?.focus();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % Math.max(1, options.length));
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(
        (prev) =>
          (prev - 1 + Math.max(1, options.length)) % Math.max(1, options.length),
      );
      return;
    }

    if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
      return;
    }

    if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(Math.max(0, options.length - 1));
      return;
    }

    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      const target = options[activeIndex];
      if (target && !target.disabled) {
        selectOption(target);
      }
      return;
    }

    if (e.key === 'Tab') {
      setIsOpen(false);
    }
  };

  const portalTarget =
    typeof document !== 'undefined'
      ? (triggerRef.current?.closest('dialog[open]') ?? document.body)
      : null;

  const listboxStyle: CSSProperties = {
    position: 'fixed',
    zIndex: 100,
    left: floatingPos.left,
    width: floatingPos.width,
    maxHeight: floatingPos.maxHeight,
    top: floatingPos.top,
    bottom: floatingPos.bottom,
    transformOrigin: floatingPos.placeAbove ? 'bottom center' : 'top center',
    boxShadow: 'var(--shadow-float)',
  };

  const listboxNode = isOpen ? (
    <ul
      ref={listRef}
      id={listboxId}
      role="listbox"
      tabIndex={-1}
      data-lenis-prevent=""
      aria-labelledby={label ? triggerId : undefined}
      aria-activedescendant={
        options[activeIndex] ? `${listboxId}-opt-${activeIndex}` : undefined
      }
      onKeyDown={handleListKeyDown}
      style={listboxStyle}
      className={cn(
        'kala-select-popover kala-no-scrollbar overflow-y-auto overscroll-contain scroll-pb-3 rounded-control border border-line-strong bg-elevated p-1.5 outline-none',
        options.length > 6 && 'pb-2.5',
      )}
    >
      {options.map((option, idx) => {
        const isSelected = option.value === value;
        const isFocused = idx === activeIndex;
        return (
          <li
            key={option.value}
            id={`${listboxId}-opt-${idx}`}
            role="option"
            aria-selected={isSelected}
            aria-disabled={option.disabled}
            onMouseEnter={() => setActiveIndex(idx)}
            onClick={() => selectOption(option)}
            className={cn(
              'flex min-h-[44px] items-center justify-between gap-2 rounded-badge px-3 py-2 text-sm transition-colors duration-100 sm:min-h-[38px]',
              option.disabled ? 'cursor-not-allowed opacity-45' : 'cursor-pointer',
              isSelected
                ? 'bg-accent-soft font-semibold text-ink'
                : isFocused
                  ? 'bg-surface text-ink'
                  : 'text-ink',
            )}
          >
            <span className="flex min-w-0 flex-col">
              <span className="truncate">{option.label}</span>
              {option.meta && (
                <span className="tabular-mono truncate text-[11px] text-ink-muted">
                  {option.meta}
                </span>
              )}
            </span>
            {isSelected && (
              <Check
                size={16}
                weight="bold"
                aria-hidden="true"
                className="shrink-0 text-accent"
              />
            )}
          </li>
        );
      })}
    </ul>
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
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-label={!label ? ariaLabel : undefined}
        onClick={() => (isOpen ? setIsOpen(false) : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={cn(
          'kala-pressable flex min-h-[44px] w-full items-center justify-between gap-2.5 rounded-control border bg-elevated px-3.5 py-2 text-left text-sm font-medium text-ink transition-colors duration-150 disabled:opacity-50',
          error
            ? 'border-danger'
            : isOpen
              ? 'border-accent'
              : 'border-line-strong hover:border-ink',
          triggerClassName,
        )}
      >
        <span className="flex min-w-0 items-center gap-2">
          {leftIcon && (
            <span className="shrink-0 text-ink-muted" aria-hidden="true">
              {leftIcon}
            </span>
          )}
          <span className={cn('truncate', !selectedOption && 'text-ink-muted')}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </span>
        <CaretDown
          size={16}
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

      {portalTarget && listboxNode ? createPortal(listboxNode, portalTarget) : listboxNode}
    </div>
  );
}
