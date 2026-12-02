import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import {
  ArrowLeft,
  Eye,
  EyeSlash,
  Key,
  WarningCircle,
} from '@phosphor-icons/react';
import { getConfiguredAdminKey, useAuthStore } from '@/store/useAuthStore';
import { useCmsStore } from '@/store/useCmsStore';
import { AppLink } from '@/components/ui/AppLink';
import { Button } from '@/components/ui/Button';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const loginWithKey = useAuthStore((s) => s.loginWithKey);
  const cms = useCmsStore((s) => s.cms);

  const [accessKey, setAccessKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (isAuthenticated) {
    const dest =
      (location.state as { from?: string } | null)?.from ?? '/admin';
    return <Navigate to={dest} replace />;
  }

  const configuredKey = getConfiguredAdminKey();
  const isEnvMissing = configuredKey.length === 0;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const result = loginWithKey(accessKey);
    if (result.ok) {
      const dest =
        (location.state as { from?: string } | null)?.from ?? '/admin';
      navigate(dest, { replace: true });
      return;
    }

    if (result.reason === 'env-missing') {
      setErrorMsg(
        'VITE_ADMIN_ACCESS_KEY belum diatur di environment. Tambahkan key tersebut di file .env lokal atau Project Settings Vercel.',
      );
      return;
    }
    if (result.reason === 'cooldown') {
      setErrorMsg(
        `Terlalu banyak percobaan gagal. Tunggu ${result.retryAfterSeconds ?? 2} detik lalu coba lagi.`,
      );
      return;
    }
    setErrorMsg('Access Key tidak cocok. Periksa kembali nilai VITE_ADMIN_ACCESS_KEY Anda.');
  };

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-canvas px-4 py-12 text-ink">
      <div className="w-full max-w-md space-y-6 rounded-card border border-line bg-elevated p-6 sm:p-8">
        <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex items-center gap-2.5">
            <img src="/favicon.svg" alt="" width={32} height={32} className="h-8 w-8" />
            <div>
              <h1 className="font-display text-xl font-semibold text-ink">
                {cms.brandName}
              </h1>
              <p className="tabular-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                Gerbang Panel Admin
              </p>
            </div>
          </div>
          <AppLink
            to="/"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Storefront</span>
          </AppLink>
        </div>

        {isEnvMissing && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-control border border-warning/40 bg-warning-bg p-3.5 text-xs leading-relaxed text-ink"
          >
            <WarningCircle
              size={18}
              weight="bold"
              aria-hidden="true"
              className="mt-0.5 shrink-0 text-warning"
            />
            <div>
              <p className="font-semibold">Konfigurasi Environment Diperlukan</p>
              <p className="mt-1 text-ink-muted">
                Set variabel <code className="tabular-mono font-semibold">VITE_ADMIN_ACCESS_KEY</code> di file <code className="tabular-mono">.env</code> (contoh: <code className="tabular-mono">kala-admin-demo-2026</code>) lalu muat ulang server dev.
              </p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-access-key" className="text-sm font-medium text-ink">
              Environment Access Key
            </label>
            <div className="relative">
              <Key
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
              />
              <input
                id="admin-access-key"
                type={showKey ? 'text' : 'password'}
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
                disabled={isEnvMissing}
                placeholder="Masukkan VITE_ADMIN_ACCESS_KEY"
                autoComplete="current-password"
                className="tabular-mono min-h-[44px] w-full rounded-control border border-line-strong bg-surface/60 py-2 pr-12 pl-10 text-sm text-ink focus:border-accent disabled:opacity-50"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                aria-label={showKey ? 'Sembunyikan kunci' : 'Tampilkan kunci'}
                className="absolute top-1/2 right-1.5 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-badge text-ink-muted hover:text-ink"
              >
                {showKey ? (
                  <EyeSlash size={17} aria-hidden="true" />
                ) : (
                  <Eye size={17} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-medium text-danger" role="alert">
              {errorMsg}
            </p>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={isEnvMissing || accessKey.trim().length === 0}
            className="w-full"
          >
            Masuk ke Panel Admin
          </Button>
        </form>

        <p className="text-xs leading-relaxed text-ink-muted">
          Mode Demo Template: sesi tersimpan sementara di peramban (<code className="tabular-mono">sessionStorage</code>) menggunakan kunci env <code className="tabular-mono">VITE_ADMIN_ACCESS_KEY</code>.
        </p>
      </div>
    </div>
  );
}

export const Component = AdminLoginPage;
export default AdminLoginPage;
