import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Droplets,
  HeartPulse,
  Map,
  Megaphone,
  PlusCircle,
  ShieldCheck,
  Star,
  Store,
} from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { PulseCard } from '@/components/PulseCard';
import { QuickAction } from '@/components/QuickAction';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { residentHome } from '@/data/repositories/stats';
import type { AdvisorySeverity } from '@/data/types';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import {
  countdown,
  firstName,
  formatLongDate,
  relativeTime,
} from '@/lib/format';
import { OUTAGE_LABEL_KEY, RATING_LABEL_KEY, SEVERITY_LABEL_KEY } from '@/lib/labels';
import { useAuth } from '@/providers/AuthProvider';
import { paths } from '@/routes/paths';

const SEVERITY_TONE: Record<AdvisorySeverity, BadgeTone> = {
  critical: 'danger',
  warning: 'caution',
  info: 'brand',
};

const SEVERITY_ICON = {
  critical: 'bg-danger-soft text-danger dark:bg-danger/15',
  warning: 'bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution',
  info: 'bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200',
};

export function ResidentHomeScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const state = useAsync(
    () => (user ? residentHome(user) : Promise.reject(new Error('Not signed in'))),
    [user?.id, user?.purokId],
  );

  const hour = new Date().getHours();
  const greeting = hour < 12 ? t('home.morning') : hour < 18 ? t('home.afternoon') : t('home.evening');
  const data = state.data;
  const emergency = data?.advisories.find((advisory) => advisory.isEmergency);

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
          <header className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-faint">{formatLongDate()}</p>
              <h1 className="mt-0.5 text-2xl leading-tight">
                {greeting}, {firstName(user?.fullName ?? '')}
              </h1>
              <p className="mt-1 text-sm text-muted">{t('home.subtitle')}</p>
            </div>
            {data.purok && (
              <Badge tone="brand" className="mt-1 shrink-0">
                {data.purok.code}
              </Badge>
            )}
          </header>

          {emergency && (
            <Link
              to={paths.residentAdvisories}
              className="mb-4 flex items-start gap-3 rounded-2xl bg-danger px-4 py-3.5 text-white shadow-float transition active:scale-[0.99]"
            >
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/15">
                <AlertTriangle size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/80">
                  {t('home.emergency')}
                </p>
                <p className="mt-0.5 text-sm font-semibold leading-snug">{emergency.title}</p>
                <p className="mt-0.5 text-[11px] leading-snug text-white/85 wt-line-clamp-2">
                  {emergency.body}
                </p>
              </div>
              <ChevronRight size={17} className="mt-1 shrink-0 text-white/80" />
            </Link>
          )}

          <PulseCard
            pulse={data.pulse}
            footer={
              data.myRatingToday ? (
                <div className="flex items-center gap-2 rounded-xl bg-safe-soft px-3 py-2.5 text-sm font-medium text-safe-ink dark:bg-safe/15 dark:text-safe">
                  <CheckCircle2 size={17} />
                  <span>
                    {t('home.ratedToday')} · {t(RATING_LABEL_KEY[data.myRatingToday.level])}
                  </span>
                </div>
              ) : (
                <Link to={paths.residentRate} className="wt-btn-primary w-full">
                  <Droplets size={18} />
                  {t('home.rateNow')}
                </Link>
              )
            }
          />

          <Link
            to={paths.residentMap}
            className="mt-2.5 flex items-center justify-between rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-semibold text-brand-600 transition hover:border-brand-200 hover:bg-brand-50/40 dark:hover:bg-brand-900/20"
          >
            <span className="inline-flex items-center gap-2">
              <Map size={15} />
              {t('home.viewMap')}
            </span>
            <span aria-hidden="true">→</span>
          </Link>

          {data.outage && (
            <Link
              to={paths.residentOutages}
              className="wt-card mt-3 flex items-center gap-3 p-3.5 transition active:scale-[0.99]"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution">
                <Clock3 size={19} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-semibold">{data.outage.title}</p>
                  <Badge tone={data.outage.status === 'ongoing' ? 'caution' : 'brand'}>
                    {t(OUTAGE_LABEL_KEY[data.outage.status])}
                  </Badge>
                </div>
                <p className="mt-0.5 truncate text-[11px] text-muted">
                  {t('home.outageBoard')}
                  {data.outage.etaAt
                    ? ` · ${data.outage.status === 'ongoing' ? 'ETA ' : ''}${countdown(data.outage.etaAt)}`
                    : ''}
                </p>
              </div>
              <ChevronRight size={16} className="shrink-0 text-faint" />
            </Link>
          )}

          <section className="mt-5">
            <SectionHeader title={t('home.quickActions')} />
            <div className="grid grid-cols-2 gap-2.5">
              <QuickAction
                to={paths.residentReport}
                icon={PlusCircle}
                label={t('home.reportProblem')}
                tone="danger"
              />
              <QuickAction
                to={paths.residentWater}
                icon={Droplets}
                label={t('home.findWater')}
                tone="brand"
              />
              <QuickAction
                to={paths.residentOutages}
                icon={Clock3}
                label={t('home.outageBoard')}
                tone="caution"
              />
              <QuickAction
                to={paths.residentStations}
                icon={Store}
                label={t('home.stations')}
                tone="safe"
              />
              <QuickAction
                to={paths.residentSanitation}
                icon={ClipboardCheck}
                label={t('nav.sanitation')}
                tone="safe"
              />
              <QuickAction
                to={paths.residentAdvisories}
                icon={Megaphone}
                label={t('home.advisories')}
                tone="brand"
              />
              <QuickAction
                to={paths.residentHealth}
                icon={HeartPulse}
                label={t('nav.health')}
                tone="caution"
              />
              <QuickAction
                to={paths.residentRate}
                icon={Star}
                label={t('home.rateNow')}
                tone="safe"
              />
            </div>
          </section>

          <Link
            to={paths.residentReports}
            className="wt-card mt-3 flex items-center gap-3 p-3.5 transition active:scale-[0.99]"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
              <ClipboardList size={19} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t('report.myReports')}</p>
              <p className="mt-0.5 text-[11px] text-muted">{t('report.myReportsHint')}</p>
            </div>
            <ChevronRight size={16} className="shrink-0 text-faint" />
          </Link>

          <section className="mt-5">
            <SectionHeader
              title={t('home.advisories')}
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
                  icon={<ShieldCheck size={22} />}
                  title={t('home.noAdvisories')}
                  body={t('home.noAdvisories')}
                />
              </Card>
            ) : (
              <div className="space-y-2">
                {data.advisories.map((advisory) => (
                  <Link
                    key={advisory.id}
                    to={paths.residentAdvisories}
                    className="wt-card flex gap-3 p-3.5 transition active:scale-[0.99]"
                  >
                    <span
                      className={cn(
                        'grid h-9 w-9 shrink-0 place-items-center rounded-xl',
                        SEVERITY_ICON[advisory.severity],
                      )}
                    >
                      <Megaphone size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <Badge tone={SEVERITY_TONE[advisory.severity]}>
                          {t(SEVERITY_LABEL_KEY[advisory.severity])}
                        </Badge>
                        <span className="text-[10px] text-faint">
                          {relativeTime(advisory.publishAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-sm font-semibold leading-snug">{advisory.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted wt-line-clamp-2">
                        {advisory.body}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </MobileShell>
  );
}
