import { type ChangeEvent, useEffect, useId, useRef, useState } from 'react';
import {
  Camera,
  Image as ImageIcon,
  StopCircle,
  WarningCircle,
} from '@phosphor-icons/react';
import { cn } from '@/lib/cn';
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
  const { lang, t } = useTranslation();
  const rawId = useId();
  const cleanId = rawId.replace(/:/g, '');
  const scannerElementId = `kala-qr-reader-${cleanId}`;
  const fileScannerElementId = `kala-qr-file-reader-${cleanId}`;
  const scannerRef = useRef<{ stop: () => Promise<void>; clear: () => void } | null>(
    null,
  );
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isDecodingPhoto, setIsDecodingPhoto] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const isInsecureLanHttp =
    typeof window !== 'undefined' && !window.isSecureContext;
  const suggestedHttpsUrl =
    typeof window !== 'undefined'
      ? `https://${window.location.host}${window.location.pathname}`
      : '';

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
    if (isInsecureLanHttp || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg(
        lang === 'en'
          ? `Live in-page camera requires HTTPS on LAN. Open ${suggestedHttpsUrl} to scan directly inside the page.`
          : `Kamera langsung di dalam halaman membutuhkan HTTPS pada jaringan LAN. Buka ${suggestedHttpsUrl} agar kamera aktif langsung di web.`,
      );
      return;
    }

    setIsStarting(true);

    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const instance = new Html5Qrcode(scannerElementId);
      scannerRef.current = instance;

      await instance.start(
        { facingMode: 'environment' },
        {
          fps: 12,
          aspectRatio: 1,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const edge = Math.min(viewfinderWidth, viewfinderHeight);
            const size = Math.max(160, Math.min(240, Math.floor(edge * 0.72)));
            return { width: size, height: size };
          },
        },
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

  const handlePhotoFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    setErrorMsg(null);
    setIsDecodingPhoto(true);
    await stopCamera();

    try {
      const { Html5Qrcode } = await import('html5-qrcode');
      const fileScanner = new Html5Qrcode(fileScannerElementId);
      try {
        const decodedText = await fileScanner.scanFile(file, false);
        const code = extractTableCodeFromQr(decodedText);
        if (code) {
          onDetected(code);
        } else {
          setErrorMsg(t.scan.invalidQrError);
        }
      } finally {
        try {
          fileScanner.clear();
        } catch {
          // abaikan jika DOM sementara sudah bersih
        }
      }
    } catch {
      setErrorMsg(
        lang === 'en'
          ? 'Could not detect a valid KALA table QR code in that image.'
          : 'QR meja KALA tidak terbaca dari gambar tersebut.',
      );
    } finally {
      setIsDecodingPhoto(false);
    }
  };

  return (
    <div className="space-y-4">
      {isInsecureLanHttp && (
        <div
          role="status"
          className="rounded-control border border-warning/40 bg-warning-bg px-3.5 py-2.5 text-xs leading-relaxed text-ink"
        >
          {lang === 'en'
            ? `To run the live camera directly inside this web page on mobile LAN, open ${suggestedHttpsUrl} (HTTPS).`
            : `Agar kamera live menyala langsung di dalam web dari HP lewat LAN, buka alamat HTTPS: ${suggestedHttpsUrl}`}
        </div>
      )}

      <input
        ref={galleryInputRef}
        type="file"
        accept="image/*"
        onChange={(e) => void handlePhotoFileChange(e)}
        className="sr-only"
        aria-label={lang === 'en' ? 'Upload QR image' : 'Unggah gambar QR'}
      />
      <div id={fileScannerElementId} className="hidden" aria-hidden="true" />

      {/* Responsive in-page live camera viewfinder */}
      <div
        className={cn(
          'relative mx-auto w-full max-w-md overflow-hidden rounded-card border border-line-strong transition-colors',
          isScanning ? 'aspect-square bg-[#14110F]' : 'min-h-[260px] bg-surface',
        )}
      >
        {/* Wajib kosong tanpa children React agar DOM milik html5-qrcode tidak bentrok dengan React reconciliation */}
        <div
          id={scannerElementId}
          className="h-full min-h-[260px] w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover"
        />

        {!isScanning && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6 text-center">
            <div className="max-w-xs space-y-2 text-sm text-ink-muted">
              <Camera
                size={34}
                aria-hidden="true"
                className="mx-auto text-ink-muted"
              />
              <p>{t.scan.cameraHint}</p>
            </div>
          </div>
        )}

        {isScanning && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-between p-4"
          >
            <span className="tabular-mono inline-flex items-center gap-1.5 rounded-badge border border-[#F3ECE1]/25 bg-[#14110F]/70 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.06em] text-[#FFFDF9] backdrop-blur-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
              <span>{lang === 'en' ? 'Live Scanner' : 'Kamera Aktif'}</span>
            </span>

            <p className="rounded-badge bg-[#14110F]/70 px-3 py-1 text-xs text-[#F3ECE1] backdrop-blur-sm">
              {lang === 'en'
                ? 'Align the table QR inside the frame'
                : 'Arahkan QR meja ke dalam kotak'}
            </p>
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

      <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:gap-3">
        {!isScanning ? (
          <Button
            variant="primary"
            isLoading={isStarting}
            leftIcon={<Camera size={18} weight="bold" aria-hidden="true" />}
            onClick={() => void startCamera()}
            className="w-full whitespace-nowrap sm:w-auto"
          >
            {t.scan.cameraStart}
          </Button>
        ) : (
          <Button
            variant="outline"
            leftIcon={<StopCircle size={18} weight="bold" aria-hidden="true" />}
            onClick={() => void stopCamera()}
            className="w-full whitespace-nowrap sm:w-auto"
          >
            {t.scan.cameraStop}
          </Button>
        )}

        <Button
          variant="secondary"
          isLoading={isDecodingPhoto}
          leftIcon={<ImageIcon size={18} weight="bold" aria-hidden="true" />}
          onClick={() => galleryInputRef.current?.click()}
          className="w-full whitespace-nowrap sm:w-auto"
        >
          {lang === 'en' ? 'Upload QR' : 'Unggah QR'}
        </Button>
      </div>
    </div>
  );
}
