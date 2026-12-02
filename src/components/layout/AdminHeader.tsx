import { List, Moon, Palette, Sun } from '@phosphor-icons/react';
import { useCmsStore } from '@/store/useCmsStore';
import { KalaSelect } from '@/components/ui/KalaSelect';
import type { ThemePreset } from '@/types/domain';

export interface AdminHeaderProps {
  onOpenMobileMenu: () => void;
}

export function AdminHeader({ onOpenMobileMenu }: AdminHeaderProps) {
  const cms = useCmsStore((s) => s.cms);
  const visitorTheme = useCmsStore((s) => s.visitorTheme);
  const visitorColorMode = useCmsStore((s) => s.visitorColorMode);
  const setVisitorTheme = useCmsStore((s) => s.setVisitorTheme);
  const toggleColorMode = useCmsStore((s) => s.toggleColorMode);

  const effectiveTheme = visitorTheme ?? cms.defaultTheme;
  const effectiveMode = visitorColorMode ?? cms.defaultColorMode;

  return (
    <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-elevated/90 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="kala-pressable inline-flex min-h-[44px] items-center gap-2 rounded-control border border-line-strong bg-surface px-3.5 text-sm font-medium text-ink lg:hidden"
        >
          <List size={18} weight="bold" aria-hidden="true" />
          <span>Navigasi</span>
        </button>

        <div className="hidden sm:block">
          <p className="tabular-mono text-xs uppercase tracking-[0.06em] text-ink-muted">
            Mode Operasional Lokal • {cms.openingHoursLabel}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden w-48 sm:block">
          <KalaSelect
            ariaLabel="Tema pratinjau"
            value={effectiveTheme}
            onChange={(val) => setVisitorTheme(val as ThemePreset)}
            leftIcon={<Palette size={15} aria-hidden="true" />}
            options={[
              { value: 'artisan', label: 'Artisan Editorial' },
              { value: 'lab', label: 'Modern Lab' },
            ]}
          />
        </div>

        <button
          type="button"
          onClick={toggleColorMode}
          aria-label={
            effectiveMode === 'dark'
              ? 'Beralih ke Mode Terang'
              : 'Beralih ke Mode Gelap'
          }
          className="kala-pressable inline-flex h-11 w-11 items-center justify-center rounded-control border border-line-strong bg-surface text-ink"
        >
          {effectiveMode === 'dark' ? (
            <Sun size={18} weight="bold" aria-hidden="true" />
          ) : (
            <Moon size={18} weight="bold" aria-hidden="true" />
          )}
        </button>
      </div>
    </header>
  );
}
