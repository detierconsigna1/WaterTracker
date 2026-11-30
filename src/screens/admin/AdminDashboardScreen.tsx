import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Bug,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  Clock3,
  Droplets,
  FileBarChart,
  HeartPulse,
  Megaphone,
  Settings,
  ShieldAlert,
  Store,
  Users,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { QuickAction } from '@/components/QuickAction';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { StatTile } from '@/components/ui/StatTile';
import { adminHome } from '@/data/repositories/stats';
import type { AdvisorySeverity, HeatLevel } from '@/data/types';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { formatLongDate, relativeTime } from '@/lib/format';
import {
  HEAT_LABEL_KEY,
  INCIDENT_CATEGORY_LABEL_KEY,
  SEVERITY_LABEL_KEY,
  STATUS_LABEL_KEY,
  URGENCY_LABEL_KEY,
} from '@/lib/labels';
import { STATUS_TONE, URGENCY_TONE } from '@/lib/status';
import { incidentDetailPath, paths, sourceDetailPath } from '@/routes/paths';

const HEAT_TONE: Record<HeatLevel, BadgeTone> = {
  good: 'safe',
  caution: 'caution',
  problem: 'danger',
  nodata: 'nodata',
};

const SEVERITY_TONE: Record<AdvisorySeverity, BadgeTone> = {
  critical: 'danger',
  warning: 'caution',
  info: 'brand',
};

export function AdminDashboardScreen() {
  const { t } = useI18n();
  const state = useAsync(() => adminHome(), []);
  const data = state.data;

  return (
    <AdminShell>
      {state.loading && <LoadingBlock label={t('common.loading')} rows={5} />}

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
          <header className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium text-faint">{formatLongDate()}</p>
              <h1 className="mt-0.5 text-2xl leading-tight md:text-3xl">{t('admin.title')}</h1>
              <p className="mt-1 text-sm text-muted">{t('admin.subtitle')}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {data.kpis.avgResolutionHours != null && (
                <span className="inline-flex min-h-tap items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-xs font-semibold text-muted">
                  <Activity size={14} className="text-brand-500" />
                  {t('admin.avgResolution')}: {t('admin.hours', { value: data.kpis.avgResolutionHours })}
                </span>
              )}
              <Link to={paths.adminIncidents} className="wt-btn-secondary">
                <Bug size={17} />
                {t('nav.incidents')}
              </Link>
              <Link to={paths.adminReports} className="wt-btn-primary">
                <FileBarChart size={17} />
                {t('nav.reports')}
              </Link>
            </div>
          </header>

          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
            <StatTile
              icon={<Bug size={16} />}
              label={t('admin.activeIncidents')}
              value={data.kpis.activeIncidents}
              tone={data.kpis.activeIncidents > 0 ? 'danger' : 'safe'}
            />
            <StatTile
              icon={<ClipboardList size={16} />}
              label={t('admin.pendingReports')}
              value={data.kpis.pendingReports}
              tone={data.kpis.pendingReports > 0 ? 'caution' : 'safe'}
            />
            <StatTile
              icon={<Droplets size={16} />}
              label={t('admin.unsafeSources')}
              value={data.kpis.unsafeSources}
              tone={data.kpis.unsafeSources > 0 ? 'danger' : 'safe'}
            />
            <StatTile
              icon={<Activity size={16} />}
              label={t('admin.ratingsToday')}
              value={data.kpis.ratingsToday}
              tone="brand"
            />
            <StatTile
              icon={<Store size={16} />}
              label={t('admin.nonCompliant')}
              value={data.kpis.nonCompliantStations}
              tone={data.kpis.nonCompliantStations > 0 ? 'caution' : 'safe'}
            />
            <StatTile
              icon={<HeartPulse size={16} />}
              label={t('admin.illness4w')}
              value={data.kpis.illnessCases4w}
              tone={data.kpis.illnessCases4w > 0 ? 'caution' : 'safe'}
            />
          </div>

          <div className="mt-5 grid gap-4 xl:grid-cols-3">
            <div className="min-w-0 space-y-4 xl:col-span-2">
              <section>
                <SectionHeader
                  title={t('home.pulseTitle')}
                  subtitle={t('admin.pulseBody')}
                  action={
                    <Link
                      to={paths.adminMap}
                      className="text-xs font-semibold text-brand-600 hover:underline"
                    >
                      {t('admin.viewMap')}
                    </Link>
                  }
                />
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {data.pulses.map((pulse) => {
                    return (
                      <Link
                        key={pulse.purokId}
                        to={`${paths.adminMap}?purok=${pulse.purokId}`}
                        className="wt-card p-3.5 transition hover:border-brand-200"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                              {pulse.code}
                            </p>
                            <p className="truncate text-sm font-semibold">{pulse.name}</p>
                          </div>
                          <Badge tone={HEAT_TONE[pulse.heat]} dot>
                            {t(HEAT_LABEL_KEY[pulse.heat])}
                          </Badge>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-muted">
                          <span>
                            {pulse.totalRatings} ratings · {pulse.householdsReporting}/
                            {pulse.householdsTotal} HH
                          </span>
                          <span className="font-semibold text-ink">{pulse.clearCount} clear</span>
                        </div>
                        <div className="mt-2 flex gap-1">
                          {[
                            ['bg-safe', pulse.clearCount],
                            ['bg-caution', pulse.cloudyCount],
                            ['bg-caution', pulse.badCount],
                            ['bg-danger', pulse.noSupplyCount],
                          ].map(([color, value], index) => (
                            <span
                              key={index}
                              className={`h-1.5 flex-1 rounded-full ${
                                (value as number) > 0 ? (color as string) : 'bg-line'
                              }`}
                            />
                          ))}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>

              <section>
                <Card className="overflow-hidden">
                  <div className="flex items-center justify-between border-b border-line px-4 py-3">
                    <h2 className="text-base">{t('admin.latestReports')}</h2>
                    <Link
                      to={paths.adminIncidents}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                    >
                      {t('common.viewAll')}
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>

                  {data.latest.length === 0 ? (
                    <EmptyState icon={<ClipboardList size={22} />} title={t('admin.noReports')} />
                  ) : (
                    <>
                      <div className="hidden overflow-x-auto md:block">
                        <table className="wt-table">
                          <thead>
                            <tr>
                              <th>Ticket</th>
                              <th>Concern</th>
                              <th>Purok</th>
                              <th>Urgency</th>
                              <th>Status</th>
                              <th className="hidden lg:table-cell">Filed</th>
                            </tr>
                          </thead>
                          <tbody>
                            {data.latest.map((incident) => {
                              const purok = data.pulses.find(
                                (item) => item.purokId === incident.purokId,
                              );
                              return (
                                <tr key={incident.id}>
                                  <td className="whitespace-nowrap font-mono text-[11px] text-muted">
                                    <Link
                                      to={incidentDetailPath('admin', incident.id)}
                                      className="text-brand-600 hover:underline"
                                    >
                                      {incident.ticketNo}
                                    </Link>
                                  </td>
                                  <td className="max-w-[220px]">
                                    <p className="truncate font-semibold">
                                      {t(INCIDENT_CATEGORY_LABEL_KEY[incident.category])}
                                    </p>
                                    <p className="truncate text-[11px] text-muted">
                                      {incident.description}
                                    </p>
                                  </td>
                                  <td className="whitespace-nowrap text-xs text-muted">
                                    {purok?.code ?? '—'}
                                  </td>
                                  <td>
                                    <Badge tone={URGENCY_TONE[incident.urgency]}>
                                      {t(URGENCY_LABEL_KEY[incident.urgency])}
                                    </Badge>
                                  </td>
                                  <td>
                                    <Badge tone={STATUS_TONE[incident.status]}>
                                      {t(STATUS_LABEL_KEY[incident.status])}
                                    </Badge>
                                  </td>
                                  <td className="hidden whitespace-nowrap text-[11px] text-faint lg:table-cell">
                                    {relativeTime(incident.createdAt)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <div className="divide-y divide-line md:hidden">
                        {data.latest.map((incident) => {
                          const purok = data.pulses.find(
                            (item) => item.purokId === incident.purokId,
                          );
                          return (
                            <Link
                              key={incident.id}
                              to={incidentDetailPath('admin', incident.id)}
                              className="flex items-start gap-2.5 px-4 py-3"
                            >
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-mono text-[10px] text-faint">
                                    {incident.ticketNo}
                                  </span>
                                  <Badge tone={URGENCY_TONE[incident.urgency]}>
                                    {t(URGENCY_LABEL_KEY[incident.urgency])}
                                  </Badge>
                                  <Badge tone={STATUS_TONE[incident.status]}>
                                    {t(STATUS_LABEL_KEY[incident.status])}
                                  </Badge>
                                </div>
                                <p className="mt-1 truncate text-sm font-semibold">
                                  {t(INCIDENT_CATEGORY_LABEL_KEY[incident.category])} · {purok?.code}
                                </p>
                                <p className="truncate text-xs text-muted">{incident.description}</p>
                              </div>
                              <ChevronRight size={15} className="mt-1 shrink-0 text-faint" />
                            </Link>
                          );
                        })}
                      </div>
                    </>
                  )}
                </Card>
              </section>

              <section>
                <SectionHeader title={t('admin.manage')} />
                <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
                  <QuickAction to={paths.adminUsers} icon={Users} label={t('nav.users')} tone="brand" />
                  <QuickAction
                    to={paths.adminSources}
                    icon={Droplets}
                    label={t('nav.sources')}
                    tone="safe"
                  />
                  <QuickAction
                    to={paths.adminStations}
                    icon={Store}
                    label={t('nav.stations')}
                    tone="caution"
                  />
                  <QuickAction
                    to={paths.adminOutages}
                    icon={Clock3}
                    label={t('nav.outages')}
                    tone="caution"
                  />
                  <QuickAction
                    to={paths.adminSanitation}
                    icon={ClipboardCheck}
                    label={t('nav.sanitation')}
                    tone="safe"
                  />
                  <QuickAction
                    to={paths.adminReports}
                    icon={FileBarChart}
                    label={t('nav.reports')}
                    tone="brand"
                  />
                  <QuickAction
                    to={paths.adminHealth}
                    icon={HeartPulse}
                    label={t('nav.health')}
                    tone="caution"
                  />
                  <QuickAction
                    to={paths.adminSettings}
                    icon={Settings}
                    label={t('nav.settings')}
                    tone="brand"
                  />
                </div>
              </section>
            </div>

            <div className="min-w-0 space-y-4">
              {data.pendingUsers.length > 0 && (
                <Card className="border-caution/40 bg-caution-soft/60 p-4 dark:bg-caution/10">
                  <div className="flex items-start gap-2.5">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-caution text-white">
                      <Users size={17} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-caution-ink dark:text-caution">
                        {data.pendingUsers.length} staff awaiting approval
                      </p>
                      <p className="mt-0.5 text-xs text-caution-ink/80 dark:text-caution/80">
                        {data.pendingUsers.map((user) => user.fullName).join(', ')}
                      </p>
                    </div>
                  </div>
                  <Link to={paths.adminUsers} className="wt-btn-secondary mt-3 w-full">
                    {t('admin.manage')}
                  </Link>
                </Card>
              )}

              <Card className="p-4">
                <SectionHeader
                  title={t('home.advisories')}
                  action={
                    <Link
                      to={paths.adminReports}
                      className="text-xs font-semibold text-brand-600 hover:underline"
                    >
                      {t('common.viewAll')}
                    </Link>
                  }
                />
                {data.advisories.length === 0 ? (
                  <p className="py-3 text-sm text-muted">{t('home.noAdvisories')}</p>
                ) : (
                  <div className="space-y-2.5">
                    {data.advisories.map((advisory) => (
                      <div key={advisory.id} className="flex items-start gap-2.5">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
                          <Megaphone size={15} />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <Badge tone={SEVERITY_TONE[advisory.severity]}>
                              {t(SEVERITY_LABEL_KEY[advisory.severity])}
                            </Badge>
                            <span className="text-[10px] text-faint">
                              {relativeTime(advisory.publishAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-xs font-semibold leading-snug">
                            {advisory.title}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-4">
                <SectionHeader title={t('admin.unsafeSources')} />
                {data.sourcesUnsafe.length === 0 ? (
                  <p className="py-2 text-sm text-muted">All tested sources are safe.</p>
                ) : (
                  <div className="space-y-2">
                    {data.sourcesUnsafe.map((source) => {
                      const purok = data.pulses.find((item) => item.purokId === source.purokId);
                      return (
                        <Link
                          key={source.id}
                          to={sourceDetailPath('admin', source.id)}
                          className="flex items-start gap-2.5 rounded-lg p-1 transition hover:bg-canvas"
                        >
                          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-danger-soft text-danger dark:bg-danger/15">
                            <ShieldAlert size={15} />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-semibold">{source.name}</p>
                            <p className="truncate text-[10px] text-muted">
                              {purok?.code} · {source.statusNote}
                            </p>
                          </div>
                          <ChevronRight size={14} className="mt-1 shrink-0 text-faint" />
                        </Link>
                      );
                    })}
                  </div>
                )}
                <Link to={paths.adminSources} className="wt-btn-ghost mt-2 w-full">
                  {t('admin.manage')}
                </Link>
              </Card>

              <Card className="border-danger/25 bg-danger-soft/50 p-4 dark:bg-danger/10">
                <div className="flex items-start gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-danger text-white">
                    <AlertTriangle size={17} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-danger-ink dark:text-danger">
                      Emergency broadcast
                    </p>
                    <p className="mt-0.5 text-xs leading-relaxed text-danger-ink/80 dark:text-danger/80">
                      Send a flood or contamination alert to every resident by push and SMS.
                    </p>
                  </div>
                </div>
                <Link to={paths.adminReports} className="wt-btn-secondary mt-3 w-full">
                  <Megaphone size={16} />
                  {t('home.emergency')}
                </Link>
              </Card>
            </div>
          </div>
        </>
      )}
    </AdminShell>
  );
}
