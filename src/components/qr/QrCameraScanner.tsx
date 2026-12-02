import { useEffect, useId, useRef, useState } from 'react';
import { Camera, StopCircle, WarningCircle } from '@phosphor-icons/react';
import { isValidTableCodeFormat } from '@/lib/validation';
import { useTranslation } from '@/i18n/useTranslation';
import { Button } from '@/components/ui/Button';

export interface QrCameraScannerProps {
  onDetected: (tableCode: string) => void;
}

export function extractTableCodeFromQr(decodedText: string): string | null {
  const trimmed = decodedText.trim();
  if (!trimmed) return null;

  try {
    const url = new URL(trimmed);
    const param = url.searchParams.get('table');
    if (param && isValidTableCodeFormat(param)) {
      return param.trim().toUpperCase();
    }
  } catch {
    // bukan URL penuh, cek apakah kode meja langsung
  }

  if (isValidTableCodeFormat(trimmed)) {
    return trimmed.toUpperCase();
  }

  return null;
}

export function QrCameraScanner({ onDetected }: QrCameraScannerProps) {
  const { t } = useTranslation();
  const rawId = useId();
  const scannerElementId = `kala-qr-reader-${rawId.replace(/:/g, '')}`;
  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(
    null,
  );
  const [isScanning, setIsScanning] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const stopCamera = async () => {
    const instance = scannerRef.current;
    scannerRef.current = null;
    if (instance) {
      try {
        await instance.stop();
        instance.clear();
      } catch {
        // abaikan jika sudah berhenti
      }
    }
    setIsScanning(false);
  };

  useEffect(() => {
    return () => {
      void stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setErrorMsg(null);
    setIsStarting(true);

    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const instance = new Html5Qrcode(scannerElementId);
      scannerRef.current = instance;

      await instance.start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          const code = extractTableCodeFromQr(decodedText);
          if (code) {
            void stopCamera();
            onDetected(code);
          } else {
            setErrorMsg(t.scan.invalidQrError);
          }
        },
        () => {
          // frame tanpa QR, abaikan
        },
      );
      setIsScanning(true);
    } catch {
      scannerRef.current = null;
      setIsScanning(false);
      setErrorMsg(t.scan.cameraPermissionError);
    } finally {
      setIsStarting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div
        id={scannerElementId}
        className="flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-card border border-line-strong bg-surface text-center"
      >
        {!isScanning && (
          <div className="max-w-xs space-y-2 p-6 text-sm text-ink-muted">
            <Camera
              size={34}
              aria-hidden="true"
              className="mx-auto text-ink-muted"
            />
            <p>{t.scan.cameraHint}</p>
          </div>
        )}
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-control border border-danger/35 bg-danger-bg p-3 text-xs font-medium text-danger"
        >
          <WarningCircle size={18} weight="bold" aria-hidden="true" className="shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {!isScanning ? (
          <Button
            variant="primary"
            isLoading={isStarting}
            leftIcon={<Camera size={18} weight="bold" aria-hidden="true" />}
            onClick={() => void startCamera()}
          >
            {t.scan.cameraStart}
          </Button>
        ) : (
          <Button
            variant="outline"
            leftIcon={<StopCircle size={18} weight="bold" aria-hidden="true" />}
            onClick={() => void stopCamera()}
          >
            {t.scan.cameraStop}
          </Button>
        )}
      </div>
    </div>
  );
}
