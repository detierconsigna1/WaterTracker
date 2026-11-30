import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarClock,
  ChevronRight,
  ClipboardCheck,
  Droplets,
  Home,
  Search,
  ShieldCheck,
  Toilet,
  Users,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Input, Select } from '@/components/ui/Input';
import { StatTile } from '@/components/ui/StatTile';
import { puroksRepo } from '@/data/repositories/puroks';
import { sanitationRepo, type SanitationHouseholdRow } from '@/data/repositories/sanitation';
import type { Purok, SanitationRecord, SanitationScorecard, SepticStatus } from '@/data/types';
import { desludgeDaysLeft, isDesludgeDue } from '@/domain/sanitation';
import { purokShortName } from '@/domain/source';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { formatDate, relativeTime } from '@/lib/format';
import { SEPTIC_LABEL_KEY, TOILET_LABEL_KEY } from '@/lib/labels';
import { SEPTIC_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { sanitationPathFor, sanitationSurveyPath } from '@/routes/paths';

const STATUSES: SepticStatus[] = ['ok', 'due_soon', 'overdue', 'unknown', 'none'];

function ScorecardCard({
  scorecard,
  highlight,
}: {
  scorecard: SanitationScorecard;
  highlight: boolean;
}) {
  const { t } = useI18n();
  const coverage = scorecard.toiletCoveragePct ?? 0;
  const tone = coverage >= 90 ? 'safe' : coverage >= 70 ? 'caution' : 'danger';
  return (
    <Card className={highlight ? 'border-brand-300 p-4 ring-1 ring-brand-200 dark:border-brand-700' : 'p-4'}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">{scorecard.code}</p>
          <p className="truncate text-sm font-semibold">{purokShortName(scorecard.purokName)}</p>
        </div>
        {highlight && <Badge tone="brand">{t('sanitation.myPurok')}</Badge>}
      </div>
      <div className="mt-3 flex items-end justify-between gap-2">
        <div>
          <p className="text-[10px] text-faint">{t('sanitation.toiletCoverage')}</p>
          <p className="text-2xl font-bold leading-none">
            {scorecard.toiletCoveragePct == null ? '—' : `${coverage}%`}
          </p>
        </div>
        <Badge tone={tone}>
          {scorecard.householdsWithToilet}/{scorecard.households} {t('sanitation.households')}
        </Badge>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
        <div
          className={`h-full rounded-full ${coverage >= 90 ? 'bg-safe' : coverage >= 70 ? 'bg-caution' : 'bg-danger'}`}
          style={{ width: `${Math.min(100, coverage)}%` }}
        />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1.5 text-center">
        <div className="rounded-lg bg-canvas px-1 py-1.5">
          <p className="text-sm font-semibold">{scorecard.desludgingOverdue}</p>
          <p className="text-[9px] text-faint">{t('sanitation.overdue')}</p>
        </div>
        <div className="rounded-lg bg-canvas px-1 py-1.5">
          <p className="text-sm font-semibold">{scorecard.openDefecationSites}</p>
          <p className="text-[9px] text-faint">{t('sanitation.openDefecationShort')}</p>
        </div>
        <div className="rounded-lg bg-canvas px-1 py-1.5">
          <p className="text-sm font-semibold">{scorecard.pendingSanitationReports}</p>
          <p className="text-[9px] text-faint">{t('sanitation.reports')}</p>
        </div>
      </div>
      <p className="mt-2 text-[10px] text-faint">
        {scorecard.lastSurveyDate
          ? t('sanitation.lastSurvey', { date: formatDate(scorecard.lastSurveyDate) })
          : t('sanitation.noSurvey')}
      </p>
    </Card>
  );
}

function HouseholdRow({
  row,
  role,
  to,
}: {
  row: SanitationHouseholdRow;
  role: 'resident' | 'bhw' | 'admin';
  to: string | null;
}) {
  const { t } = useI18n();
  const record = row.latest;
  const days = record ? desludgeDaysLeft(record) : null;
  const body = (
    <div className="flex items-start gap-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
        <Home size={18} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] font-semibold text-faint">{row.household.code}</span>
          <Badge tone={SEPTIC_TONE[row.status]} dot>
            {t(SEPTIC_LABEL_KEY[row.status])}
          </Badge>
          {record && isDesludgeDue(record) && <Badge tone="caution">{t('sanitation.due')}</Badge>}
        </div>
        <p className="mt-1 truncate text-sm font-semibold">
          {row.household.headName ?? row.household.code}
        </p>
        <p className="mt-0.5 truncate text-[11px] text-muted">
          {t(TOILET_LABEL_KEY[row.household.toiletType])}
          {record?.nextDesludgeDue
            ? ` · ${t('sanitation.nextDue', { date: formatDate(record.nextDesludgeDue) })}`
            : ` · ${t('sanitation.noSurvey')}`}
        </p>
        {days != null && (
          <p className={days < 0 ? 'mt-0.5 text-[10px] font-medium text-danger' : 'mt-0.5 text-[10px] text-caution-ink'}>
            {days < 0
              ? t('sanitation.overdueByDays', { days: Math.abs(days) })
              : t('sanitation.dueInDays', { days })}
          </p>
        )}
      </div>
      {to && <ChevronRight size={16} className="mt-1 shrink-0 text-faint" />}
    </div>
  );

  if (!to) return <div className="px-1 py-3">{body}</div>;
  return (
    <Link to={to} className="wt-card block p-3.5 transition active:scale-[0.99] hover:border-brand-200">
      {body}
    </Link>
  );
}

export function SanitationScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const role = user?.role ?? 'resident';
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'all' | SepticStatus>('all');
  const [purokFilter, setPurokFilter] = useState('all');

  const state = useAsync(async () => {
    if (!user) throw new Error('Not signed in');
    const [puroks, rows, scorecards, records] = await Promise.all([
      puroksRepo.list(),
      sanitationRepo.householdsFor(user),
      sanitationRepo.scorecards(),
      sanitationRepo.listFor(user),
    ]);
    return { puroks, rows, scorecards, records };
  }, [user?.id, user?.role, user?.purokId, user?.householdId]);

  const data = state.data;
  const Shell = role === 'admin' ? AdminShell : MobileShell;
  const purokById = useMemo(
    () => new Map((data?.puroks ?? []).map((purok) => [purok.id, purok])),
    [data?.puroks],
  );
  const myPurok = user?.purokId ? purokById.get(user.purokId) : undefined;

  const visibleRows = useMemo(() => {
    let rows = data?.rows ?? [];
    if (role === 'admin' && purokFilter !== 'all') {
      rows = rows.filter((row) => row.household.purokId === purokFilter);
    }
    if (status !== 'all') rows = rows.filter((row) => row.status === status);
    const query = search.trim().toLowerCase();
    if (query) {
      rows = rows.filter((row) => {
        const purok = purokById.get(row.household.purokId);
        return [
          row.household.code,
          row.household.headName ?? '',
          row.household.addressLine ?? '',
          purok?.name ?? '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(query);
      });
    }
    return rows;
  }, [data?.rows, role, purokFilter, status, search, purokById]);

  const myRow = data?.rows.find((row) => row.household.id === user?.householdId) ?? null;
  const myRecord: SanitationRecord | null = myRow?.latest ?? null;
  const dueRows = (data?.rows ?? []).filter(
    (row) => row.latest && isDesludgeDue(row.latest),
  );
  const myScorecard = myPurok
    ? data?.scorecards.find((scorecard) => scorecard.purokId === myPurok.id) ?? null
    : null;
  const totals = (data?.scorecards ?? []).reduce(
    (acc, scorecard) => ({
      households: acc.households + scorecard.households,
      withToilet: acc.withToilet + scorecard.householdsWithToilet,
      overdue: acc.overdue + scorecard.desludgingOverdue,
      openDefecation: acc.openDefecation + scorecard.openDefecationSites,
      pending: acc.pending + scorecard.pendingSanitationReports,
    }),
    { households: 0, withToilet: 0, overdue: 0, openDefecation: 0, pending: 0 },
  );
  const coverage = totals.households
    ? Math.round((1000 * totals.withToilet) / totals.households) / 10
    : null;

  return (
    <Shell>
      <header className="mb-4">
        <h1 className="text-2xl leading-tight">
          {role === 'admin'
            ? t('sanitation.adminTitle')
            : role === 'bhw'
              ? t('sanitation.bhwTitle')
              : t('sanitation.residentTitle')}
        </h1>
        <p className="mt-1 max-w-[54ch] text-sm text-muted">
          {role === 'admin'
            ? t('sanitation.adminSubtitle')
            : role === 'bhw'
              ? t('sanitation.bhwSubtitle', { purok: myPurok?.name ?? '' })
              : t('sanitation.residentSubtitle')}
        </p>
      </header>

      {state.loading && <LoadingBlock label={t('common.loading')} rows={4} />}
      {state.error && (
        <Card className="p-4">
          <p className="text-sm font-medium text-danger">{state.error}</p>
          <Button variant="secondary" className="mt-3" onClick={state.reload}>
            {t('common.retry')}
          </Button>
        </Card>
      )}

      {data && role === 'resident' && (
        <>
          {myRecord ? (
            <Card className={`overflow-hidden ${isDesludgeDue(myRecord) ? 'border-caution/50' : ''}`}>
              <div className="border-b border-line px-4 py-3">
                <SectionHeader
                  title={t('sanitation.myHousehold')}
                  subtitle={myRow?.household.code}
                />
              </div>
              <div className="grid gap-3 p-4 sm:grid-cols-2">
                <div className="rounded-xl bg-canvas p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    {t('sanitation.toiletType')}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold">{t(TOILET_LABEL_KEY[myRecord.toiletType])}</p>
                </div>
                <div className="rounded-xl bg-canvas p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    {t('sanitation.septicStatus')}
                  </p>
                  <Badge tone={SEPTIC_TONE[myRecord.septicStatus]} className="mt-0.5">
                    {t(SEPTIC_LABEL_KEY[myRecord.septicStatus])}
                  </Badge>
                </div>
                <div className="rounded-xl bg-canvas p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    {t('sanitation.lastDesludge')}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold">
                    {myRecord.lastDesludgeOn ? formatDate(myRecord.lastDesludgeOn) : '—'}
                  </p>
                </div>
                <div className="rounded-xl bg-canvas p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    {t('sanitation.nextDesludge')}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold">
                    {myRecord.nextDesludgeDue ? formatDate(myRecord.nextDesludgeDue) : '—'}
                  </p>
                </div>
              </div>
              {isDesludgeDue(myRecord) && (
                <div className="mx-4 mb-4 flex items-start gap-2.5 rounded-xl bg-caution-soft px-3 py-2.5 text-xs leading-relaxed text-caution-ink dark:bg-caution/10 dark:text-caution">
                  <AlertTriangle size={16} className="mt-0.5 shrink-0" />
                  <span>{t('sanitation.reminderBody')}</span>
                </div>
              )}
            </Card>
          ) : (
            <Card className="mb-4">
              <EmptyState
                icon={<Home size={22} />}
                title={t('sanitation.noRecordTitle')}
                body={t('sanitation.noRecordBody')}
              />
            </Card>
          )}

          <section className="mt-4">
            <SectionHeader
              title={t('sanitation.scorecard')}
              subtitle={t('sanitation.scorecardBody')}
            />
            {myScorecard && <ScorecardCard scorecard={myScorecard} highlight />}
          </section>

          <Card className="mt-4 p-4">
            <SectionHeader title={t('sanitation.tipsTitle')} />
            <ul className="space-y-2 text-xs leading-relaxed text-muted">
              <li className="flex gap-2">
                <ShieldCheck size={15} className="mt-0.5 shrink-0 text-safe" />
                {t('sanitation.tip1')}
              </li>
              <li className="flex gap-2">
                <CalendarClock size={15} className="mt-0.5 shrink-0 text-brand-500" />
                {t('sanitation.tip2')}
              </li>
              <li className="flex gap-2">
                <Droplets size={15} className="mt-0.5 shrink-0 text-brand-500" />
                {t('sanitation.tip3')}
              </li>
            </ul>
          </Card>
        </>
      )}

      {data && role !== 'resident' && (
        <>
          <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
            <StatTile
              icon={<Toilet size={16} />}
              label={t('sanitation.toiletCoverage')}
              value={coverage == null ? '—' : `${coverage}%`}
              tone={coverage != null && coverage >= 90 ? 'safe' : 'caution'}
            />
            <StatTile
              icon={<AlertTriangle size={16} />}
              label={t('sanitation.desludgingOverdue')}
              value={totals.overdue}
              tone={totals.overdue ? 'danger' : 'safe'}
            />
            <StatTile
              icon={<Users size={16} />}
              label={t('sanitation.openDefecation')}
              value={totals.openDefecation}
              tone={totals.openDefecation ? 'danger' : 'safe'}
            />
            <StatTile
              icon={<ClipboardCheck size={16} />}
              label={t('sanitation.pendingSanitationReports')}
              value={totals.pending}
              tone={totals.pending ? 'caution' : 'safe'}
            />
          </div>

          <section className="mt-4">
            <SectionHeader title={t('sanitation.scorecard')} subtitle={t('sanitation.scorecardBody')} />
            <div className="grid gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
              {(data.scorecards ?? [])
                .filter((scorecard) => role === 'admin' || scorecard.purokId === user?.purokId)
                .map((scorecard) => (
                  <ScorecardCard
                    key={scorecard.purokId}
                    scorecard={scorecard}
                    highlight={role !== 'admin' && scorecard.purokId === user?.purokId}
                  />
                ))}
            </div>
          </section>

          <section className="mt-4">
            <SectionHeader
              title={t('sanitation.desludgeReminders')}
              subtitle={t('sanitation.desludgeRemindersBody')}
              action={<Badge tone={dueRows.length ? 'caution' : 'safe'}>{dueRows.length}</Badge>}
            />
            {dueRows.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<CheckCircleIcon />}
                  title={t('sanitation.noDue')}
                  body={t('sanitation.noDueBody')}
                />
              </Card>
            ) : (
              <div className="space-y-2">
                {dueRows.slice(0, 5).map((row) => (
                  <HouseholdRow
                    key={row.household.id}
                    row={row}
                    role={role}
                    to={sanitationSurveyPath(role, row.household.id)}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="mt-4">
            <SectionHeader
              title={t('sanitation.householdsTitle')}
              subtitle={t('sanitation.householdsSubtitle')}
              action={
                <Link
                  to={sanitationPathFor(role)}
                  className="text-xs font-semibold text-brand-600 hover:underline"
                >
                  {t('sanitation.viewHouseholds')}
                </Link>
              }
            />
            <Card className="mb-3 p-3.5">
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                <Input
                  className="sm:col-span-2 lg:col-span-1"
                  aria-label={t('sanitation.searchHouseholds')}
                  placeholder={t('sanitation.searchHouseholds')}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  icon={<Search size={16} />}
                />
                <Select
                  aria-label={t('sanitation.filterStatus')}
                  value={status}
                  onChange={(event) => setStatus(event.target.value as 'all' | SepticStatus)}
                >
                  <option value="all">{t('sanitation.allStatuses')}</option>
                  {STATUSES.map((value) => (
                    <option key={value} value={value}>
                      {t(SEPTIC_LABEL_KEY[value])}
                    </option>
                  ))}
                </Select>
                {role === 'admin' && (
                  <Select
                    aria-label={t('sanitation.filterPurok')}
                    value={purokFilter}
                    onChange={(event) => setPurokFilter(event.target.value)}
                  >
                    <option value="all">{t('sanitation.allPuroks')}</option>
                    {(data.puroks ?? []).map((purok: Purok) => (
                      <option key={purok.id} value={purok.id}>
                        {purok.code} · {purok.name}
                      </option>
                    ))}
                  </Select>
                )}
              </div>
              <p className="mt-3 text-[11px] text-faint">
                {visibleRows.length === 1
                  ? t('sanitation.resultCountOne')
                  : t('sanitation.resultCount', { count: visibleRows.length })}
              </p>
            </Card>

            {visibleRows.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<Home size={22} />}
                  title={t('sanitation.noHouseholds')}
                  body={t('sanitation.noHouseholdsBody')}
                />
              </Card>
            ) : (
              <div className="space-y-2">
                {visibleRows.map((row) => (
                  <HouseholdRow
                    key={row.household.id}
                    row={row}
                    role={role}
                    to={sanitationSurveyPath(role, row.household.id)}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {role === 'admin' && (
        <p className="mt-4 text-center text-[10px] text-faint">
          {t('sanitation.dataNote')}
        </p>
      )}
    </Shell>
  );
}

function CheckCircleIcon() {
  return <ShieldCheck size={22} />;
}
