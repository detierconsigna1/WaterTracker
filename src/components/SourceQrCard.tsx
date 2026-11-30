import QRCode from 'qrcode';
import { Copy, Download, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import type { WaterSource } from '@/data/types';
import { sourceQrPayload } from '@/domain/source';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { useToast } from '@/providers/ToastProvider';

export function SourceQrCard({ source, className }: { source: WaterSource; className?: string }) {
  const { t } = useI18n();
  const { push } = useToast();
  const payload = sourceQrPayload(source.qrToken);
  const qr = useAsync(
    () =>
      QRCode.toDataURL(payload, {
        width: 640,
        margin: 1,
        errorCorrectionLevel: 'M',
        color: { dark: '#0a2a3b', light: '#ffffff' },
      }),
    [payload],
  );

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(payload);
      push(t('source.qrCopied'), 'success');
    } catch {
      push(t('common.copyFailed'), 'error');
    }
  };

  return (
    <Card className={cn('p-4', className)}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
          <QrCode size={19} />
        </span>
        <div className="min-w-0">
          <h2 className="text-base leading-tight">{t('source.qrTitle')}</h2>
          <p className="mt-1 text-xs leading-relaxed text-muted">{t('source.qrBody')}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center gap-3">
        {qr.loading && <div className="wt-skeleton h-44 w-44 rounded-2xl" />}
        {qr.error && (
          <p className="rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger-ink">
            {t('source.qrError')}
          </p>
        )}
        {qr.data && (
          <img
            src={qr.data}
            alt={t('source.qrAlt', { code: source.code })}
            className="h-44 w-44 rounded-2xl border border-line bg-white p-2"
          />
        )}
        <p className="max-w-full truncate rounded-lg bg-canvas px-2.5 py-1 font-mono text-[10px] text-muted">
          {payload}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          onClick={() => void copy()}
          icon={<Copy size={15} />}
          className="text-xs"
        >
          {t('common.copy')}
        </Button>
        {qr.data ? (
          <a
            href={qr.data}
            download={`${source.code}-qr.png`}
            className="wt-btn-secondary text-xs"
          >
            <Download size={15} />
            {t('common.download')}
          </a>
        ) : (
          <Button variant="secondary" disabled className="text-xs" icon={<Download size={15} />}>
            {t('common.download')}
          </Button>
        )}
      </div>
    </Card>
  );
}
