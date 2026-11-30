import { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Droplets,
  HeartPulse,
  Plus,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { ChartCard, CHART_AXIS_TICK, CHART_COLORS, CHART_GRID_STROKE, CHART_TOOLTIP } from '@/components/charts/ChartCard';
import { IllnessFormDialog } from '@/components/IllnessFormDialog';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Select } from '@/components/ui/Input';
import { StatTile } from '@/components/ui/StatTile';
import { healthRepo, type HealthDashboardData } from '@/data/repositories/health';
import type { HeatLevel, RiskRow } from '@/data/types';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { formatDate, formatLongDate, formatShortDate } from '@/lib/format';
import {
  AGE_GROUP_LABEL_KEY,
  HEAT_LABEL_KEY,
  ILLNESS_LABEL_KEY,
  ILLNESS_SOURCE_LABEL_KEY,
  RISK_LABEL_KEY,
  SEX_LABEL_KEY,
} from '@/lib/labels';
import { RISK_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';

const HEAT_TONE: Record<HeatLevel, BadgeTone> = {
  good: 'safe',
  caution: 'caution',
  problem: 'danger',
  nodata: 'nodata',
};

const PERIODS = [4, 8, 12, 26] as const;

function RiskCard({ row, className }: { row: RiskRow; className?: string }) {
  const { t } = useI18n();
  return (
    <Card className={cn('p-3.5', className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
            {row.code}
          </p>
          <p className="truncate text-sm font-semibold">{row.purokName}</p>
        </div>
        <Badge tone={RISK_TONE[row.riskLevel]} dot>
          {t(RISK_LABEL_KEY[row.riskLevel])}
        </Badge>
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        <div>
          <p className="text-[10px] text-faint">{t('health.riskScore')}</p>
          <p className="text-2xl font-bold leading-none">{row.riskScore}</p>
        </div>
        <Badge tone={HEAT_TONE[row.heat]}>
          {t('health.heat')}: {t(HEAT_LABEL_KEY[row.heat])}
        </Badge>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
        <div
          className={
            row.riskLevel === 'high'
              ? 'h-full rounded-full bg-danger'
              : row.riskLevel === 'moderate'
                ? 'h-full rounded-full bg-caution'
                : 'h-full rounded-full bg-safe'
          }
          style={{ width: `${Math.min(100, row.riskScore)}%` }}
        />
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-lg bg-canvas px-1 py-1.5">
          <p className="text-sm font-semibold">{row.illnessCases4w}</p>
          <p className="text-[9px] leading-tight text-faint">{t('health.casesShort')}</p>
        </div>
        <div className="rounded-lg bg-canvas px-1 py-1.5">
          <p className="text-sm font-semibold">{row.waterComplaints4w}</p>
          <p className="text-[9px] leading-tight text-faint">{t('health.complaintsShort')}</p>
        </div>
        <div className="rounded-lg bg-canvas px-1 py-1.5">
          <p className="text-sm font-semibold">{row.unsafeTests30d}</p>
          <p className="text-[9px] leading-tight text-faint">{t('health.unsafeTestsShort')}</p>
        </div>
      </div>
    </Card>
  );
}

function AgeBars({ data }: { data: HealthDashboardData }) {
  const { t } = useI18n();
  const max = Math.max(1, ...data.byAge.map((row) => row.cases));
  return (
    <Card className="p-4">
      <SectionHeader title={t('health.ageTitle')} subtitle={t('health.ageSubtitle')} />
      {data.byAge.length === 0 ? (
        <div className="grid h-32 place-items-center rounded-xl border border-dashed border-line bg-canvas text-center text-xs text-muted">
          {t('health.noCases')}
        </div>
      ) : (
        <div className="mt-3 space-y-2.5">
          {data.byAge.map((row) => (
            <div key={row.ageGroup}>
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-medium text-muted">{t(AGE_GROUP_LABEL_KEY[row.ageGroup])}</span>
                <span className="font-semibold text-ink">{row.cases}</span>
              </div>
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-brand-500"
                  style={{ width: `${Math.max(4, (row.cases / max) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export function HealthScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const role = user?.role ?? 'bhw';
  const [purokFilter, setPurokFilter] = useState('all');
  const [weeks, setWeeks] = useState<number>(12);
  const [logOpen, setLogOpen] = useState(false);

  const state = useAsync(async () => {
    if (!user) throw new Error('Not signed in');
    return healthRepo.dashboard(user, {
      purokId: purokFilter === 'all' ? null : purokFilter,
      weeks,
    });
  }, [user?.id, user?.role, user?.purokId, purokFilter, weeks]);

  const data = state.data;
  const Shell = role === 'admin' ? AdminShell : MobileShell;

  const riskChartData = useMemo(
    () =>
      (data?.risk ?? []).map((row) => ({
        label: row.code,
        cases: row.illnessCases4w,
        complaints: row.waterComplaints4w,
        unsafe: row.unsafeTests30d,
      })),
    [data?.risk],
  );

  const weeklyData = useMemo(
    () =>
      (data?.weekly ?? []).map((row) => ({
        label: formatShortDate(row.week),
        total: row.total,
        confirmed: row.confirmed,
      })),
    [data?.weekly],
  );

  const typeData = useMemo(
    () =>
      (data?.byType ?? []).map((row) => ({
        label: t(ILLNESS_LABEL_KEY[row.illness]),
        cases: row.cases,
      })),
    [data?.byType, t],
  );

  const purokById = useMemo(
    () => new Map((data?.puroks ?? []).map((purok) => [purok.id, purok])),
    [data?.puroks],
  );

  const highRisk = data?.risk.filter((row) => row.riskLevel === 'high').length ?? 0;
  const unsafeTests = data?.risk.reduce((sum, row) => sum + row.unsafeTests30d, 0) ?? 0;
  const totalComplaints = data?.risk.reduce((sum, row) => sum + row.waterComplaints4w, 0) ?? 0;

  return (
    <Shell>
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
          <header className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-medium text-faint">{formatLongDate()}</p>
              <h1 className="mt-0.5 text-2xl leading-tight md:text-3xl">
                {t('health.staffTitle')}
              </h1>
              <p className="mt-1 text-sm text-muted">
                {role === 'admin' ? t('health.adminSubtitle') : t('health.bhwSubtitle')}
              </p>
            </div>
            <Button icon={<Plus size={17} />} onClick={() => setLogOpen(true)}>
              {t('health.logCase')}
            </Button>
          </header>

          <Card className="mb-4 p-3.5">
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {role === 'admin' && (
                <Select
                  label={t('health.filterPurok')}
                  value={purokFilter}
                  onChange={(event) => setPurokFilter(event.target.value)}
                >
                  <option value="all">{t('health.allPuroks')}</option>
                  {data.puroks.map((purok) => (
                    <option key={purok.id} value={purok.id}>
                      {purok.name}
                    </option>
                  ))}
                </Select>
              )}
              <Select
                label={t('health.period')}
                value={String(weeks)}
                onChange={(event) => setWeeks(Number(event.target.value))}
              >
                {PERIODS.map((value) => (
                  <option key={value} value={value}>
                    {t('health.weeksValue', { count: value })}
                  </option>
                ))}
              </Select>
              <div className="flex items-start gap-2 rounded-xl bg-canvas px-3 py-2.5 text-[11px] leading-relaxed text-muted sm:col-span-2 lg:col-span-1">
                <ShieldCheck size={15} className="mt-0.5 shrink-0 text-safe" />
                <span>{t('health.privacyNote')}</span>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
            <StatTile
              icon={<HeartPulse size={16} />}
              label={t('health.casesWindow', { weeks: data.filters.weeks })}
              value={data.totalCases}
              tone={data.totalCases > 0 ? 'caution' : 'safe'}
            />
            <StatTile
              icon={<ShieldCheck size={16} />}
              label={t('health.confirmedCases')}
              value={data.confirmedCases}
              tone="safe"
            />
            <StatTile
              icon={<AlertTriangle size={16} />}
              label={t('health.highRiskPuroks')}
              value={highRisk}
              tone={highRisk > 0 ? 'danger' : 'safe'}
            />
            <StatTile
              icon={<Droplets size={16} />}
              label={t('health.unsafeTests30d')}
              value={unsafeTests}
              tone={unsafeTests > 0 ? 'danger' : 'safe'}
            />
          </div>

          <section className="mt-5">
            <SectionHeader
              title={t('health.riskTitle')}
              subtitle={t('health.riskSubtitle')}
            />
            <div className="grid gap-4 xl:grid-cols-2">
              <ChartCard
                title={t('health.riskDrivers')}
                subtitle={t('health.riskDriversSubtitle')}
                empty={riskChartData.length === 0}
                emptyLabel={t('health.noRiskBody')}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={riskChartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} vertical={false} />
                    <XAxis dataKey="label" tick={CHART_AXIS_TICK} axisLine={false} tickLine={false} />
                    <YAxis
                      allowDecimals={false}
                      tick={CHART_AXIS_TICK}
                      axisLine={false}
                      tickLine={false}
                      width={32}
                    />
                    <Tooltip {...CHART_TOOLTIP} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar
                      dataKey="cases"
                      name={t('health.casesShort')}
                      fill={CHART_COLORS.brand}
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="complaints"
                      name={t('health.complaintsShort')}
                      fill={CHART_COLORS.caution}
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="unsafe"
                      name={t('health.unsafeTestsShort')}
                      fill={CHART_COLORS.danger}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <div
                className={
                  data.risk.length === 1
                    ? 'grid gap-2.5'
                    : 'grid gap-2.5 sm:grid-cols-2'
                }
              >
                {data.risk.length === 0 ? (
                  <Card className="sm:col-span-2">
                    <EmptyState
                      icon={<Activity size={22} />}
                      title={t('health.noRisk')}
                      body={t('health.noRiskBody')}
                    />
                  </Card>
                ) : (
                  data.risk.map((row, index) => (
                    <RiskCard
                      key={row.purokId}
                      row={row}
                      className={
                        data.risk.length > 1 &&
                        index === data.risk.length - 1 &&
                        data.risk.length % 2 === 1
                          ? 'sm:col-span-2'
                          : undefined
                      }
                    />
                  ))
                )}
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-faint">{t('health.riskHint')}</p>
          </section>

          <div className="mt-5 grid gap-4 lg:grid-cols-2">
            <ChartCard
              title={t('health.trendTitle')}
              subtitle={t('health.trendSubtitle')}
              empty={data.totalCases === 0}
              emptyLabel={t('health.noCasesBody')}
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} vertical={false} />
                  <XAxis
                    dataKey="label"
                    tick={CHART_AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                    interval="preserveStartEnd"
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={CHART_AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                    width={32}
                  />
                  <Tooltip {...CHART_TOOLTIP} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Line
                    type="monotone"
                    dataKey="total"
                    name={t('health.total')}
                    stroke={CHART_COLORS.brand}
                    strokeWidth={2.5}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="confirmed"
                    name={t('health.confirmed')}
                    stroke={CHART_COLORS.safe}
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title={t('health.typeTitle')}
              subtitle={t('health.typeSubtitle')}
              empty={typeData.length === 0}
              emptyLabel={t('health.noCasesBody')}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={typeData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} horizontal={false} />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tick={CHART_AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={104}
                    tick={CHART_AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip {...CHART_TOOLTIP} />
                  <Bar
                    dataKey="cases"
                    name={t('health.casesShort')}
                    fill={CHART_COLORS.brand}
                    radius={[0, 6, 6, 0]}
                    barSize={16}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <AgeBars data={data} />
            <Card className="p-4">
              <SectionHeader title={t('health.summaryTitle')} subtitle={t('health.summarySubtitle')} />
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <div className="rounded-xl bg-canvas px-3 py-2.5">
                  <p className="text-[10px] text-faint">{t('health.complaints4w')}</p>
                  <p className="mt-1 text-xl font-bold leading-none">{totalComplaints}</p>
                </div>
                <div className="rounded-xl bg-canvas px-3 py-2.5">
                  <p className="text-[10px] text-faint">{t('health.unsafeTests30d')}</p>
                  <p className="mt-1 text-xl font-bold leading-none">{unsafeTests}</p>
                </div>
                <div className="rounded-xl bg-canvas px-3 py-2.5">
                  <p className="text-[10px] text-faint">{t('health.confirmedCases')}</p>
                  <p className="mt-1 text-xl font-bold leading-none">{data.confirmedCases}</p>
                </div>
                <div className="rounded-xl bg-canvas px-3 py-2.5">
                  <p className="text-[10px] text-faint">{t('health.totalCases')}</p>
                  <p className="mt-1 text-xl font-bold leading-none">{data.totalCases}</p>
                </div>
              </div>
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-brand-50 px-3 py-2.5 text-[11px] leading-relaxed text-brand-700 dark:bg-brand-900/30 dark:text-brand-100">
                <TrendingUp size={15} className="mt-0.5 shrink-0" />
                <span>{t('health.riskHint')}</span>
              </div>
            </Card>
          </div>

          <section className="mt-5">
            <SectionHeader
              title={t('health.recentTitle')}
              subtitle={t('health.recentSubtitle')}
            />
            <Card className="overflow-hidden">
              {data.recent.length === 0 ? (
                <EmptyState
                  icon={<HeartPulse size={22} />}
                  title={t('health.noCases')}
                  body={t('health.noCasesBody')}
                />
              ) : (
                <>
                  <div className="hidden overflow-x-auto md:block">
                    <table className="wt-table">
                      <thead>
                        <tr>
                          <th>{t('health.week')}</th>
                          <th>{t('health.filterPurok')}</th>
                          <th>{t('health.formIllness')}</th>
                          <th>{t('health.formAge')}</th>
                          <th>{t('health.casesShort')}</th>
                          <th>{t('health.source')}</th>
                          <th>{t('health.confirmed')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recent.map((row) => (
                          <tr key={row.id}>
                            <td className="whitespace-nowrap text-xs text-muted">
                              {formatDate(row.onsetWeek)}
                            </td>
                            <td className="whitespace-nowrap text-xs">
                              {purokById.get(row.purokId)?.code ?? '—'}
                            </td>
                            <td className="text-xs font-semibold">
                              {t(ILLNESS_LABEL_KEY[row.illness])}
                            </td>
                            <td className="whitespace-nowrap text-xs text-muted">
                              {t(AGE_GROUP_LABEL_KEY[row.ageGroup])} · {t(SEX_LABEL_KEY[row.sex])}
                            </td>
                            <td className="text-sm font-semibold">{row.caseCount}</td>
                            <td className="whitespace-nowrap text-xs text-muted">
                              {t(ILLNESS_SOURCE_LABEL_KEY[row.source])}
                            </td>
                            <td>
                              <Badge tone={row.isConfirmed ? 'safe' : 'caution'}>
                                {row.isConfirmed ? t('health.confirmed') : t('health.unconfirmed')}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="divide-y divide-line md:hidden">
                    {data.recent.map((row) => (
                      <div key={row.id} className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-semibold text-faint">
                            {formatDate(row.onsetWeek)}
                          </span>
                          <Badge tone={row.isConfirmed ? 'safe' : 'caution'}>
                            {row.isConfirmed ? t('health.confirmed') : t('health.unconfirmed')}
                          </Badge>
                          <Badge tone="neutral">
                            {purokById.get(row.purokId)?.code ?? '—'}
                          </Badge>
                        </div>
                        <p className="mt-1 text-sm font-semibold">
                          {t(ILLNESS_LABEL_KEY[row.illness])} · {row.caseCount}
                        </p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {t(AGE_GROUP_LABEL_KEY[row.ageGroup])} · {t(SEX_LABEL_KEY[row.sex])} ·{' '}
                          {t(ILLNESS_SOURCE_LABEL_KEY[row.source])}
                        </p>
                        {row.notes && (
                          <p className="mt-1 text-[11px] leading-relaxed text-faint">{row.notes}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Card>
          </section>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-3.5 py-3 text-[11px] leading-relaxed text-muted">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-safe" />
            <span>{t('health.privacyNote')}</span>
          </div>

          <IllnessFormDialog
            open={logOpen}
            onClose={() => setLogOpen(false)}
            onSaved={state.reload}
            user={user!}
            puroks={data.puroks}
            defaultPurokId={data.filters.purokId}
          />
        </>
      )}
    </Shell>
  );
}
