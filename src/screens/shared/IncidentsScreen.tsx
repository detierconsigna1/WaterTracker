import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bug,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Plus,
  Search,
  UserRound,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Input, Select } from '@/components/ui/Input';
import { StatTile } from '@/components/ui/StatTile';
import { incidentsRepo } from '@/data/repositories/incidents';
import { puroksRepo } from '@/data/repositories/puroks';
import { usersRepo } from '@/data/repositories/users';
import type {
  Incident,
  IncidentCategory,
  IncidentStatus,
  Purok,
  SessionUser,
  UrgencyLevel,
  User,
} from '@/data/types';
import { isOpenIncident, isSlaOverdue } from '@/domain/incident';
import { purokShortName } from '@/domain/source';
import { useAsync } from '@/hooks/useAsync';
import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/cn';
import { relativeTime } from '@/lib/format';
import {
  INCIDENT_CATEGORY_LABEL_KEY,
  STATUS_LABEL_KEY,
  URGENCY_LABEL_KEY,
} from '@/lib/labels';
import { STATUS_TONE, URGENCY_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { incidentDetailPath, paths } from '@/routes/paths';

type StatusFilter = 'all' | 'open' | IncidentStatus;
type Scope = 'mine' | 'open' | 'all';

const URGENCY_RANK: Record<UrgencyLevel, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const STATUS_FILTERS: Array<{ value: StatusFilter; labelKey: TranslationKey }> = [
  { value: 'all', labelKey: 'report.filterAll' },
  { value: 'open', labelKey: 'report.filterOpen' },
  { value: 'resolved', labelKey: 'report.filterResolved' },
  { value: 'closed', labelKey: 'report.filterClosed' },
];

const SCOPES: Array<{ value: Scope; labelKey: TranslationKey }> = [
  { value: 'mine', labelKey: 'report.scopeMine' },
  { value: 'open', labelKey: 'report.scopeOpen' },
  { value: 'all', labelKey: 'report.scopeAll' },
];

function IncidentRow({
  incident,
  purok,
  assignee,
  role,
  to,
}: {
  incident: Incident;
  purok: Purok | undefined;
  assignee: User | undefined;
  role: SessionUser['role'];
  to: string;
}) {
  const { t } = useI18n();
  const overdue = isSlaOverdue(incident);

  return (
    <Link
      to={to}
      className="wt-card block p-3.5 transition active:scale-[0.99] hover:border-brand-200"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <span className="font-mono text-[10px] font-semibold text-faint">
            {incident.ticketNo}
          </span>
          <Badge tone={STATUS_TONE[incident.status]}>
            {t(STATUS_LABEL_KEY[incident.status])}
          </Badge>
          <Badge tone={URGENCY_TONE[incident.urgency]}>
            {t(URGENCY_LABEL_KEY[incident.urgency])}
          </Badge>
          {overdue && <Badge tone="danger">{t('report.overdue')}</Badge>}
        </div>
        <ChevronRight size={16} className="mt-0.5 shrink-0 text-faint" />
      </div>

      <p className="mt-1.5 text-sm font-semibold leading-snug">
        {t(INCIDENT_CATEGORY_LABEL_KEY[incident.category])}
      </p>
      <p className="mt-0.5 text-xs leading-relaxed text-muted wt-line-clamp-2">
        {incident.description}
      </p>

      <div className="mt-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px] text-faint">
        {purok && (
          <span>
            {purok.code} · {purokShortName(purok.name)}
          </span>
        )}
        <span aria-hidden="true">·</span>
        <span>{relativeTime(incident.createdAt)}</span>
        {role !== 'resident' && (
          <>
            <span aria-hidden="true">·</span>
            <span>
              {assignee
                ? t('report.assignedTo', { name: assignee.fullName })
                : t('report.unassigned')}
            </span>
          </>
        )}
        {incident.isProbable && (
          <Badge tone="caution" className="ml-auto">
            {t('incidentOrigin.auto_pulse')}
          </Badge>
        )}
      </div>
    </Link>
  );
}

export function IncidentsScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const role = user?.role ?? 'resident';

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');
  const [category, setCategory] = useState<'all' | IncidentCategory>('all');
  const [urgency, setUrgency] = useState<'all' | UrgencyLevel>('all');
  const [purokFilter, setPurokFilter] = useState('all');
  const [scope, setScope] = useState<Scope>('mine');

  const state = useAsync(async () => {
    if (!user) throw new Error('Not signed in');
    const [incidents, puroks, users] = await Promise.all([
      incidentsRepo.listFor(user),
      puroksRepo.list(),
      role === 'resident' ? Promise.resolve([]) : usersRepo.list(),
    ]);
    return { incidents, puroks, users };
  }, [user?.id, user?.role, user?.purokId]);

  const data = state.data;
  const all = data?.incidents ?? [];
  const puroks = data?.puroks ?? [];
  const users = data?.users ?? [];

  const purokById = useMemo(
    () => new Map(puroks.map((purok) => [purok.id, purok])),
    [puroks],
  );
  const userById = useMemo(
    () => new Map(users.map((row) => [row.id, row])),
    [users],
  );
  const myPurok = user?.purokId ? purokById.get(user.purokId) : undefined;

  const visible = useMemo(() => {
    let rows = all;

    if (role === 'bhw') {
      if (scope === 'mine') {
        rows = rows.filter(
          (incident) => incident.assignedTo === user?.id && isOpenIncident(incident),
        );
      } else if (scope === 'open') {
        rows = rows.filter(isOpenIncident);
      }
    } else if (status === 'open') {
      rows = rows.filter(isOpenIncident);
    } else if (status !== 'all') {
      rows = rows.filter((incident) => incident.status === status);
    }

    if (role === 'admin') {
      if (category !== 'all') rows = rows.filter((incident) => incident.category === category);
      if (urgency !== 'all') rows = rows.filter((incident) => incident.urgency === urgency);
      if (purokFilter !== 'all') rows = rows.filter((incident) => incident.purokId === purokFilter);
    }

    const query = search.trim().toLowerCase();
    if (query) {
      rows = rows.filter((incident) => {
        const purok = purokById.get(incident.purokId);
        const assignee = incident.assignedTo ? userById.get(incident.assignedTo) : undefined;
        return [
          incident.ticketNo,
          incident.category,
          incident.description,
          purok?.name ?? '',
          purok?.code ?? '',
          assignee?.fullName ?? '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(query);
      });
    }

    return [...rows].sort(
      (a, b) =>
        Number(isOpenIncident(b)) - Number(isOpenIncident(a)) ||
        URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] ||
        b.createdAt.localeCompare(a.createdAt),
    );
  }, [
    all,
    role,
    scope,
    user?.id,
    status,
    category,
    urgency,
    purokFilter,
    search,
    purokById,
    userById,
  ]);

  const openCount = all.filter(isOpenIncident).length;
  const unassignedCount = all.filter(
    (incident) => isOpenIncident(incident) && !incident.assignedTo,
  ).length;
  const resolvedWeek = all.filter(
    (incident) =>
      incident.resolvedAt != null &&
      Date.now() - new Date(incident.resolvedAt).getTime() < 7 * 86_400_000,
  ).length;

  const Shell = role === 'admin' ? AdminShell : MobileShell;

  if (!user) return null;

  return (
    <Shell>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight">
            {role === 'resident'
              ? t('report.myReports')
              : role === 'bhw'
                ? t('report.tasksTitle')
                : t('report.adminTitle')}
          </h1>
          <p className="mt-1 max-w-[52ch] text-sm text-muted">
            {role === 'resident'
              ? t('report.myReportsSubtitle')
              : role === 'bhw'
                ? t('report.tasksSubtitle', {
                    purok: myPurok?.name ?? t('source.myPurok'),
                  })
                : t('report.adminSubtitle')}
          </p>
        </div>
        {role === 'resident' && (
          <Link to={paths.residentReport} className="wt-btn-primary">
            <Plus size={17} />
            {t('report.newReport')}
          </Link>
        )}
      </header>

      {role === 'admin' && (
        <div className="mb-4 grid grid-cols-3 gap-2.5">
          <StatTile
            icon={<Bug size={16} />}
            label={t('report.openTickets')}
            value={openCount}
            tone={openCount ? 'caution' : 'safe'}
          />
          <StatTile
            icon={<UserRound size={16} />}
            label={t('report.unassignedTickets')}
            value={unassignedCount}
            tone={unassignedCount ? 'danger' : 'safe'}
          />
          <StatTile
            icon={<CheckCircle2 size={16} />}
            label={t('report.resolvedWeek')}
            value={resolvedWeek}
            tone="brand"
          />
        </div>
      )}

      <Card className="mb-4 p-3.5">
        <div
          className={cn(
            'grid gap-2.5',
            role === 'admin' ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-2',
          )}
        >
          <Input
            aria-label={t('report.searchPlaceholder')}
            placeholder={t('report.searchPlaceholder')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className={role === 'admin' ? 'lg:col-span-1' : ''}
          />
          {role === 'admin' && (
            <>
              <Select
                aria-label={t('report.filterCategory')}
                value={category}
                onChange={(event) => setCategory(event.target.value as 'all' | IncidentCategory)}
              >
                <option value="all">{t('report.allCategories')}</option>
                {Object.entries(INCIDENT_CATEGORY_LABEL_KEY).map(([value, key]) => (
                  <option key={value} value={value}>
                    {t(key)}
                  </option>
                ))}
              </Select>
              <Select
                aria-label={t('report.filterPurok')}
                value={purokFilter}
                onChange={(event) => setPurokFilter(event.target.value)}
              >
                <option value="all">{t('report.allPuroks')}</option>
                {puroks.map((purok) => (
                  <option key={purok.id} value={purok.id}>
                    {purok.code} · {purokShortName(purok.name)}
                  </option>
                ))}
              </Select>
              <Select
                aria-label={t('report.filterUrgency')}
                value={urgency}
                onChange={(event) => setUrgency(event.target.value as 'all' | UrgencyLevel)}
              >
                <option value="all">{t('report.allUrgencies')}</option>
                {(['critical', 'high', 'medium', 'low'] as UrgencyLevel[]).map((level) => (
                  <option key={level} value={level}>
                    {t(URGENCY_LABEL_KEY[level])}
                  </option>
                ))}
              </Select>
            </>
          )}
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {role === 'bhw'
            ? SCOPES.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={scope === item.value}
                  onClick={() => setScope(item.value)}
                  className={cn(
                    'min-h-8 rounded-full border px-3 text-[11px] font-semibold transition',
                    scope === item.value
                      ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200'
                      : 'border-line bg-surface text-muted hover:text-ink',
                  )}
                >
                  {t(item.labelKey)}
                </button>
              ))
            : STATUS_FILTERS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  aria-pressed={status === item.value}
                  onClick={() => setStatus(item.value)}
                  className={cn(
                    'min-h-8 rounded-full border px-3 text-[11px] font-semibold transition',
                    status === item.value
                      ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200'
                      : 'border-line bg-surface text-muted hover:text-ink',
                  )}
                >
                  {t(item.labelKey)}
                </button>
              ))}
        </div>
      </Card>

      <p className="mb-2 text-xs font-medium text-muted">
        {t('report.resultCount', { count: visible.length })}
      </p>

      {state.loading ? (
        <LoadingBlock label={t('common.loading')} />
      ) : state.error ? (
        <Card>
          <EmptyState
            icon={<ClipboardList size={22} />}
            title={t('error.generic')}
            body={state.error}
            action={
              <button type="button" className="wt-btn-secondary" onClick={state.reload}>
                {t('common.retry')}
              </button>
            }
          />
        </Card>
      ) : visible.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Search size={22} />}
            title={all.length === 0 ? t('report.noReports') : t('report.noMatch')}
            body={all.length === 0 ? t('report.noReportsBody') : undefined}
            action={
              role === 'resident' ? (
                <Link to={paths.residentReport} className="wt-btn-primary">
                  {t('report.newReport')}
                </Link>
              ) : undefined
            }
          />
        </Card>
      ) : (
        <div className="space-y-2">
          {visible.map((incident) => (
            <IncidentRow
              key={incident.id}
              incident={incident}
              purok={purokById.get(incident.purokId)}
              assignee={
                incident.assignedTo ? userById.get(incident.assignedTo) : undefined
              }
              role={role}
              to={incidentDetailPath(role, incident.id)}
            />
          ))}
        </div>
      )}
    </Shell>
  );
}
