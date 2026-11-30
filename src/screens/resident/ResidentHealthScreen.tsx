import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronRight,
  HeartPulse,
  Map,
  Megaphone,
  PlusCircle,
  ShieldCheck,
  Store,
} from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { PulseCard } from '@/components/PulseCard';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { healthRepo } from '@/data/repositories/health';
import type { AdvisorySeverity, SourceStatus } from '@/data/types';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { relativeTime } from '@/lib/format';
import { SEVERITY_LABEL_KEY, SOURCE_STATUS_LABEL_KEY } from '@/lib/labels';
import { useAuth } from '@/providers/AuthProvider';
import { paths } from '@/routes/paths';

const SEVERITY_TONE: Record<AdvisorySeverity, BadgeTone> = {
  critical: 'danger',
  warning: 'caution',
  info: 'brand',
};

const SEVERITY_ICON: Record<AdvisorySeverity, string> = {
  critical: 'bg-danger-soft text-danger dark:bg-danger/15',
  warning: 'bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution',
  info: 'bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200',
};

const SOURCE_STATUSES: SourceStatus[] = ['safe', 'caution', 'unsafe', 'unknown'];

const SYMPTOM_KEYS = [
  'residentHealth.symptom1',
  'residentHealth.symptom2',
  'residentHealth.symptom3',
  'residentHealth.symptom4',
] as const;

const TIP_KEYS = [
  'residentHealth.tip1',
  'residentHealth.tip2',
  'residentHealth.tip3',
  'residentHealth.tip4',
] as const;

export function ResidentHealthScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const state = useAsync(async () => {
    if (!user) throw new Error('Not signed in');
    return healthRepo.residentHealth(user);
  }, [user?.id, user?.purokId]);

  const data = state.data;

  return (
    <MobileShell>
      {state.loading && <LoadingBlock label={t('common.loading')} rows={4} />}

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
            <p className="text-xs font-medium text-faint">{t('residentHealth.kicker')}</p>
            <h1 className="mt-0.5 text-2xl leading-tight">{t('residentHealth.title')}</h1>
            <p className="mt-1 text-sm text-muted">{t('residentHealth.subtitle')}</p>
          </header>

          {!data.purok ? (
            <Card>
              <EmptyState
                icon={<HeartPulse size={22} />}
                title={t('residentHealth.noPurok')}
                body={t('residentHealth.noPurokBody')}
              />
            </Card>
          ) : (
            <>
              <PulseCard
                pulse={data.pulse}
                footer={
                  <Link to={paths.residentMap} className="wt-btn-secondary w-full">
                    <Map size={17} />
                    {t('residentHealth.viewMap')}
                  </Link>
                }
              />

              <Card className="mt-3 p-4">
                <SectionHeader
                  title={t('residentHealth.sourcesTitle')}
                  subtitle={t('residentHealth.sourcesSubtitle')}
                  action={
                    <Link
                      to={paths.residentWater}
                      className="text-xs font-semibold text-brand-600 hover:underline"
                    >
                      {t('residentHealth.viewSources')}
                    </Link>
                  }
                />
                {data.sourceSummary.total === 0 ? (
                  <p className="py-2 text-sm text-muted">{t('residentHealth.noSources')}</p>
                ) : (
                  <div className="grid grid-cols-4 gap-1.5">
                    {SOURCE_STATUSES.map((status) => (
                      <div key={status} className="rounded-xl bg-canvas px-1 py-2 text-center">
                        <p className="text-lg font-bold leading-none">
                          {data.sourceSummary[status]}
                        </p>
                        <p className="mt-1 truncate text-[9px] font-medium leading-tight text-muted">
                          {t(SOURCE_STATUS_LABEL_KEY[status])}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
                <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2.5">
                  <span className="inline-flex items-center gap-2 text-xs text-muted">
                    <Store size={14} className="text-brand-500" />
                    {t('residentHealth.stationsHint')}
                  </span>
                  <Link
                    to={paths.residentStations}
                    className="text-xs font-semibold text-brand-600 hover:underline"
                  >
                    {t('residentHealth.viewStations')}
                  </Link>
                </div>
              </Card>

              {data.outage && (
                <Link
                  to={paths.residentOutages}
                  className="wt-card mt-3 flex items-center gap-3 p-3.5 transition active:scale-[0.99]"
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution">
                    <AlertTriangle size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{data.outage.title}</p>
                    <p className="mt-0.5 truncate text-[11px] text-muted">
                      {t('residentHealth.outageBody')}
                    </p>
                  </div>
                  <ChevronRight size={16} className="shrink-0 text-faint" />
                </Link>
              )}

              <section className="mt-5">
                <SectionHeader
                  title={t('residentHealth.advisoriesTitle')}
                  action={
                    <Link
                      to={paths.residentAdvisories}
                      className="text-xs font-semibold text-brand-600 hover:underline"
                    >
                      {t('home.seeAll')}
                    </Link>
                  }
                />
                {data.advisories.length === 0 ? (
                  <Card>
                    <EmptyState
                      icon={<Megaphone size={22} />}
                      title={t('residentHealth.noAdvisories')}
                      body={t('residentHealth.noAdvisoriesBody')}
                    />
                  </Card>
                ) : (
                  <div className="space-y-2">
                    {data.advisories.slice(0, 3).map((advisory) => (
                      <Link
                        key={advisory.id}
                        to={paths.residentAdvisories}
                        className="wt-card flex gap-3 p-3.5 transition active:scale-[0.99]"
                      >
                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${SEVERITY_ICON[advisory.severity]}`}
                        >
                          <Megaphone size={17} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge tone={SEVERITY_TONE[advisory.severity]}>
                              {t(SEVERITY_LABEL_KEY[advisory.severity])}
                            </Badge>
                            <span className="text-[10px] text-faint">
                              {relativeTime(advisory.publishAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-sm font-semibold leading-snug">
                            {advisory.title}
                          </p>
                          <p className="mt-0.5 text-[11px] leading-relaxed text-muted wt-line-clamp-2">
                            {advisory.body}
                          </p>
                        </div>
                        <ChevronRight size={16} className="mt-1 shrink-0 text-faint" />
                      </Link>
                    ))}
                  </div>
                )}
              </section>

              <Card className="mt-5 border-danger/25 bg-danger-soft/40 p-4 dark:bg-danger/10">
                <div className="flex items-start gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-danger text-white">
                    <AlertTriangle size={17} />
                  </span>
                  <div>
                    <h2 className="text-base text-danger-ink dark:text-danger">
                      {t('residentHealth.whenTitle')}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-danger-ink/80 dark:text-danger/80">
                      {t('residentHealth.whenBody')}
                    </p>
                  </div>
                </div>
                <ul className="mt-3 space-y-1.5">
                  {SYMPTOM_KEYS.map((key) => (
                    <li
                      key={key}
                      className="flex items-start gap-2 text-xs leading-relaxed text-danger-ink/90 dark:text-danger/90"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-danger" />
                      <span>{t(key)}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="mt-3 p-4">
                <div className="flex items-start gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-safe-soft text-safe dark:bg-safe/15">
                    <ShieldCheck size={17} />
                  </span>
                  <div>
                    <h2 className="text-base">{t('residentHealth.tipsTitle')}</h2>
                    <p className="mt-1 text-xs leading-relaxed text-muted">
                      {t('residentHealth.tipsBody')}
                    </p>
                  </div>
                </div>
                <ol className="mt-3 space-y-2">
                  {TIP_KEYS.map((key, index) => (
                    <li key={key} className="flex items-start gap-2.5">
                      <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
                        {index + 1}
                      </span>
                      <span className="text-xs leading-relaxed text-muted">{t(key)}</span>
                    </li>
                  ))}
                </ol>
              </Card>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Link to={paths.residentReport} className="wt-btn-primary">
                  <PlusCircle size={17} />
                  {t('residentHealth.reportCta')}
                </Link>
                <Link to={paths.residentAdvisories} className="wt-btn-secondary">
                  <Megaphone size={17} />
                  {t('residentHealth.advisoriesCta')}
                </Link>
              </div>

              <div className="mt-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-3.5 py-3 text-[11px] leading-relaxed text-muted">
                <ShieldCheck size={15} className="mt-0.5 shrink-0 text-safe" />
                <span>{t('residentHealth.privacy')}</span>
              </div>
            </>
          )}
        </>
      )}
    </MobileShell>
  );
}
