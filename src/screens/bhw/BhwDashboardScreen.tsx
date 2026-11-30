import { Link } from 'react-router-dom';
import {
  CalendarClock,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Droplets,
  FlaskConical,
  HeartPulse,
  Map,
  QrCode,
  Users,
} from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { PulseCard } from '@/components/PulseCard';
import { QuickAction } from '@/components/QuickAction';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { StatTile } from '@/components/ui/StatTile';
import { bhwHome } from '@/data/repositories/stats';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { formatLongDate, relativeTime } from '@/lib/format';
import {
  INCIDENT_CATEGORY_LABEL_KEY,
  STATUS_LABEL_KEY,
  URGENCY_LABEL_KEY,
} from '@/lib/labels';
import { STATUS_TONE, URGENCY_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { incidentDetailPath, paths, sourceTestPath } from '@/routes/paths';

export function BhwDashboardScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const state = useAsync(
    () => (user ? bhwHome(user) : Promise.reject(new Error('Not signed in'))),
    [user?.id, user?.purokId],
  );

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
          <header className="mb-4 flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-faint">{formatLongDate()}</p>
              <h1 className="mt-0.5 text-2xl leading-tight">{t('bhw.title')}</h1>
              <p className="mt-1 text-sm text-muted">
                {data.purok?.name ?? t('bhw.subtitle')}
              </p>
            </div>
            <Badge tone="safe" className="mt-1 shrink-0">
              {t('role.bhw')}
            </Badge>
          </header>

          <div className="grid grid-cols-2 gap-2.5">
            <StatTile
              icon={<ClipboardList size={16} />}
              label={t('bhw.assigned')}
              value={data.assigned.length}
              tone="brand"
            />
            <StatTile
              icon={<Droplets size={16} />}
              label={t('bhw.needsTest')}
              value={data.dueSources.length}
              tone={data.dueSources.length ? 'caution' : 'safe'}
            />
            <StatTile
              icon={<ClipboardCheck size={16} />}
              label={t('bhw.inspectionsDue')}
              value={data.stationsDue.length}
              tone={data.stationsDue.length ? 'caution' : 'safe'}
            />
            <StatTile
              icon={<CalendarClock size={16} />}
              label={t('bhw.surveysDue')}
              value={data.desludgeDue.length}
              tone={data.desludgeDue.length ? 'danger' : 'safe'}
            />
          </div>

          <div className="mt-4">
            <PulseCard pulse={data.pulse} />
          </div>

          <Link
            to={paths.bhwMap}
            className="mt-2.5 flex items-center justify-between rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-semibold text-brand-600 transition hover:border-brand-200 hover:bg-brand-50/40 dark:hover:bg-brand-900/20"
          >
            <span className="inline-flex items-center gap-2">
              <Map size={15} />
              {t('home.viewMap')}
            </span>
            <span aria-hidden="true">→</span>
          </Link>

          <section className="mt-5">
            <SectionHeader
              title={t('bhw.tasksTitle')}
              action={
                <Link
                  to={paths.bhwIncidents}
                  className="text-xs font-semibold text-brand-600 hover:underline"
                >
                  {t('common.viewAll')}
                </Link>
              }
            />
            {data.assigned.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<ClipboardCheck size={22} />}
                  title={t('bhw.noTasks')}
                />
              </Card>
            ) : (
              <div className="space-y-2">
                {data.assigned.slice(0, 4).map((incident) => (
                  <Link
                    key={incident.id}
                    to={incidentDetailPath('bhw', incident.id)}
                    className="wt-card flex items-start gap-3 p-3.5 transition active:scale-[0.99]"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
                      <ClipboardList size={17} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                          {incident.ticketNo}
                        </span>
                        <Badge tone={URGENCY_TONE[incident.urgency]}>
                          {t(URGENCY_LABEL_KEY[incident.urgency])}
                        </Badge>
                        <Badge tone={STATUS_TONE[incident.status]}>
                          {t(STATUS_LABEL_KEY[incident.status])}
                        </Badge>
                      </div>
                      <p className="mt-1 text-sm font-semibold leading-snug">
                        {t(INCIDENT_CATEGORY_LABEL_KEY[incident.category])}
                      </p>
                      <p className="mt-0.5 text-xs text-muted wt-line-clamp-2">
                        {incident.description}
                      </p>
                      <p className="mt-1 text-[10px] text-faint">
                        {relativeTime(incident.createdAt)}
                      </p>
                    </div>
                    <ChevronRight size={16} className="mt-1 shrink-0 text-faint" />
                  </Link>
                ))}
              </div>
            )}
          </section>

          <section className="mt-5">
            <SectionHeader title={t('home.quickActions')} />
            <div className="grid grid-cols-2 gap-2.5">
              <QuickAction to={paths.bhwScan} icon={QrCode} label={t('bhw.scanQr')} tone="brand" />
              <QuickAction
                to={
                  data.dueSources[0]
                    ? sourceTestPath('bhw', data.dueSources[0].id)
                    : paths.bhwSources
                }
                icon={FlaskConical}
                label={t('bhw.logTest')}
                tone="safe"
              />
              <QuickAction
                to={paths.bhwStations}
                icon={ClipboardCheck}
                label={t('bhw.checklist')}
                tone="caution"
              />
              <QuickAction
                to={paths.bhwSurveys}
                icon={Users}
                label={t('bhw.survey')}
                tone="brand"
              />
              <QuickAction
                to={paths.bhwHealth}
                icon={HeartPulse}
                label={t('nav.health')}
                tone="caution"
              />
              <QuickAction
                to={paths.bhwSources}
                icon={Droplets}
                label={t('nav.sources')}
                tone="safe"
              />
            </div>
          </section>

          <Card className="mt-4 flex items-center gap-3 p-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-safe-soft text-safe dark:bg-safe/15">
              <FlaskConical size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t('bhw.logTest')}</p>
              <p className="text-[11px] text-muted">
                {t('bhw.testsThisMonth', { count: data.testsThisMonth })} · {data.purok?.code}
              </p>
            </div>
            <Link
              to={
                data.dueSources[0]
                  ? sourceTestPath('bhw', data.dueSources[0].id)
                  : paths.bhwSources
              }
              className="text-xs font-semibold text-brand-600 hover:underline"
            >
              {t('common.viewAll')}
            </Link>
          </Card>
        </>
      )}
    </MobileShell>
  );
}
