import { useState, type RefObject } from 'react';
import { DownloadSimple, Printer } from '@phosphor-icons/react';
import { downloadElementAsPng } from '@/lib/receiptExport';
import { useTranslation } from '@/i18n/useTranslation';
import { useUiStore } from '@/store/useUiStore';
import { Button } from '@/components/ui/Button';

export interface ReceiptActionsProps {
  receiptRef: RefObject<HTMLDivElement | null>;
  orderCode: string;
}

export function ReceiptActions({ receiptRef, orderCode }: ReceiptActionsProps) {
  const { t } = useTranslation();
  const pushToast = useUiStore((s) => s.pushToast);
  const [isExporting, setIsExporting] = useState(false);

  const handleDownloadPng = async () => {
    if (!receiptRef.current) return;
    setIsExporting(true);
    try {
      await downloadElementAsPng(receiptRef.current, `struk-${orderCode}.png`);
      pushToast({
        tone: 'success',
        title: `Struk ${orderCode} diunduh`,
      });
    } catch {
      pushToast({
        tone: 'danger',
        title: 'Gagal mengunduh PNG struk',
        description: 'Gunakan tombol Cetak Struk sebagai alternatif.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="no-print flex flex-col gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-3">
      <Button
        variant="primary"
        isLoading={isExporting}
        leftIcon={<DownloadSimple size={18} weight="bold" aria-hidden="true" />}
        onClick={() => void handleDownloadPng()}
        className="w-full whitespace-nowrap sm:w-auto"
      >
        {isExporting ? t.order.downloadingPng : t.order.downloadPng}
      </Button>
      <Button
        variant="outline"
        leftIcon={<Printer size={18} weight="bold" aria-hidden="true" />}
        onClick={() => window.print()}
        className="w-full whitespace-nowrap sm:w-auto"
      >
        {t.order.printReceipt}
      </Button>
    </div>
  );
}
