import { Copy, MessageSquare, Phone } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useSmsHotline } from '@/hooks/useSmsHotline';
import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/cn';
import { useToast } from '@/providers/ToastProvider';

type SmsContext = 'default' | 'report' | 'advisory' | 'offline';

const TITLE_KEY: Record<SmsContext, TranslationKey> = {
  default: 'sms.title',
  report: 'sms.reportTitle',
  advisory: 'sms.advisoryTitle',
  offline: 'sms.offlineTitle',
};

const BODY_KEY: Record<SmsContext, TranslationKey> = {
  default: 'sms.body',
  report: 'sms.reportBody',
  advisory: 'sms.advisoryBody',
  offline: 'sms.offlineBody',
};

/**
 * SMS fallback for low-connectivity users.
 *
 * Opens the phone's SMS composer with a prefilled message. No gateway or data
 * connection is required; the barangay hotline handles the message offline.
 */
export function SmsFallbackCard({
  context = 'default',
  message,
  className,
}: {
  context?: SmsContext;
  message?: string;
  className?: string;
}) {
  const { t } = useI18n();
  const { push } = useToast();
  const hotline = useSmsHotline();
  const body = message ?? t('sms.defaultMessage');
  const dial = hotline.replace(/[^\d+]/g, '');
  const href = `sms:${dial}?body=${encodeURIComponent(body)}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hotline);
      push(t('sms.copied'), 'success');
    } catch {
      push(t('sms.copyFailed'), 'error');
    }
  };

  return (
    <Card className={cn('p-4', className)}>
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
          <MessageSquare size={19} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">{t(TITLE_KEY[context])}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted">{t(BODY_KEY[context])}</p>

          <div className="mt-3 flex items-center gap-2 rounded-xl bg-canvas px-3 py-2">
            <Phone size={15} className="shrink-0 text-brand-500" />
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                {t('sms.hotline')}
              </p>
              <p className="truncate text-sm font-semibold">{hotline}</p>
            </div>
            <Button
              variant="ghost"
              className="min-h-9 px-2 text-xs"
              onClick={() => void copy()}
              icon={<Copy size={14} />}
            >
              {t('sms.copy')}
            </Button>
          </div>

          <a href={href} className="wt-btn-secondary mt-2.5 min-h-11 w-full text-sm">
            <MessageSquare size={16} />
            {t('sms.open')}
          </a>
          <p className="mt-2 text-[10px] leading-relaxed text-faint">{t('sms.rates')}</p>
        </div>
      </div>
    </Card>
  );
}
