import { Moon, Palette, SidebarSimple, Sun } from '@phosphor-icons/react';
import { useAuthStore } from '@/store/useAuthStore';
import { useCmsStore } from '@/store/useCmsStore';
import { AdminNotificationBell } from '@/components/layout/AdminNotificationBell';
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
  const adminUsername = useAuthStore((s) => s.adminUsername) ?? 'admin';

  const effectiveTheme = visitorTheme ?? cms.defaultTheme;
  const effectiveMode = visitorColorMode ?? cms.defaultColorMode;

  return (
    <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-line bg-elevated/90 px-4 py-3 backdrop-blur-md sm:gap-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Buka navigasi admin"
          title="Buka navigasi admin"
          className="kala-pressable inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-line-strong bg-surface text-ink lg:hidden sm:h-11 sm:w-auto sm:gap-2 sm:px-3 sm:text-sm sm:font-medium"
        >
          <SidebarSimple size={19} weight="bold" aria-hidden="true" />
          <span className="hidden whitespace-nowrap sm:inline">Menu Admin</span>
        </button>

        <div className="hidden min-w-0 sm:block">
          <p className="tabular-mono truncate text-xs uppercase tracking-[0.06em] text-ink-muted">
            Mode Operasional Lokal • {cms.openingHoursLabel}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <span className="tabular-mono hidden rounded-badge border border-line bg-surface px-2.5 py-1 text-xs font-medium text-ink-muted md:inline-flex">
          @{adminUsername}
        </span>

        <AdminNotificationBell />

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
          onClick={() =>
            setVisitorTheme(effectiveTheme === 'artisan' ? 'lab' : 'artisan')
          }
          aria-label={`Ganti tema ke ${effectiveTheme === 'artisan' ? 'Modern Lab' : 'Artisan Editorial'}`}
          className="kala-pressable inline-flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-control border border-line-strong bg-surface px-2.5 text-xs font-medium text-ink sm:hidden"
        >
          <Palette size={16} aria-hidden="true" className="text-ink-muted" />
          <span>{effectiveTheme === 'artisan' ? 'Artisan' : 'Lab'}</span>
        </button>

        <button
          type="button"
          onClick={toggleColorMode}
          aria-label={
            effectiveMode === 'dark'
              ? 'Beralih ke Mode Terang'
              : 'Beralih ke Mode Gelap'
          }
          className="kala-pressable inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-line-strong bg-surface text-ink sm:h-11 sm:w-11"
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
