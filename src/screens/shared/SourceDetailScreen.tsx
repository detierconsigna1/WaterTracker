import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarClock,
  Droplets,
  ExternalLink,
  FlaskConical,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { SourceFormDialog } from '@/components/SourceFormDialog';
import { SourceQrCard } from '@/components/SourceQrCard';
import { SourceStatusBadge } from '@/components/SourceStatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { puroksRepo } from '@/data/repositories/puroks';
import { sourcesRepo } from '@/data/repositories/sources';
import { usersRepo } from '@/data/repositories/users';
import type { Purok, User, WaterSource, WaterTest } from '@/data/types';
import { isSourceTestDue, purokShortName } from '@/domain/source';
import { useAsync } from '@/hooks/useAsync';
import { useI18n, type TranslationKey } from '@/i18n';
import { formatDate, formatDateTime, relativeTime } from '@/lib/format';
import {
  BACTERIA_LABEL_KEY,
  FAILED_CRITERIA_LABEL_KEY,
  LAB_RESULT_LABEL_KEY,
  SOURCE_TYPE_LABEL_KEY,
} from '@/lib/labels';
import { useAuth } from '@/providers/AuthProvider';
import { sourceTestPath, sourcesListPath } from '@/routes/paths';

const NUMBER_PARAMS: Array<{
  key: 'ph' | 'turbidityNtu' | 'chlorineMgL' | 'temperatureC';
  label: TranslationKey;
  unit: string;
}> = [
  { key: 'ph', label: 'test.ph', unit: '' },
  { key: 'turbidityNtu', label: 'test.turbidity', unit: ' NTU' },
  { key: 'chlorineMgL', label: 'test.chlorine', unit: ' mg/L' },
  { key: 'temperatureC', label: 'test.temperature', unit: ' °C' },
];

function criteriaLabel(key: string, t: (key: TranslationKey) => string): string {
  const known = FAILED_CRITERIA_LABEL_KEY[key];
  return known ? t(known) : key.replace(/_/g, ' ');
}

function localizedSourceNote(
  source: WaterSource,
  latest: WaterTest | null,
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string,
): string {
  if (!latest) return t('source.noteNoTest');
  if (source.status === 'safe') return t('source.noteSafe');
  const criteria = (latest.failedCriteria ?? []).map((key) => criteriaLabel(key, t)).join(', ');
  if (source.status === 'caution') {
    return criteria ? t('source.noteCaution', { criteria }) : t('source.noteUnknown');
  }
  if (source.status === 'unsafe') {
    return criteria ? t('source.noteUnsafe', { criteria }) : t('source.noteUnsafe', { criteria: '—' });
  }
  return t('source.noteUnknown');
}

function TestCard({
  test,
  testedBy,
  showName,
}: {
  test: WaterTest;
  testedBy: User | undefined;
  showName: boolean;
}) {
  const { t } = useI18n();
  const failed = test.failedCriteria ?? [];

  return (
    <Card className="p-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex flex-wrap items-center gap-1.5">
            <SourceStatusBadge status={test.status} />
            {failed.length > 0 && (
              <span className="text-[10px] font-medium text-danger">
                {t('source.failed', {
                  criteria: failed.map((key) => criteriaLabel(key, t)).join(', '),
                })}
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-muted">{formatDateTime(test.testedAt)}</p>
        </div>
        <span className="text-[10px] text-faint">{relativeTime(test.testedAt)}</span>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3">
        {NUMBER_PARAMS.map((param) => {
          const value = test[param.key];
          return (
            <div key={param.key} className="rounded-lg bg-canvas px-2 py-1.5">
              <p className="text-[9px] font-medium uppercase tracking-wide text-faint">
                {t(param.label)}
              </p>
              <p className="mt-0.5 text-[11px] font-semibold">
                {value == null ? t('source.notMeasured') : `${value}${param.unit}`}
              </p>
            </div>
          );
        })}
        <div className="rounded-lg bg-canvas px-2 py-1.5">
          <p className="text-[9px] font-medium uppercase tracking-wide text-faint">{t('test.h2s')}</p>
          <p className="mt-0.5 text-[11px] font-semibold">
            {test.h2sResult ? t(LAB_RESULT_LABEL_KEY[test.h2sResult]) : t('test.notTested')}
          </p>
        </div>
        <div className="rounded-lg bg-canvas px-2 py-1.5">
          <p className="text-[9px] font-medium uppercase tracking-wide text-faint">
            {t('test.bacteria')}
          </p>
          <p className="mt-0.5 text-[11px] font-semibold">
            {test.bacteriaResult
              ? t(BACTERIA_LABEL_KEY[test.bacteriaResult])
              : t('test.notTested')}
          </p>
        </div>
      </div>

      {test.remarks && <p className="mt-2 text-[11px] leading-relaxed text-muted">{test.remarks}</p>}

      <p className="mt-2 text-[10px] text-faint">
        {showName
          ? t('source.testedBy', { name: testedBy?.fullName ?? '—' })
          : t('source.testedByStaff')}
      </p>
    </Card>
  );
}

export function SourceDetailScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { sourceId } = useParams<{ sourceId: string }>();
  const [editing, setEditing] = useState(false);

  const state = useAsync(async () => {
    if (!user || !sourceId) throw new Error('Not signed in');
    const source = await sourcesRepo.getVisible(sourceId, user);
    if (!source) return { source: null, tests: [] as WaterTest[], purok: null, puroks: [] as Purok[], staff: [] as User[] };
    const [tests, puroks, staff] = await Promise.all([
      sourcesRepo.tests(source.id),
      puroksRepo.list(),
      usersRepo.staff(),
    ]);
    return {
      source,
      tests,
      purok: puroks.find((item) => item.id === source.purokId) ?? null,
      puroks,
      staff,
    };
  }, [sourceId, user?.id, user?.role, user?.purokId]);

  const role = user?.role ?? 'resident';
  const Shell = role === 'admin' ? AdminShell : MobileShell;
  const data = state.data;
  const source = data?.source ?? null;
  const latest = data?.tests[0] ?? null;
  const latestBy = latest ? data?.staff.find((person) => person.id === latest.testedBy) : undefined;
  const backPath = sourcesListPath(role);

  if (state.loading) {
    return (
      <Shell>
        <LoadingBlock label={t('common.loading')} rows={4} />
      </Shell>
    );
  }

  if (state.error) {
    return (
      <Shell>
        <Card className="p-4">
          <p className="text-sm font-medium text-danger">{state.error}</p>
          <Button variant="secondary" className="mt-3" onClick={state.reload}>
            {t('common.retry')}
          </Button>
        </Card>
      </Shell>
    );
  }

  if (!source) {
    return (
      <Shell>
        <Card>
          <EmptyState
            icon={<Droplets size={22} />}
            title={t('source.notFound')}
            body={t('source.emptyBody')}
            action={
              <Link to={backPath} className="wt-btn-secondary">
                {t('source.backToSources')}
              </Link>
            }
          />
        </Card>
      </Shell>
    );
  }

  const mapsUrl = `https://www.openstreetmap.org/?mlat=${source.gpsLat}&mlon=${source.gpsLng}#map=18/${source.gpsLat}/${source.gpsLng}`;
  const due = isSourceTestDue(source);
  const statusNote = localizedSourceNote(source, latest, t);

  return (
    <Shell>
      <Link
        to={backPath}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
      >
        <ArrowLeft size={14} />
        {t('source.backToSources')}
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] font-semibold text-faint">{source.code}</span>
            <SourceStatusBadge status={source.status} />
            {!source.isActive && <Badge tone="nodata">{t('source.inactive')}</Badge>}
            {role !== 'resident' && due && <Badge tone="caution">{t('source.due')}</Badge>}
            {!source.isPublic && <Badge tone="nodata">{t('source.staffOnly')}</Badge>}
          </div>
          <h1 className="mt-1 text-2xl leading-tight">{source.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {t(SOURCE_TYPE_LABEL_KEY[source.type])}
            {data?.purok ? ` · ${data.purok.code} ${purokShortName(data.purok.name)}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {role !== 'resident' && (
            <Link to={sourceTestPath(role, source.id)} className="wt-btn-primary">
              <FlaskConical size={17} />
              {t('source.logTest')}
            </Link>
          )}
          {role === 'admin' && (
            <Button variant="secondary" icon={<Pencil size={16} />} onClick={() => setEditing(true)}>
              {t('source.editSource')}
            </Button>
          )}
        </div>
      </header>

      <Card className="mt-4 p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
            <ShieldCheck size={20} />
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
              {t('source.statusNote')}
            </p>
            <p className="mt-0.5 text-sm font-medium leading-snug">{statusNote}</p>
            <p className="mt-1 text-[11px] text-muted">
              {source.lastTestDate
                ? t('source.lastTest', { time: formatDate(source.lastTestDate) })
                : t('source.neverTested')}
            </p>
          </div>
        </div>
      </Card>

      <div className="mt-3 grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-3">
          <Card className="p-4">
            <SectionHeader
              title={t('source.latestTest')}
              subtitle={latest ? formatDateTime(latest.testedAt) : t('source.noTests')}
              action={
                latest ? (
                  <span className="text-[10px] text-faint">{relativeTime(latest.testedAt)}</span>
                ) : undefined
              }
            />
            {latest ? (
              <TestCard test={latest} testedBy={latestBy} showName={role !== 'resident'} />
            ) : (
              <EmptyState
                icon={<CalendarClock size={20} />}
                title={t('source.noTests')}
                body={t('source.noTestsBody')}
              />
            )}
          </Card>

          <Card className="p-4">
            <SectionHeader
              title={t('source.testHistory')}
              subtitle={t('source.testsCount', { count: data?.tests.length ?? 0 })}
            />
            {(data?.tests.length ?? 0) === 0 ? (
              <p className="py-2 text-sm text-muted">{t('source.noTests')}</p>
            ) : (
              <div className="space-y-2">
                {data?.tests.map((test) => (
                  <TestCard
                    key={test.id}
                    test={test}
                    testedBy={data?.staff.find((person) => person.id === test.testedBy)}
                    showName={role !== 'resident'}
                  />
                ))}
              </div>
            )}
          </Card>

          <Card className="p-4">
            <SectionHeader title={t('source.about')} />
            <dl className="grid gap-x-4 gap-y-2.5 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('source.code')}
                </dt>
                <dd className="mt-0.5 font-mono text-xs">{source.code}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('source.type')}
                </dt>
                <dd className="mt-0.5">{t(SOURCE_TYPE_LABEL_KEY[source.type])}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('source.purok')}
                </dt>
                <dd className="mt-0.5">
                  {data?.purok
                    ? `${data.purok.code} · ${purokShortName(data.purok.name)}`
                    : '—'}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('source.location')}
                </dt>
                <dd className="mt-0.5">{source.locationDesc ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('source.operator')}
                </dt>
                <dd className="mt-0.5">{source.operatorName ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('source.contact')}
                </dt>
                <dd className="mt-0.5">
                  {source.operatorContact ? (
                    <a
                      href={`tel:${source.operatorContact}`}
                      className="inline-flex items-center gap-1 text-brand-600 hover:underline"
                    >
                      <Phone size={12} />
                      {source.operatorContact}
                    </a>
                  ) : (
                    '—'
                  )}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('source.coordinates')}
                </dt>
                <dd className="mt-0.5 flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs">
                    {source.gpsLat.toFixed(6)}, {source.gpsLng.toFixed(6)}
                  </span>
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                  >
                    <MapPin size={13} />
                    {t('source.openMaps')}
                    <ExternalLink size={11} />
                  </a>
                </dd>
              </div>
            </dl>
          </Card>
        </div>

        <div className="space-y-3">
          <SourceQrCard source={source} />
        </div>
      </div>

      {role === 'admin' && (
        <SourceFormDialog
          open={editing}
          source={source}
          puroks={data?.puroks ?? []}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            state.reload();
          }}
        />
      )}
    </Shell>
  );
}
