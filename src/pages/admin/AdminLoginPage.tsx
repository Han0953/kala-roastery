import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Eye,
  EyeSlash,
  LockKey,
  User,
} from '@phosphor-icons/react';
import {
  getConfiguredAdminCredentials,
  useAuthStore,
} from '@/store/useAuthStore';
import { useCmsStore } from '@/store/useCmsStore';
import { AppLink } from '@/components/ui/AppLink';
import { Button } from '@/components/ui/Button';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const login = useAuthStore((s) => s.login);
  const cms = useCmsStore((s) => s.cms);

  const demoCreds = getConfiguredAdminCredentials();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const prefersReducedMotion = useReducedMotion();

  if (isAuthenticated) {
    const dest =
      (location.state as { from?: string } | null)?.from ?? '/admin';
    return <Navigate to={dest} replace />;
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const result = login({ username, password });
    if (result.ok) {
      const dest =
        (location.state as { from?: string } | null)?.from ?? '/admin';
      navigate(dest, { replace: true });
      return;
    }

    if (result.reason === 'cooldown') {
      setErrorMsg(
        `Terlalu banyak percobaan gagal. Tunggu ${result.retryAfterSeconds ?? 2} detik lalu coba lagi.`,
      );
      return;
    }
    setErrorMsg('Username atau password tidak cocok. Periksa kembali kredensial admin Anda.');
  };

  const handleFillDemo = () => {
    setUsername(demoCreds.username);
    setPassword(demoCreds.password);
    setErrorMsg(null);
  };

  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-canvas px-4 py-12 text-ink">
      <motion.div
        initial={
          prefersReducedMotion
            ? { opacity: 0 }
            : { opacity: 0, transform: 'translateY(14px) scale(0.985)' }
        }
        animate={
          prefersReducedMotion
            ? { opacity: 1 }
            : { opacity: 1, transform: 'translateY(0px) scale(1)' }
        }
        transition={{
          duration: prefersReducedMotion ? 0.16 : 0.36,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="w-full max-w-md space-y-6 rounded-card border border-line bg-elevated p-6 sm:p-8"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <img src="/favicon.svg" alt="" width={32} height={32} className="h-8 w-8 shrink-0" />
            <div className="min-w-0">
              <h1 className="truncate font-display text-xl font-semibold text-ink">
                {cms.brandName}
              </h1>
              <p className="tabular-mono text-[11px] uppercase tracking-[0.06em] text-ink-muted">
                Gerbang Panel Admin
              </p>
            </div>
          </div>
          <AppLink
            to="/"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-ink-muted hover:text-ink"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </AppLink>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="admin-username" className="text-sm font-medium text-ink">
              Username Admin
            </label>
            <div className="relative">
              <User
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
              />
              <input
                id="admin-username"
                name="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                autoCorrect="off"
                enterKeyHint="next"
                required
                className="min-h-[44px] w-full rounded-control border border-line-strong bg-surface/60 py-2 pr-3.5 pl-10 text-base text-ink focus:border-accent sm:text-sm"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="admin-password" className="text-sm font-medium text-ink">
              Password
            </label>
            <div className="relative">
              <LockKey
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-muted"
              />
              <input
                id="admin-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan password admin"
                autoComplete="current-password"
                enterKeyHint="done"
                required
                className="tabular-mono min-h-[44px] w-full rounded-control border border-line-strong bg-surface/60 py-2 pr-12 pl-10 text-base text-ink focus:border-accent sm:text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                className="absolute top-1/2 right-1.5 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-badge text-ink-muted hover:text-ink"
              >
                {showPassword ? (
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
            disabled={username.trim().length === 0 || password.trim().length === 0}
            className="w-full"
          >
            Masuk ke Panel Admin
          </Button>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-line bg-surface/65 p-3.5 text-xs">
          <div className="space-y-0.5 text-ink-muted">
            <p className="font-semibold text-ink">Kredensial Demo Lokal</p>
            <p className="tabular-mono">
              {demoCreds.username} / {demoCreds.password}
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleFillDemo}
          >
            Isi Kredensial Demo
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

export const Component = AdminLoginPage;
export default AdminLoginPage;
