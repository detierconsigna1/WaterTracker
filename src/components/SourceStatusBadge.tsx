import { Badge } from '@/components/ui/Badge';
import type { SourceStatus } from '@/data/types';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { SOURCE_STATUS_LABEL_KEY } from '@/lib/labels';
import { SOURCE_STATUS_TONE } from '@/lib/status';

export function SourceStatusBadge({
  status,
  dot = true,
  className,
}: {
  status: SourceStatus;
  dot?: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <Badge tone={SOURCE_STATUS_TONE[status]} dot={dot} className={cn(className)}>
      {t(SOURCE_STATUS_LABEL_KEY[status])}
    </Badge>
  );
}
