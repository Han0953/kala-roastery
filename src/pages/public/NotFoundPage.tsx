import { ArrowLeft } from '@phosphor-icons/react';
import { AppLink } from '@/components/ui/AppLink';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
      <div className="space-y-4 rounded-card border border-line bg-elevated p-8">
        <p className="tabular-mono text-xs font-semibold uppercase tracking-[0.08em] text-accent">
          404 • Halaman Tidak Ditemukan
        </p>
        <h1 className="font-display text-3xl font-medium text-ink">
          Rute yang Anda tuju tidak tersedia.
        </h1>
        <p className="text-sm leading-relaxed text-ink-muted">
          Periksa kembali alamat halaman atau kembali ke beranda untuk melihat menu seduh hari ini.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <AppLink
            to="/"
            className="kala-pressable inline-flex min-h-[44px] items-center gap-2 rounded-control bg-accent px-5 py-2.5 text-sm font-medium text-accent-ink"
          >
            <ArrowLeft size={16} weight="bold" aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </AppLink>
          <AppLink
            to="/menu"
            className="kala-pressable inline-flex min-h-[44px] items-center rounded-control border border-line-strong bg-surface px-5 py-2.5 text-sm font-medium text-ink"
          >
            Lihat Menu
          </AppLink>
        </div>
      </div>
    </div>
  );
}
