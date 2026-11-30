import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Globe2,
  Megaphone,
  ShieldCheck,
} from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { SmsFallbackCard } from '@/components/SmsFallbackCard';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { advisoriesRepo } from '@/data/repositories/advisories';
import { puroksRepo } from '@/data/repositories/puroks';
import type { Advisory, AdvisorySeverity } from '@/data/types';
import { useAsync } from '@/hooks/useAsync';
import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/cn';
import { formatDate, relativeTime } from '@/lib/format';
import { ADVISORY_TYPE_LABEL_KEY, SEVERITY_LABEL_KEY } from '@/lib/labels';
import { useAuth } from '@/providers/AuthProvider';
import { paths } from '@/routes/paths';

const SEVERITY_TONE: Record<AdvisorySeverity, BadgeTone> = {
  critical: 'danger',
  warning: 'caution',
  info: 'brand',
};

function audienceFor(
  advisory: Advisory,
  purokName: string | undefined,
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string,
): string {
  if (advisory.purokIds.length === 0) return t('advisories.wholeBarangay');
  if (advisory.purokIds.length === 1 && purokName) {
    return t('advisories.forPurok', { purok: purokName });
  }
  return t('advisories.selectedPuroks');
}

function AdvisoryCard({
  advisory,
  purokName,
  compact = false,
}: {
  advisory: Advisory;
  purokName?: string;
  compact?: boolean;
}) {
  const { t } = useI18n();
  return (
    <Card
      className={cn(
        'p-4',
        advisory.isEmergency && 'border-danger/30',
        compact && 'p-3.5 opacity-80',
      )}
    >
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge tone={SEVERITY_TONE[advisory.severity]} dot>
          {t(SEVERITY_LABEL_KEY[advisory.severity])}
        </Badge>
        <Badge tone="neutral">{t(ADVISORY_TYPE_LABEL_KEY[advisory.type])}</Badge>
        <span className="ml-auto text-[10px] text-faint">
          {t('advisories.posted', { time: relativeTime(advisory.publishAt) })}
        </span>
      </div>
      <h2 className="mt-2 text-base leading-snug">{advisory.title}</h2>
      <p
        className={cn(
          'mt-1 whitespace-pre-line text-sm leading-relaxed text-muted',
          compact && 'wt-line-clamp-2',
        )}
      >
        {advisory.body}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-line pt-2.5 text-[10px] text-faint">
        <span className="inline-flex items-center gap-1">
          <Globe2 size={12} />
          {audienceFor(advisory, purokName, t)}
        </span>
        {advisory.expiresAt && (
          <span className="inline-flex items-center gap-1">
            <CalendarClock size={12} />
            {t('advisories.until', { date: formatDate(advisory.expiresAt) })}
          </span>
        )}
      </div>
    </Card>
  );
}

export function AdvisoriesScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const state = useAsync(async () => {
    const [purok, groups] = await Promise.all([
      user?.purokId ? puroksRepo.get(user.purokId) : Promise.resolve(null),
      advisoriesRepo.listForPurok(user?.purokId),
    ]);
    return { purok, ...groups };
  }, [user?.purokId]);

  const data = state.data;
  const emergency = data?.active.find((advisory) => advisory.isEmergency);
  const smsMessage = t('sms.advisoryMessage', {
    purok: data?.purok?.name ?? t('advisories.wholeBarangay'),
  });

  return (
    <MobileShell>
      <Link
        to={paths.resident}
        className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft size={14} />
        {t('common.back')}
      </Link>

      {state.loading && <LoadingBlock label={t('common.loading')} rows={3} />}

      {state.error && (
        <Card className="p-4">
          <p className="text-sm font-medium text-danger">{state.error}</p>
          <Button variant="secondary" className="mt-3" onClick={state.reload}>
            {t('common.retry')}
          </Button>
        </Card>
      )}

      {data && (
        <>
          <header className="mb-4">
            <h1 className="text-2xl leading-tight">{t('advisories.title')}</h1>
            <p className="mt-1 text-sm text-muted">{t('advisories.subtitle')}</p>
          </header>

          {emergency && (
            <div className="mb-4 flex items-start gap-3 rounded-2xl bg-danger px-4 py-3.5 text-white shadow-float">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/15">
                <AlertTriangle size={18} />
              </span>
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">
                  {t('advisories.emergencyTitle')}
                </p>
                <p className="mt-0.5 text-sm font-semibold leading-snug">{emergency.title}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-white/85">
                  {t('advisories.emergencyBody')}
                </p>
              </div>
            </div>
          )}

          <SmsFallbackCard className="mb-4" context="advisory" message={smsMessage} />

          <section>
            <SectionHeader
              title={t('advisories.active')}
              action={<Megaphone size={17} className="text-brand-500" />}
            />
            {data.active.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<ShieldCheck size={22} />}
                  title={t('advisories.emptyTitle')}
                  body={t('advisories.emptyBody')}
                />
              </Card>
            ) : (
              <div className="space-y-2.5">
                {data.active.map((advisory) => (
                  <AdvisoryCard
                    key={advisory.id}
                    advisory={advisory}
                    purokName={data.purok?.name}
                  />
                ))}
              </div>
            )}
          </section>

          {data.past.length > 0 && (
            <section className="mt-5">
              <SectionHeader title={t('advisories.past')} />
              <div className="space-y-2.5">
                {data.past.map((advisory) => (
                  <AdvisoryCard
                    key={advisory.id}
                    advisory={advisory}
                    purokName={data.purok?.name}
                    compact
                  />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </MobileShell>
  );
}
