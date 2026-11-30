import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Bug,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  Download,
  Droplets,
  FileBarChart,
  HeartPulse,
  ShieldCheck,
  Store,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AdminShell } from '@/components/layout/AdminShell';
import {
  ChartCard,
  CHART_AXIS_TICK,
  CHART_COLORS,
  CHART_GRID_STROKE,
  CHART_TOOLTIP,
} from '@/components/charts/ChartCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Select } from '@/components/ui/Input';
import { StatTile } from '@/components/ui/StatTile';
import { analyticsRepo, type AnalyticsPeriod } from '@/data/repositories/analytics';
import type { SourceStatus } from '@/data/types';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { downloadCsv } from '@/lib/export';
import { formatDateTime, formatShortDate, relativeTime, todayIso } from '@/lib/format';
import {
  INCIDENT_CATEGORY_LABEL_KEY,
  SOURCE_STATUS_LABEL_KEY,
  STATUS_LABEL_KEY,
  URGENCY_LABEL_KEY,
} from '@/lib/labels';
import { STATUS_TONE, URGENCY_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { incidentDetailPath, paths } from '@/routes/paths';

const PERIODS: AnalyticsPeriod[] = [7, 30, 90];

const SOURCE_COLORS: Record<SourceStatus, string> = {
  safe: CHART_COLORS.safe,
  caution: CHART_COLORS.caution,
  unsafe: CHART_COLORS.danger,
  unknown: CHART_COLORS.nodata,
};

function hoursLabel(value: number | null): string {
  return value == null ? '—' : `${value} h`;
}

function percentLabel(value: number | null): string {
  return value == null ? '—' : `${value}%`;
}

export function AdminAnalyticsScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const [days, setDays] = useState<AnalyticsPeriod>(30);
  const [purokId, setPurokId] = useState('all');
  const [exportingPdf, setExportingPdf] = useState(false);

  const state = useAsync(async () => {
    if (!user) throw new Error('Not signed in');
    return analyticsRepo.load(user, {
      days,
      purokId: purokId === 'all' ? null : purokId,
    });
  }, [user?.id, user?.role, days, purokId]);

  const data = state.data;

  const trendData = useMemo(
    () =>
      (data?.trend ?? []).map((row) => ({
        ...row,
        label: formatShortDate(row.date),
      })),
    [data?.trend],
  );

  const categoryData = useMemo(
    () =>
      (data?.categories ?? []).map((row) => ({
        ...row,
        label: t(INCIDENT_CATEGORY_LABEL_KEY[row.category]),
      })),
    [data?.categories, t],
  );

  const purokData = useMemo(
    () => (data?.puroks ?? []).map((row) => ({ ...row, label: row.code })),
    [data?.puroks],
  );

  const resolutionData = useMemo(
    () =>
      (data?.categories ?? [])
        .filter((row) => row.avgResolutionHours != null)
        .map((row) => ({
          label: t(INCIDENT_CATEGORY_LABEL_KEY[row.category]),
          hours: row.avgResolutionHours,
        })),
    [data?.categories, t],
  );

  const sourceData = useMemo(
    () =>
      (data?.sourceStatus ?? [])
        .filter((row) => row.count > 0)
        .map((row) => ({
          name: t(SOURCE_STATUS_LABEL_KEY[row.status]),
          value: row.count,
          status: row.status,
        })),
    [data?.sourceStatus, t],
  );

  const purokById = useMemo(
    () => new Map((data?.purokOptions ?? []).map((purok) => [purok.id, purok])),
    [data?.purokOptions],
  );

  const periodLabel =
    days === 7
      ? t('analytics.last7')
      : days === 90
        ? t('analytics.last90')
        : t('analytics.last30');

  const purokLabel = data?.filters.purokId
    ? purokById.get(data.filters.purokId)?.name ?? t('analytics.allPuroks')
    : t('analytics.allPuroks');

  const exportCsv = () => {
    if (!data) return;
    const rows: Array<Array<string | number | null>> = [
      [
        t('analytics.csvTicket'),
        t('analytics.csvCategory'),
        t('analytics.csvPurok'),
        t('analytics.csvUrgency'),
        t('analytics.csvStatus'),
        t('analytics.csvFiled'),
        t('analytics.csvResolved'),
        t('analytics.csvHours'),
        t('analytics.csvDescription'),
      ],
      ...data.incidents.map((incident) => {
        const hours = incident.resolvedAt
          ? (new Date(incident.resolvedAt).getTime() -
              new Date(incident.createdAt).getTime()) /
            3_600_000
          : null;
        return [
          incident.ticketNo,
          t(INCIDENT_CATEGORY_LABEL_KEY[incident.category]),
          purokById.get(incident.purokId)?.code ?? '',
          t(URGENCY_LABEL_KEY[incident.urgency]),
          t(STATUS_LABEL_KEY[incident.status]),
          formatDateTime(incident.createdAt),
          incident.resolvedAt ? formatDateTime(incident.resolvedAt) : '',
          hours == null ? '' : Math.round(hours * 10) / 10,
          incident.description,
        ];
      }),
    ];
    downloadCsv(`watertrack-incidents-${todayIso()}.csv`, rows);
    push(t('analytics.exported'), 'success');
  };

  const exportPdf = async () => {
    if (!data) return;
    setExportingPdf(true);
    try {
      const { jsPDF } = await import('jspdf');
      const { default: autoTable } = await import('jspdf-autotable');
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const margin = 40;

      doc.setFontSize(16);
      doc.setTextColor(10, 42, 59);
      doc.text(t('analytics.pdfTitle'), margin, 48);
      doc.setFontSize(9);
      doc.setTextColor(86, 112, 127);
      doc.text(
        `${t('app.barangay')} · ${t('analytics.generated', {
          date: formatDateTime(new Date()),
        })}`,
        margin,
        66,
      );
      doc.text(
        `${t('analytics.period')}: ${periodLabel} · ${t('analytics.purok')}: ${purokLabel}`,
        margin,
        80,
      );

      autoTable(doc, {
        startY: 96,
        head: [[t('analytics.pdfSummary'), '']],
        body: [
          [t('analytics.kpiIncidents'), String(data.kpis.incidents)],
          [t('analytics.kpiOpen'), String(data.kpis.openIncidents)],
          [t('analytics.kpiResolutionRate'), percentLabel(data.kpis.resolutionRate)],
          [t('analytics.kpiAvgResolution'), hoursLabel(data.kpis.avgResolutionHours)],
          [t('analytics.kpiRatings'), String(data.kpis.ratings)],
          [t('analytics.kpiClearRate'), percentLabel(data.kpis.clearRate)],
          [t('analytics.kpiUnsafeSources'), String(data.kpis.unsafeSources)],
          [t('analytics.kpiSanitationOverdue'), String(data.kpis.sanitationOverdue)],
          [t('analytics.kpiIllness'), String(data.kpis.illnessCases)],
          [t('analytics.kpiNonCompliant'), String(data.kpis.nonCompliantStations)],
        ],
        theme: 'grid',
        styles: { fontSize: 9, cellPadding: 4 },
        headStyles: { fillColor: [2, 136, 209], textColor: 255 },
      });

      let y =
        (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ??
        110;
      autoTable(doc, {
        startY: y + 16,
        head: [
          [
            t('analytics.category'),
            t('analytics.total'),
            t('analytics.kpiOpen'),
            t('analytics.avgHours'),
          ],
        ],
        body: data.categories.map((row) => [
          t(INCIDENT_CATEGORY_LABEL_KEY[row.category]),
          String(row.total),
          String(row.open),
          hoursLabel(row.avgResolutionHours),
        ]),
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [2, 136, 209], textColor: 255 },
      });

      y = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? y;
      autoTable(doc, {
        startY: y + 16,
        head: [
          [
            t('analytics.tablePurok'),
            t('analytics.tableIncidents'),
            t('analytics.tableOpen'),
            t('analytics.tableRatings'),
            t('analytics.tableClear'),
            t('analytics.tableUnsafe'),
            t('analytics.tableSanitation'),
            t('analytics.tableIllness'),
          ],
        ],
        body: data.puroks.map((row) => [
          row.name,
          String(row.incidents),
          String(row.openIncidents),
          String(row.ratings),
          String(row.clear),
          String(row.unsafeSources),
          String(row.sanitationOverdue),
          String(row.illnessCases),
        ]),
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [2, 136, 209], textColor: 255 },
      });

      y = (doc as unknown as { lastAutoTable?: { finalY?: number } }).lastAutoTable?.finalY ?? y;
      autoTable(doc, {
        startY: y + 16,
        head: [
          [
            t('analytics.csvTicket'),
            t('analytics.category'),
            t('analytics.csvPurok'),
            t('analytics.csvStatus'),
            t('analytics.csvFiled'),
          ],
        ],
        body: data.incidents.map((incident) => [
          incident.ticketNo,
          t(INCIDENT_CATEGORY_LABEL_KEY[incident.category]),
          purokById.get(incident.purokId)?.code ?? '',
          t(STATUS_LABEL_KEY[incident.status]),
          formatDateTime(incident.createdAt),
        ]),
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 3 },
        headStyles: { fillColor: [2, 136, 209], textColor: 255 },
      });

      doc.save(`watertrack-analytics-${todayIso()}.pdf`);
      push(t('analytics.exported'), 'success');
    } catch {
      push(t('analytics.exportError'), 'error');
    } finally {
      setExportingPdf(false);
    }
  };

  return (
    <AdminShell>
      {state.loading && <LoadingBlock label={t('common.loading')} rows={6} />}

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
          <header className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-end xl:justify-between">
            <div>
              <p className="text-xs font-medium text-faint">{t('analytics.kicker')}</p>
              <h1 className="mt-0.5 text-2xl leading-tight md:text-3xl">
                {t('analytics.title')}
              </h1>
              <p className="mt-1 text-sm text-muted">{t('analytics.subtitle')}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link to={paths.adminIncidents} className="wt-btn-secondary">
                <Bug size={17} />
                {t('analytics.viewIncidents')}
              </Link>
              <Button
                variant="secondary"
                icon={<Download size={16} />}
                onClick={exportCsv}
              >
                {t('analytics.exportCsv')}
              </Button>
              <Button
                icon={<FileBarChart size={16} />}
                loading={exportingPdf}
                onClick={() => void exportPdf()}
              >
                {t('analytics.exportPdf')}
              </Button>
            </div>
          </header>

          <Card className="mb-4 p-3.5">
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <Select
                label={t('analytics.period')}
                value={String(days)}
                onChange={(event) => setDays(Number(event.target.value) as AnalyticsPeriod)}
              >
                {PERIODS.map((value) => (
                  <option key={value} value={value}>
                    {value === 7
                      ? t('analytics.last7')
                      : value === 90
                        ? t('analytics.last90')
                        : t('analytics.last30')}
                  </option>
                ))}
              </Select>
              <Select
                label={t('analytics.purok')}
                value={purokId}
                onChange={(event) => setPurokId(event.target.value)}
              >
                <option value="all">{t('analytics.allPuroks')}</option>
                {data.purokOptions.map((purok) => (
                  <option key={purok.id} value={purok.id}>
                    {purok.name}
                  </option>
                ))}
              </Select>
              <div className="rounded-xl bg-canvas px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('analytics.generatedLabel')}
                </p>
                <p className="mt-0.5 text-xs font-medium">
                  {formatDateTime(new Date())}
                </p>
              </div>
              <div className="flex items-start gap-2 rounded-xl bg-canvas px-3 py-2.5 text-[11px] leading-relaxed text-muted">
                <ShieldCheck size={15} className="mt-0.5 shrink-0 text-safe" />
                <span>{t('analytics.privacy')}</span>
              </div>
            </div>
          </Card>

          <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4 xl:grid-cols-5">
            <StatTile
              icon={<Bug size={16} />}
              label={t('analytics.kpiIncidents')}
              value={data.kpis.incidents}
              tone="brand"
            />
            <StatTile
              icon={<Clock3 size={16} />}
              label={t('analytics.kpiOpen')}
              value={data.kpis.openIncidents}
              tone={data.kpis.openIncidents > 0 ? 'caution' : 'safe'}
            />
            <StatTile
              icon={<TrendingUp size={16} />}
              label={t('analytics.kpiResolutionRate')}
              value={percentLabel(data.kpis.resolutionRate)}
              tone="safe"
            />
            <StatTile
              icon={<Activity size={16} />}
              label={t('analytics.kpiAvgResolution')}
              value={hoursLabel(data.kpis.avgResolutionHours)}
              tone="brand"
            />
            <StatTile
              icon={<Droplets size={16} />}
              label={t('analytics.kpiRatings')}
              value={data.kpis.ratings}
              tone="brand"
            />
            <StatTile
              icon={<ShieldCheck size={16} />}
              label={t('analytics.kpiClearRate')}
              value={percentLabel(data.kpis.clearRate)}
              tone="safe"
            />
            <StatTile
              icon={<AlertTriangle size={16} />}
              label={t('analytics.kpiUnsafeSources')}
              value={data.kpis.unsafeSources}
              tone={data.kpis.unsafeSources > 0 ? 'danger' : 'safe'}
            />
            <StatTile
              icon={<ClipboardCheck size={16} />}
              label={t('analytics.kpiSanitationOverdue')}
              value={data.kpis.sanitationOverdue}
              tone={data.kpis.sanitationOverdue > 0 ? 'caution' : 'safe'}
            />
            <StatTile
              icon={<HeartPulse size={16} />}
              label={t('analytics.kpiIllness')}
              value={data.kpis.illnessCases}
              tone={data.kpis.illnessCases > 0 ? 'caution' : 'safe'}
            />
            <StatTile
              icon={<Store size={16} />}
              label={t('analytics.kpiNonCompliant')}
              value={data.kpis.nonCompliantStations}
              tone={data.kpis.nonCompliantStations > 0 ? 'danger' : 'safe'}
            />
          </div>

          <div className="mt-5 grid gap-4 xl:grid-cols-2">
            <ChartCard
              title={t('analytics.ratingTrend')}
              subtitle={t('analytics.ratingTrendSubtitle')}
              empty={trendData.length === 0}
              emptyLabel={t('analytics.noDataBody')}
            >
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="clearFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={CHART_COLORS.safe} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={CHART_COLORS.safe} stopOpacity={0.02} />
                    </linearGradient>
                    <linearGradient id="problemFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={CHART_COLORS.caution} stopOpacity={0.35} />
                      <stop offset="100%" stopColor={CHART_COLORS.caution} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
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
                  <Area
                    type="monotone"
                    dataKey="clear"
                    name={t('analytics.clearRatings')}
                    stroke={CHART_COLORS.safe}
                    fill="url(#clearFill)"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="problem"
                    name={t('analytics.problemRatings')}
                    stroke={CHART_COLORS.caution}
                    fill="url(#problemFill)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title={t('analytics.sourceStatus')}
              subtitle={t('analytics.sourceStatusSubtitle')}
              empty={sourceData.length === 0}
              emptyLabel={t('analytics.noDataBody')}
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sourceData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={2}
                  >
                    {sourceData.map((row) => (
                      <Cell key={row.status} fill={SOURCE_COLORS[row.status]} />
                    ))}
                  </Pie>
                  <Tooltip {...CHART_TOOLTIP} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                </PieChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title={t('analytics.incidentsByCategory')}
              subtitle={t('analytics.incidentsByCategorySubtitle')}
              empty={categoryData.length === 0}
              emptyLabel={t('analytics.noIncidentsBody')}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={categoryData}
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
                    width={130}
                    tick={CHART_AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip {...CHART_TOOLTIP} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar
                    dataKey="total"
                    name={t('analytics.total')}
                    fill={CHART_COLORS.brand}
                    radius={[0, 6, 6, 0]}
                    barSize={14}
                  />
                  <Bar
                    dataKey="open"
                    name={t('analytics.kpiOpen')}
                    fill={CHART_COLORS.caution}
                    radius={[0, 6, 6, 0]}
                    barSize={14}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title={t('analytics.incidentsByPurok')}
              subtitle={t('analytics.incidentsByPurokSubtitle')}
              empty={purokData.length === 0}
              emptyLabel={t('analytics.noDataBody')}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={purokData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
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
                    dataKey="incidents"
                    name={t('analytics.kpiIncidents')}
                    fill={CHART_COLORS.brand}
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="openIncidents"
                    name={t('analytics.kpiOpen')}
                    fill={CHART_COLORS.caution}
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard
              title={t('analytics.resolutionByCategory')}
              subtitle={t('analytics.resolutionByCategorySubtitle')}
              empty={resolutionData.length === 0}
              emptyLabel={t('analytics.noResolvedBody')}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  layout="vertical"
                  data={resolutionData}
                  margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_STROKE} horizontal={false} />
                  <XAxis
                    type="number"
                    tick={CHART_AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="label"
                    width={130}
                    tick={CHART_AXIS_TICK}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip {...CHART_TOOLTIP} />
                  <Bar
                    dataKey="hours"
                    name={t('analytics.avgHours')}
                    fill={CHART_COLORS.safe}
                    radius={[0, 6, 6, 0]}
                    barSize={16}
                  />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <Card className="p-4">
              <SectionHeader
                title={t('analytics.purokTableTitle')}
                subtitle={t('analytics.purokTableSubtitle')}
              />
              <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {data.puroks.slice(0, 6).map((row) => (
                  <div key={row.purokId} className="rounded-xl bg-canvas px-3 py-2.5">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-semibold">{row.code}</span>
                      <Badge tone={row.openIncidents > 0 ? 'caution' : 'safe'}>
                        {t('analytics.openShort', { count: row.openIncidents })}
                      </Badge>
                    </div>
                    <p className="mt-1 truncate text-[10px] text-faint">{row.name}</p>
                    <div className="mt-2 grid grid-cols-3 gap-1 text-center">
                      <div>
                        <p className="text-sm font-semibold">{row.incidents}</p>
                        <p className="text-[8px] text-faint">{t('analytics.kpiIncidents')}</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{row.ratings}</p>
                        <p className="text-[8px] text-faint">{t('analytics.kpiRatings')}</p>
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{row.illnessCases}</p>
                        <p className="text-[8px] text-faint">{t('analytics.kpiIllness')}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <section className="mt-5">
            <SectionHeader
              title={t('analytics.recentTitle')}
              subtitle={t('analytics.recentSubtitle')}
              action={
                <Link
                  to={paths.adminIncidents}
                  className="text-xs font-semibold text-brand-600 hover:underline"
                >
                  {t('common.viewAll')}
                </Link>
              }
            />
            <Card className="overflow-hidden">
              {data.recent.length === 0 ? (
                <EmptyState
                  icon={<Bug size={22} />}
                  title={t('analytics.noIncidents')}
                  body={t('analytics.noIncidentsBody')}
                />
              ) : (
                <>
                  <div className="hidden overflow-x-auto md:block">
                    <table className="wt-table">
                      <thead>
                        <tr>
                          <th>{t('analytics.csvTicket')}</th>
                          <th>{t('analytics.category')}</th>
                          <th>{t('analytics.csvPurok')}</th>
                          <th>{t('analytics.csvUrgency')}</th>
                          <th>{t('analytics.csvStatus')}</th>
                          <th>{t('analytics.csvFiled')}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.recent.map((incident) => (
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
                              <p className="truncate text-xs font-semibold">
                                {t(INCIDENT_CATEGORY_LABEL_KEY[incident.category])}
                              </p>
                              <p className="truncate text-[10px] text-muted">
                                {incident.description}
                              </p>
                            </td>
                            <td className="whitespace-nowrap text-xs text-muted">
                              {purokById.get(incident.purokId)?.code ?? '—'}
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
                            <td className="whitespace-nowrap text-[11px] text-faint">
                              {relativeTime(incident.createdAt)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div className="divide-y divide-line md:hidden">
                    {data.recent.map((incident) => (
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
                            <Badge tone={STATUS_TONE[incident.status]}>
                              {t(STATUS_LABEL_KEY[incident.status])}
                            </Badge>
                            <Badge tone={URGENCY_TONE[incident.urgency]}>
                              {t(URGENCY_LABEL_KEY[incident.urgency])}
                            </Badge>
                          </div>
                          <p className="mt-1 truncate text-sm font-semibold">
                            {t(INCIDENT_CATEGORY_LABEL_KEY[incident.category])} ·{' '}
                            {purokById.get(incident.purokId)?.code ?? '—'}
                          </p>
                          <p className="truncate text-xs text-muted">{incident.description}</p>
                        </div>
                        <ChevronRight size={15} className="mt-1 shrink-0 text-faint" />
                      </Link>
                    ))}
                  </div>
                </>
              )}
            </Card>
          </section>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-line bg-surface px-3.5 py-3 text-[11px] leading-relaxed text-muted">
            <ShieldCheck size={15} className="mt-0.5 shrink-0 text-safe" />
            <span>{t('analytics.privacy')}</span>
          </div>
        </>
      )}
    </AdminShell>
  );
}
