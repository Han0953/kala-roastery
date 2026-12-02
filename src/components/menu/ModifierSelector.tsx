import { Check } from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
import { formatIDR } from '@/lib/format';
import { useTranslation } from '@/i18n/useTranslation';
import type { ModifierGroup, SelectedModifier } from '@/types/domain';

export interface ModifierSelectorProps {
  groups: ModifierGroup[];
  selected: SelectedModifier[];
  onToggle: (group: ModifierGroup, optionId: string) => void;
}

export function ModifierSelector({
  groups,
  selected,
  onToggle,
}: ModifierSelectorProps) {
  const { lang } = useTranslation();

  if (groups.length === 0) return null;

  return (
    <div className="space-y-4">
      {groups.map((group) => {
        const title = lang === 'en' ? group.titleEn : group.titleId;
        return (
          <fieldset key={group.id} className="space-y-2">
            <legend className="text-sm font-semibold text-ink">{title}</legend>
            <div className="flex flex-wrap gap-2">
              {group.options.map((opt) => {
                const isSelected = selected.some(
                  (s) => s.groupId === group.id && s.optionId === opt.id,
                );
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onToggle(group, opt.id)}
                    className={cn(
                      'kala-pressable inline-flex min-h-[44px] items-center gap-2 rounded-control border px-3.5 py-2 text-sm transition-colors duration-150',
                      isSelected
                        ? 'border-accent bg-accent-soft font-semibold text-ink'
                        : 'border-line-strong bg-elevated text-ink hover:bg-surface',
                    )}
                  >
                    {isSelected && (
                      <Check
                        size={14}
                        weight="bold"
                        aria-hidden="true"
                        className="text-accent"
                      />
                    )}
                    <span>{opt.label}</span>
                    {opt.priceDelta > 0 && (
                      <span className="tabular-mono text-xs text-ink-muted">
                        +{formatIDR(opt.priceDelta)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}
