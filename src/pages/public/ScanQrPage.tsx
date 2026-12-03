import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { ArrowRight, QrCode, Table as TableIcon } from '@phosphor-icons/react';
import { useTranslation } from '@/i18n/useTranslation';
import { useOperationsStore } from '@/store/useOperationsStore';
import { useOrderStore } from '@/store/useOrderStore';
import { useUiStore } from '@/store/useUiStore';
import { Button } from '@/components/ui/Button';
import { KalaSelect } from '@/components/ui/KalaSelect';
import { QrCameraScanner } from '@/components/qr/QrCameraScanner';
import { ScrollReveal } from '@/components/motion/ScrollReveal';

export function ScanQrPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const tables = useOperationsStore((s) => s.tables);
  const lockTableFromQr = useOrderStore((s) => s.lockTableFromQr);
  const pushToast = useUiStore((s) => s.pushToast);

  const activeTables = useMemo(
    () => tables.filter((tbl) => tbl.isActive),
    [tables],
  );

  const [selectedCode, setSelectedCode] = useState<string>(
    activeTables[0]?.code ?? 'IN-01',
  );
  const [scanError, setScanError] = useState<string | null>(null);

  const tableOptions = activeTables.map((tbl) => ({
    value: tbl.code,
    label: `${tbl.code} • ${tbl.label}`,
    meta: `${tbl.area === 'indoor' ? 'Indoor' : 'Outdoor'} • ${tbl.capacity} kursi`,
  }));

  const handleDetected = (detectedCode: string) => {
    setScanError(null);
    const matched = activeTables.find(
      (tbl) => tbl.code.toUpperCase() === detectedCode.toUpperCase(),
    );
    if (!matched) {
      setScanError(t.scan.invalidQrError);
      return;
    }

    lockTableFromQr(matched.code);
    pushToast({
      tone: 'success',
      title: `${t.menu.tableBannerPrefix} ${matched.code}`,
    });
    navigate(`/menu?table=${encodeURIComponent(matched.code)}`);
  };

  const handleManualSubmit = () => {
    if (!selectedCode) return;
    handleDetected(selectedCode);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <ScrollReveal immediate className="mb-8 space-y-2.5">
        <h1
          style={{ fontSize: 'var(--text-page-title)' }}
          className="font-display font-medium leading-[1.1] tracking-[-0.02em] text-ink"
        >
          {t.scan.title}
        </h1>
        <p className="max-w-[60ch] text-base text-ink-muted">{t.scan.subtitle}</p>
      </ScrollReveal>

      {scanError && (
        <div
          role="alert"
          className="mb-6 rounded-card border border-danger/40 bg-danger-bg px-4 py-3 text-sm font-medium text-danger"
        >
          {scanError}
        </div>
      )}

      <ScrollReveal immediate delay={0.08} className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-card border border-line bg-elevated p-5 sm:p-6 lg:col-span-7">
          <div className="mb-4 flex items-center gap-2.5">
            <QrCode size={22} weight="bold" aria-hidden="true" className="text-accent" />
            <h2 className="text-xl font-medium text-ink">{t.scan.cameraTitle}</h2>
          </div>
          <QrCameraScanner onDetected={handleDetected} />
        </section>

        <section className="flex flex-col justify-between gap-6 rounded-card border border-line bg-elevated p-5 sm:p-6 lg:col-span-5">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <TableIcon
                size={22}
                weight="bold"
                aria-hidden="true"
                className="text-accent"
              />
              <h2 className="text-xl font-medium text-ink">
                {t.scan.manualTitle}
              </h2>
            </div>

            <p className="text-sm leading-relaxed text-ink-muted">
              {t.scan.manualBody}
            </p>

            <KalaSelect
              label={t.scan.manualSelectLabel}
              options={tableOptions}
              value={selectedCode}
              onChange={setSelectedCode}
            />
          </div>

          <Button
            variant="primary"
            size="lg"
            disabled={activeTables.length === 0}
            rightIcon={<ArrowRight size={18} weight="bold" aria-hidden="true" />}
            onClick={handleManualSubmit}
            className="w-full"
          >
            {t.scan.manualContinue}
          </Button>
        </section>
      </ScrollReveal>
    </div>
  );
}

export const Component = ScanQrPage;
export default ScanQrPage;
