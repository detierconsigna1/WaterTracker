import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Container,
  Droplets,
  FlaskConical,
  Mountain,
  Plus,
  QrCode,
  Search,
  Store,
  Waves,
  type LucideIcon,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { SourceFormDialog } from '@/components/SourceFormDialog';
import { SourceStatusBadge } from '@/components/SourceStatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Input, Select } from '@/components/ui/Input';
import { puroksRepo } from '@/data/repositories/puroks';
import { sourcesRepo } from '@/data/repositories/sources';
import type { Purok, SourceStatus, SourceType, UserRole, WaterSource, WaterTest } from '@/data/types';
import { isSourceTestDue, purokShortName, sourceStatusRank } from '@/domain/source';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { relativeTime } from '@/lib/format';
import { SOURCE_STATUS_LABEL_KEY, SOURCE_TYPE_LABEL_KEY } from '@/lib/labels';
import { useAuth } from '@/providers/AuthProvider';
import { paths, sourceDetailPath, sourceTestPath } from '@/routes/paths';

const SOURCE_TYPES = Object.keys(SOURCE_TYPE_LABEL_KEY) as SourceType[];
const SOURCE_STATUSES = Object.keys(SOURCE_STATUS_LABEL_KEY) as SourceStatus[];

const TYPE_ICON: Record<SourceType, LucideIcon> = {
  deep_well: Droplets,
  communal_faucet: Waves,
  spring: Mountain,
  refilling_station: Store,
  water_tank: Container,
};

function SourceCard({
  source,
  latestTest,
  purok,
  role,
}: {
  source: WaterSource;
  latestTest: WaterTest | null;
  purok: Purok | undefined;
  role: UserRole;
}) {
  const { t } = useI18n();
  const Icon = TYPE_ICON[source.type];
  const due = isSourceTestDue(source);

  return (
    <Card className="overflow-hidden">
      <Link to={sourceDetailPath(role, source.id)} className="block p-4 transition active:scale-[0.995]">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
            <Icon size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] font-semibold text-faint">{source.code}</span>
              <SourceStatusBadge status={source.status} />
              {!source.isActive && <Badge tone="nodata">{t('source.inactive')}</Badge>}
              {role === 'bhw' && due && <Badge tone="caution">{t('source.due')}</Badge>}
            </div>
            <p className="mt-1 truncate text-sm font-semibold leading-tight">{source.name}</p>
            <p className="mt-0.5 truncate text-[11px] text-muted">
              {t(SOURCE_TYPE_LABEL_KEY[source.type])}
              {purok ? ` · ${purok.code} ${purokShortName(purok.name)}` : ''}
            </p>
            <p className="mt-1 text-[10px] text-faint">
              {latestTest
                ? t('source.lastTest', { time: relativeTime(latestTest.testedAt) })
                : t('source.neverTested')}
            </p>
          </div>
          <ChevronRight size={16} className="mt-1 shrink-0 text-faint" />
        </div>
      </Link>
      {role !== 'resident' && (
        <div className="flex items-center justify-between border-t border-line px-4 py-2.5">
          <Link
            to={sourceTestPath(role, source.id)}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
          >
            <FlaskConical size={14} />
            {t('source.logTest')}
          </Link>
          {source.isPublic ? (
            <span className="text-[10px] text-faint">{t('source.public')}</span>
          ) : (
            <span className="text-[10px] font-medium text-caution-ink dark:text-caution">
              {t('source.staffOnly')}
            </span>
          )}
        </div>
      )}
    </Card>
  );
}

export function SourcesScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const role = user?.role ?? 'resident';
  const [search, setSearch] = useState('');
  const [scope, setScope] = useState<'mine' | 'all'>('mine');
  const [status, setStatus] = useState<'all' | SourceStatus>('all');
  const [type, setType] = useState<'all' | SourceType>('all');
  const [purokFilter, setPurokFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);

  const state = useAsync(async () => {
    if (!user) throw new Error('Not signed in');
    const [sources, puroks] = await Promise.all([sourcesRepo.listFor(user), puroksRepo.list()]);
    const tests = await sourcesRepo.testsForSources(sources.map((source) => source.id));
    return { sources, puroks, tests };
  }, [user?.id, user?.role, user?.purokId]);

  const data = state.data;
  const Shell = role === 'admin' ? AdminShell : MobileShell;

  const purokById = useMemo(
    () => new Map((data?.puroks ?? []).map((purok) => [purok.id, purok])),
    [data?.puroks],
  );

  const latestBySource = useMemo(() => {
    const map = new Map<string, WaterTest>();
    (data?.tests ?? []).forEach((test) => {
      if (!map.has(test.sourceId)) map.set(test.sourceId, test);
    });
    return map;
  }, [data?.tests]);

  const visible = useMemo(() => {
    let rows = data?.sources ?? [];
    if (role === 'resident' && scope === 'mine' && user?.purokId) {
      rows = rows.filter((source) => source.purokId === user.purokId);
    }
    if (role === 'admin' && purokFilter !== 'all') {
      rows = rows.filter((source) => source.purokId === purokFilter);
    }
    if (status !== 'all') rows = rows.filter((source) => source.status === status);
    if (type !== 'all') rows = rows.filter((source) => source.type === type);

    const query = search.trim().toLowerCase();
    if (query) {
      rows = rows.filter((source) => {
        const purok = purokById.get(source.purokId);
        return [source.name, source.code, source.locationDesc ?? '', purok?.name ?? '']
          .join(' ')
          .toLowerCase()
          .includes(query);
      });
    }

    return [...rows].sort(
      (a, b) =>
        sourceStatusRank(a.status, role !== 'resident') -
          sourceStatusRank(b.status, role !== 'resident') || a.code.localeCompare(b.code),
    );
  }, [data?.sources, role, scope, user?.purokId, purokFilter, status, type, search, purokById]);

  const myPurok = user?.purokId ? purokById.get(user.purokId) : undefined;
  const dueCount = (data?.sources ?? []).filter((source) => isSourceTestDue(source)).length;

  return (
    <Shell>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight">
            {role === 'resident'
              ? t('source.findTitle')
              : role === 'bhw'
                ? t('source.mySources')
                : t('source.title')}
          </h1>
          <p className="mt-1 max-w-[48ch] text-sm text-muted">
            {role === 'resident'
              ? t('source.findSubtitle')
              : role === 'bhw'
                ? t('source.bhwSubtitle', { purok: myPurok?.name ?? t('source.myPurok') })
                : t('source.manageSubtitle')}
          </p>
          {role === 'bhw' && dueCount > 0 && (
            <Badge tone="caution" className="mt-2">
              {t('source.dueCount', { count: dueCount })}
            </Badge>
          )}
        </div>
        {role === 'admin' && (
          <Button icon={<Plus size={17} />} onClick={() => setCreateOpen(true)}>
            {t('source.newSource')}
          </Button>
        )}
        {role === 'bhw' && (
          <Link to={paths.bhwScan} className="wt-btn-primary">
            <QrCode size={17} />
            {t('source.scanQr')}
          </Link>
        )}
      </header>

      <Card className="mb-4 p-3.5">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            className="sm:col-span-2"
            aria-label={t('source.searchPlaceholder')}
            placeholder={t('source.searchPlaceholder')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            icon={<Search size={16} />}
          />
          <Select
            aria-label={t('source.filterStatus')}
            value={status}
            onChange={(event) => setStatus(event.target.value as 'all' | SourceStatus)}
          >
            <option value="all">{t('source.allStatuses')}</option>
            {SOURCE_STATUSES.map((value) => (
              <option key={value} value={value}>
                {t(SOURCE_STATUS_LABEL_KEY[value])}
              </option>
            ))}
          </Select>
          <Select
            aria-label={t('source.filterType')}
            value={type}
            onChange={(event) => setType(event.target.value as 'all' | SourceType)}
          >
            <option value="all">{t('source.allTypes')}</option>
            {SOURCE_TYPES.map((value) => (
              <option key={value} value={value}>
                {t(SOURCE_TYPE_LABEL_KEY[value])}
              </option>
            ))}
          </Select>
          {role === 'admin' && (
            <Select
              className="sm:col-span-2"
              aria-label={t('source.filterPurok')}
              value={purokFilter}
              onChange={(event) => setPurokFilter(event.target.value)}
            >
              <option value="all">{t('source.allPuroks')}</option>
              {(data?.puroks ?? []).map((purok) => (
                <option key={purok.id} value={purok.id}>
                  {purok.code} · {purok.name}
                </option>
              ))}
            </Select>
          )}
        </div>

        {role === 'resident' && user?.purokId && (
          <div className="mt-3 flex gap-2">
            {(['mine', 'all'] as const).map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setScope(value)}
                className={
                  scope === value
                    ? 'rounded-full bg-brand-500 px-3 py-1.5 text-xs font-semibold text-white'
                    : 'rounded-full bg-canvas px-3 py-1.5 text-xs font-semibold text-muted ring-1 ring-line'
                }
              >
                {t(value === 'mine' ? 'source.myPurok' : 'source.allPuroks')}
              </button>
            ))}
          </div>
        )}

        <p className="mt-3 text-[11px] text-faint">
          {t('source.resultCount', { count: visible.length })}
        </p>
      </Card>

      {state.loading && <LoadingBlock label={t('common.loading')} rows={4} />}

      {state.error && (
        <Card className="p-4">
          <p className="text-sm font-medium text-danger">{state.error}</p>
          <Button variant="secondary" className="mt-3" onClick={state.reload}>
            {t('common.retry')}
          </Button>
        </Card>
      )}

      {data && visible.length === 0 && (
        <Card>
          <EmptyState
            icon={<Droplets size={22} />}
            title={t('source.emptyTitle')}
            body={t('source.emptyBody')}
          />
        </Card>
      )}

      {data && visible.length > 0 && (
        <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {visible.map((source) => (
            <SourceCard
              key={source.id}
              source={source}
              latestTest={latestBySource.get(source.id) ?? null}
              purok={purokById.get(source.purokId)}
              role={role}
            />
          ))}
        </div>
      )}

      {role === 'admin' && (
        <SourceFormDialog
          open={createOpen}
          source={null}
          puroks={data?.puroks ?? []}
          onClose={() => setCreateOpen(false)}
          onSaved={(source) => navigate(sourceDetailPath('admin', source.id))}
        />
      )}
    </Shell>
  );
}
