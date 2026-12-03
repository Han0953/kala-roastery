import { useRef } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { Copy, DownloadSimple, PencilSimple, Trash } from '@phosphor-icons/react';
import { useUiStore } from '@/store/useUiStore';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import type { CafeTable } from '@/types/domain';

export interface QrTableCardProps {
  table: CafeTable;
  onEdit: (table: CafeTable) => void;
  onDelete: (table: CafeTable) => void;
}

export function QrTableCard({ table, onEdit, onDelete }: QrTableCardProps) {
  const pushToast = useUiStore((s) => s.pushToast);
  const qrWrapRef = useRef<HTMLDivElement>(null);

  const origin =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://kala-roastery.vercel.app';
  const targetUrl = `${origin}/menu?table=${encodeURIComponent(table.code)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(targetUrl);
      pushToast({
        tone: 'success',
        title: `Tautan ${table.code} disalin`,
      });
    } catch {
      pushToast({
        tone: 'warning',
        title: 'Tidak dapat menyalin otomatis',
        description: targetUrl,
      });
    }
  };

  const handleDownloadCard = () => {
    const qrCanvas = qrWrapRef.current?.querySelector('canvas');
    if (!qrCanvas) return;

    const card = document.createElement('canvas');
    card.width = 640;
    card.height = 840;
    const ctx = card.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#F7F3EC';
    ctx.fillRect(0, 0, card.width, card.height);

    ctx.strokeStyle = '#8C7C6B';
    ctx.lineWidth = 3;
    ctx.strokeRect(24, 24, card.width - 48, card.height - 48);

    ctx.fillStyle = '#1F1A17';
    ctx.font = 'bold 28px serif';
    ctx.textAlign = 'center';
    ctx.fillText('KALA ROASTERY', card.width / 2, 92);

    ctx.fillStyle = '#594E46';
    ctx.font = '18px monospace';
    ctx.fillText(
      `${table.area.toUpperCase()} • KAPASITAS ${table.capacity} KURSI`,
      card.width / 2,
      130,
    );

    const qrBox = 360;
    const qrX = (card.width - qrBox) / 2;
    const qrY = 175;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(qrX - 18, qrY - 18, qrBox + 36, qrBox + 36);
    ctx.drawImage(qrCanvas, qrX, qrY, qrBox, qrBox);

    ctx.fillStyle = '#9A4322';
    ctx.font = 'bold 54px monospace';
    ctx.fillText(table.code, card.width / 2, 625);

    ctx.fillStyle = '#1F1A17';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText(table.label, card.width / 2, 668);

    ctx.fillStyle = '#594E46';
    ctx.font = '18px sans-serif';
    ctx.fillText(
      'Pindai untuk melihat menu & pesan dari meja',
      card.width / 2,
      740,
    );

    const link = document.createElement('a');
    link.download = `qr-meja-${table.code}.png`;
    link.href = card.toDataURL('image/png');
    link.click();

    pushToast({
      tone: 'success',
      title: `Kartu QR ${table.code} diunduh`,
    });
  };

  return (
    <article className="flex flex-col justify-between gap-4 rounded-card border border-line bg-elevated p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="tabular-mono text-lg font-bold text-ink">{table.code}</p>
          <p className="text-sm text-ink-muted">{table.label}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="neutral">
            {table.area === 'indoor' ? 'Indoor' : 'Outdoor'}
          </Badge>
          <Badge tone={table.isActive ? 'success' : 'danger'}>
            {table.isActive ? 'Aktif' : 'Nonaktif'}
          </Badge>
        </div>
      </div>

      <div
        ref={qrWrapRef}
        className="mx-auto flex items-center justify-center rounded-card border border-line bg-white p-4"
      >
        <QRCodeCanvas
          value={targetUrl}
          size={172}
          level="M"
          bgColor="#FFFFFF"
          fgColor="#1F1A17"
        />
      </div>

      <p className="tabular-mono truncate text-center text-[11px] text-ink-muted">
        /menu?table={table.code} • {table.capacity} kursi
      </p>

      <div className="grid grid-cols-2 gap-2 border-t border-line pt-3">
        <Button
          variant="primary"
          size="sm"
          leftIcon={<DownloadSimple size={15} weight="bold" aria-hidden="true" />}
          onClick={handleDownloadCard}
          className="whitespace-nowrap px-2.5"
        >
          Unduh QR
        </Button>
        <Button
          variant="outline"
          size="sm"
          leftIcon={<Copy size={15} aria-hidden="true" />}
          onClick={() => void handleCopyLink()}
          className="whitespace-nowrap px-2.5"
        >
          Salin URL
        </Button>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<PencilSimple size={15} aria-hidden="true" />}
          onClick={() => onEdit(table)}
          className="whitespace-nowrap px-2.5"
        >
          Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          leftIcon={<Trash size={15} aria-hidden="true" />}
          onClick={() => onDelete(table)}
          className="whitespace-nowrap px-2.5 text-danger hover:bg-danger-bg"
        >
          Hapus
        </Button>
      </div>
    </article>
  );
}
