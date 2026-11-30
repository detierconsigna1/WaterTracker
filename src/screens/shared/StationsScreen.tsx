import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronRight,
  ClipboardCheck,
  MapPin,
  Phone,
  Plus,
  Search,
  ShieldCheck,
  Star,
  Store,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { StationFormDialog } from '@/components/StationFormDialog';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Input, Select } from '@/components/ui/Input';
import { puroksRepo } from '@/data/repositories/puroks';
import { sourcesRepo } from '@/data/repositories/sources';
import { stationsRepo } from '@/data/repositories/stations';
import type { ComplianceBadge, Purok, RefillingStation, WaterSource } from '@/data/types';
import {
  displayBadge,
  isInspectionDue,
  permitDaysLeft,
  stationScoreRank,
} from '@/domain/station';
import { purokShortName } from '@/domain/source';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { formatDate, relativeTime } from '@/lib/format';
import { COMPLIANCE_LABEL_KEY } from '@/lib/labels';
import { COMPLIANCE_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { stationDetailPath } from '@/routes/paths';

function StationCard({
  station,
  purok,
  role,
  to,
}: {
  station: RefillingStation;
  purok: Purok | undefined;
  role: 'resident' | 'bhw' | 'admin';
  to: string;
}) {
  const { t } = useI18n();
  const badge = displayBadge(station);
  const due = isInspectionDue(station);
  const days = permitDaysLeft(station);

  return (
    <Link to={to} className="wt-card block overflow-hidden transition active:scale-[0.995] hover:border-brand-200">
      <div className="p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
            <Store size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] font-semibold text-faint">{station.code}</span>
              <Badge tone={COMPLIANCE_TONE[badge]} dot>
                {t(COMPLIANCE_LABEL_KEY[badge])}
              </Badge>
              {!station.isActive && <Badge tone="nodata">{t('station.inactive')}</Badge>}
              {role !== 'resident' && due && <Badge tone="caution">{t('station.inspectionDue')}</Badge>}
            </div>
            <p className="mt-1 truncate text-sm font-semibold leading-tight">{station.name}</p>
            <p className="mt-0.5 truncate text-[11px] text-muted">
              {purok ? `${purok.code} ${purokShortName(purok.name)}` : ''}
              {station.addressLine ? ` · ${station.addressLine}` : ''}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] text-faint">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck size={12} />
                {station.checklistScore == null
                  ? t('station.noScore')
                  : t('station.scoreValue', { score: station.checklistScore })}
              </span>
              <span className="inline-flex items-center gap-1">
                <Star size={12} />
                {station.communityRating
                  ? t('station.ratingValue', {
                      rating: station.communityRating.toFixed(1),
                      count: station.ratingCount,
                    })
                  : t('station.noRating')}
              </span>
              <span>
                {station.lastInspectionAt
                  ? t('station.inspectedAgo', { time: relativeTime(station.lastInspectionAt) })
                  : t('station.neverInspected')}
              </span>
              {days != null && days <= 30 && (
                <span className={days < 0 ? 'font-semibold text-danger' : 'text-caution-ink'}>
                  {days < 0
                    ? t('station.permitExpiredDays', { days: Math.abs(days) })
                    : t('station.permitDaysLeft', { days })}
                </span>
              )}
            </div>
          </div>
          <ChevronRight size={16} className="mt-1 shrink-0 text-faint" />
        </div>
      </div>
    </Link>
  );
}

export function StationsScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const role = user?.role ?? 'resident';
  const [search, setSearch] = useState('');
  const [badge, setBadge] = useState<'all' | ComplianceBadge>('all');
  const [purokFilter, setPurokFilter] = useState('all');
  const [createOpen, setCreateOpen] = useState(false);
  const [editing, setEditing] = useState<RefillingStation | null>(null);

  const state = useAsync(async () => {
    if (!user) throw new Error('Not signed in');
    const [stations, puroks, sources] = await Promise.all([
      stationsRepo.listFor(user),
      puroksRepo.list(),
      role === 'admin' ? sourcesRepo.listFor(user) : Promise.resolve([] as WaterSource[]),
    ]);
    return { stations, puroks, sources };
  }, [user?.id, user?.role, user?.purokId]);

  const data = state.data;
  const Shell = role === 'admin' ? AdminShell : MobileShell;
  const purokById = useMemo(
    () => new Map((data?.puroks ?? []).map((purok) => [purok.id, purok])),
    [data?.puroks],
  );
  const myPurok = user?.purokId ? purokById.get(user.purokId) : undefined;

  const visible = useMemo(() => {
    let rows = data?.stations ?? [];
    if (role === 'admin' && purokFilter !== 'all') {
      rows = rows.filter((station) => station.purokId === purokFilter);
    }
    if (badge !== 'all') rows = rows.filter((station) => displayBadge(station) === badge);
    const query = search.trim().toLowerCase();
    if (query) {
      rows = rows.filter((station) => {
        const purok = purokById.get(station.purokId);
        return [
          station.name,
          station.code,
          station.ownerName ?? '',
          station.addressLine ?? '',
          purok?.name ?? '',
        ]
          .join(' ')
          .toLowerCase()
          .includes(query);
      });
    }
    return [...rows].sort(
      (a, b) =>
        stationScoreRank(displayBadge(a)) - stationScoreRank(displayBadge(b)) ||
        a.code.localeCompare(b.code),
    );
  }, [data?.stations, role, purokFilter, badge, search, purokById]);

  const dueCount = (data?.stations ?? []).filter((station) => isInspectionDue(station)).length;

  const saved = () => {
    push(editing ? t('station.updated') : t('station.created'), 'success');
    setEditing(null);
    state.reload();
  };

  return (
    <Shell>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight">
            {role === 'admin'
              ? t('station.title')
              : role === 'bhw'
                ? t('station.myStations')
                : t('station.findTitle')}
          </h1>
          <p className="mt-1 max-w-[52ch] text-sm text-muted">
            {role === 'admin'
              ? t('station.manageSubtitle')
              : role === 'bhw'
                ? t('station.bhwSubtitle', { purok: myPurok?.name ?? t('station.myPurok') })
                : t('station.subtitle')}
          </p>
          {role === 'bhw' && dueCount > 0 && (
            <Badge tone="caution" className="mt-2">
              {dueCount === 1
                ? t('station.dueCountOne')
                : t('station.dueCount', { count: dueCount })}
            </Badge>
          )}
        </div>
        {role === 'admin' && (
          <Button
            icon={<Plus size={17} />}
            onClick={() => {
              setEditing(null);
              setCreateOpen(true);
            }}
          >
            {t('station.newStation')}
          </Button>
        )}
      </header>

      {role === 'bhw' && (
        <Card className="mb-4 flex items-center gap-3 border-caution/30 bg-caution-soft/50 p-3.5 dark:bg-caution/10">
          <ClipboardCheck size={18} className="shrink-0 text-caution-ink" />
          <p className="text-xs leading-relaxed text-caution-ink dark:text-caution">
            {t('station.bhwTip')}
          </p>
        </Card>
      )}

      <Card className="mb-4 p-3.5">
        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          <Input
            className="sm:col-span-2 lg:col-span-1"
            aria-label={t('station.searchPlaceholder')}
            placeholder={t('station.searchPlaceholder')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            icon={<Search size={16} />}
          />
          <Select
            aria-label={t('station.filterBadge')}
            value={badge}
            onChange={(event) => setBadge(event.target.value as 'all' | ComplianceBadge)}
          >
            <option value="all">{t('station.allBadges')}</option>
            {(Object.keys(COMPLIANCE_LABEL_KEY) as ComplianceBadge[]).map((value) => (
              <option key={value} value={value}>
                {t(COMPLIANCE_LABEL_KEY[value])}
              </option>
            ))}
          </Select>
          {role === 'admin' && (
            <Select
              aria-label={t('station.filterPurok')}
              value={purokFilter}
              onChange={(event) => setPurokFilter(event.target.value)}
            >
              <option value="all">{t('station.allPuroks')}</option>
              {(data?.puroks ?? []).map((purok) => (
                <option key={purok.id} value={purok.id}>
                  {purok.code} · {purok.name}
                </option>
              ))}
            </Select>
          )}
        </div>
        <p className="mt-3 text-[11px] text-faint">
          {visible.length === 1
            ? t('station.resultCountOne')
            : t('station.resultCount', { count: visible.length })}
        </p>
      </Card>

      {state.loading && <LoadingBlock label={t('common.loading')} rows={3} />}
      {state.error && (
        <Card className="p-4">
          <p className="text-sm font-medium text-danger">{state.error}</p>
          <Button variant="secondary" className="mt-3" onClick={state.reload}>
            {t('common.retry')}
          </Button>
        </Card>
      )}

      {state.data &&
        (visible.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Store size={22} />}
              title={t('station.emptyTitle')}
              body={t('station.emptyBody')}
            />
          </Card>
        ) : (
          <div className="grid gap-2.5 lg:grid-cols-2">
            {visible.map((station) => (
              <StationCard
                key={station.id}
                station={station}
                purok={purokById.get(station.purokId)}
                role={role}
                to={stationDetailPath(role, station.id)}
              />
            ))}
          </div>
        ))}

      {role === 'resident' && (
        <Card className="mt-4 flex items-start gap-3 p-3.5">
          <MapPin size={17} className="mt-0.5 shrink-0 text-brand-500" />
          <p className="text-xs leading-relaxed text-muted">{t('station.residentTip')}</p>
        </Card>
      )}

      {role === 'admin' && data && user && (
        <StationFormDialog
          open={createOpen}
          onClose={() => setCreateOpen(false)}
          onSaved={saved}
          puroks={data.puroks}
          sources={data.sources}
          user={user}
        />
      )}
      {editing && data && user && (
        <StationFormDialog
          open={!!editing}
          onClose={() => setEditing(null)}
          onSaved={saved}
          station={editing}
          puroks={data.puroks}
          sources={data.sources}
          user={user}
        />
      )}
    </Shell>
  );
}
