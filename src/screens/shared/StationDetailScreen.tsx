import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  Pencil,
  Phone,
  ShieldCheck,
  Star,
  Store,
  XCircle,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { StationFormDialog } from '@/components/StationFormDialog';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { sourcesRepo } from '@/data/repositories/sources';
import { stationsRepo } from '@/data/repositories/stations';
import type { ChecklistItem, RefillingStation, User, WaterSource } from '@/data/types';
import {
  displayBadge,
  isInspectionDue,
  permitDaysLeft,
} from '@/domain/station';
import { purokShortName } from '@/domain/source';
import { useAsync } from '@/hooks/useAsync';
import { useI18n, type TranslationKey } from '@/i18n';
import { formatDate, formatDateTime, relativeTime } from '@/lib/format';
import {
  COMPLIANCE_LABEL_KEY,
  PERMIT_STATUS_LABEL_KEY,
  STATION_CHECKLIST_LABEL_KEY,
} from '@/lib/labels';
import { COMPLIANCE_TONE, PERMIT_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import {
  sourceDetailPath,
  stationDetailPath,
  stationInspectPath,
  stationsListPath,
} from '@/routes/paths';

function checklistLabel(key: string, t: (key: TranslationKey) => string): string {
  const known = STATION_CHECKLIST_LABEL_KEY[key];
  return known ? t(known) : key.replace(/_/g, ' ');
}

function Checklist({ items }: { items: ChecklistItem[] }) {
  const { t } = useI18n();
  return (
    <div className="space-y-1.5">
      {items.map((item) => (
        <div
          key={item.key}
          className="flex items-start gap-2 rounded-lg bg-canvas px-2.5 py-2 text-xs"
        >
          {item.passed ? (
            <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-safe" />
          ) : (
            <XCircle size={15} className="mt-0.5 shrink-0 text-danger" />
          )}
          <span className={item.passed ? 'text-ink' : 'font-medium text-danger-ink dark:text-danger'}>
            {checklistLabel(item.key, t)}
          </span>
          <span className="ml-auto shrink-0 text-[10px] text-faint">
            {t('station.weight', { weight: item.weight })}
          </span>
        </div>
      ))}
    </div>
  );
}

export function StationDetailScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const { stationId } = useParams<{ stationId: string }>();
  const [editing, setEditing] = useState(false);

  const state = useAsync(async () => {
    if (!user || !stationId) throw new Error('Not signed in');
    const detail = await stationsRepo.detail(stationId, user);
    const sources: WaterSource[] =
      user.role === 'admin' ? await sourcesRepo.listFor(user) : [];
    return { detail, sources };
  }, [stationId, user?.id, user?.role, user?.purokId]);

  const role = user?.role ?? 'resident';
  const Shell = role === 'admin' ? AdminShell : MobileShell;
  const detail = state.data?.detail ?? null;
  const station = detail?.station ?? null;
  const latest = detail?.inspections[0] ?? null;
  const inspectorById = new Map((detail?.inspectors ?? []).map((person: User) => [person.id, person]));
  const badge = station ? displayBadge(station) : 'for_improvement';
  const days = station ? permitDaysLeft(station) : null;
  const backPath = stationsListPath(role);
  const canInspect = role === 'bhw' || role === 'admin';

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

  if (!station || !detail) {
    return (
      <Shell>
        <Card>
          <EmptyState
            icon={<Store size={22} />}
            title={t('station.notFound')}
            body={t('station.notFoundBody')}
            action={
              <Link to={backPath} className="wt-btn-secondary">
                {t('station.backToStations')}
              </Link>
            }
          />
        </Card>
      </Shell>
    );
  }

  return (
    <Shell>
      <Link
        to={backPath}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
      >
        <ArrowLeft size={14} />
        {t('station.backToStations')}
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono text-[10px] font-semibold text-faint">{station.code}</span>
            <Badge tone={COMPLIANCE_TONE[badge]} dot>
              {t(COMPLIANCE_LABEL_KEY[badge])}
            </Badge>
            {!station.isActive && <Badge tone="nodata">{t('station.inactive')}</Badge>}
            {canInspect && isInspectionDue(station) && (
              <Badge tone="caution">{t('station.inspectionDue')}</Badge>
            )}
          </div>
          <h1 className="mt-1 text-2xl leading-tight">{station.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {detail.purok ? `${detail.purok.code} ${purokShortName(detail.purok.name)}` : '—'}
            {station.addressLine ? ` · ${station.addressLine}` : ''}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canInspect && (
            <Link to={stationInspectPath(role, station.id)} className="wt-btn-primary">
              <ClipboardCheck size={17} />
              {t('station.inspect')}
            </Link>
          )}
          {role === 'admin' && (
            <Button variant="secondary" icon={<Pencil size={16} />} onClick={() => setEditing(true)}>
              {t('station.editTitle')}
            </Button>
          )}
        </div>
      </header>

      <div className="mt-4 grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-3">
          <Card className="p-4">
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-xl bg-canvas px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('station.score')}
                </p>
                <p className="mt-0.5 text-xl font-bold">
                  {station.checklistScore == null ? '—' : `${station.checklistScore}%`}
                </p>
              </div>
              <div className="rounded-xl bg-canvas px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('station.lastInspection')}
                </p>
                <p className="mt-0.5 text-xs font-semibold">
                  {station.lastInspectionAt ? relativeTime(station.lastInspectionAt) : t('station.neverInspected')}
                </p>
              </div>
              <div className="rounded-xl bg-canvas px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('station.communityRating')}
                </p>
                <p className="mt-0.5 inline-flex items-center gap-1 text-sm font-semibold">
                  <Star size={13} className="text-caution" />
                  {station.communityRating
                    ? `${station.communityRating.toFixed(1)} (${station.ratingCount})`
                    : t('station.noRating')}
                </p>
              </div>
              <div className="rounded-xl bg-canvas px-3 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('station.permit')}
                </p>
                <Badge tone={PERMIT_TONE[station.permitStatus]} className="mt-0.5">
                  {t(PERMIT_STATUS_LABEL_KEY[station.permitStatus])}
                </Badge>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <SectionHeader
              title={t('station.transparency')}
              subtitle={t('station.transparencyBody')}
              action={
                latest ? (
                  <span className="text-[10px] text-faint">{formatDate(latest.inspectedAt)}</span>
                ) : undefined
              }
            />
            {latest ? (
              <>
                <div className="mb-2 flex flex-wrap items-center gap-1.5">
                  <Badge tone={COMPLIANCE_TONE[latest.badge]}>
                    {t(COMPLIANCE_LABEL_KEY[latest.badge])}
                  </Badge>
                  <span className="text-[11px] text-muted">
                    {t('station.scoreValue', { score: latest.score ?? 0 })}
                  </span>
                  <span className="text-[10px] text-faint">
                    {latest.inspectorId
                      ? t('station.inspectedBy', {
                          name: inspectorById.get(latest.inspectorId)?.fullName ?? t('station.staff'),
                        })
                      : t('station.staff')}
                  </span>
                </div>
                <Checklist items={latest.checklist} />
                {latest.remarks && (
                  <p className="mt-2 rounded-lg bg-canvas px-3 py-2 text-xs text-muted">
                    {latest.remarks}
                  </p>
                )}
              </>
            ) : (
              <EmptyState
                icon={<ClipboardCheck size={20} />}
                title={t('station.noInspections')}
                body={t('station.noInspectionsBody')}
              />
            )}
          </Card>

          <Card className="p-4">
            <SectionHeader
              title={t('station.inspectionHistory')}
              subtitle={
                detail.inspections.length === 1
                  ? t('station.inspectionCountOne')
                  : t('station.inspectionCount', { count: detail.inspections.length })
              }
            />
            {detail.inspections.length === 0 ? (
              <p className="py-2 text-sm text-muted">{t('station.noInspections')}</p>
            ) : (
              <div className="space-y-2">
                {detail.inspections.map((inspection) => (
                  <div key={inspection.id} className="rounded-xl border border-line p-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tone={COMPLIANCE_TONE[inspection.badge]}>
                        {t(COMPLIANCE_LABEL_KEY[inspection.badge])}
                      </Badge>
                      <span className="text-xs font-semibold">
                        {t('station.scoreValue', { score: inspection.score ?? 0 })}
                      </span>
                      <span className="ml-auto text-[10px] text-faint">
                        {formatDateTime(inspection.inspectedAt)}
                      </span>
                    </div>
                    <p className="mt-1 text-[10px] text-faint">
                      {inspection.inspectorId
                        ? t('station.inspectedBy', {
                            name: inspectorById.get(inspection.inspectorId)?.fullName ?? t('station.staff'),
                          })
                        : t('station.staff')}
                    </p>
                    {inspection.remarks && (
                      <p className="mt-1 text-[11px] leading-relaxed text-muted">{inspection.remarks}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-3">
          <Card className="p-4">
            <SectionHeader title={t('station.details')} />
            <div className="space-y-2.5 text-xs">
              <div className="flex items-start gap-2">
                <Store size={14} className="mt-0.5 shrink-0 text-brand-500" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    {t('station.owner')}
                  </p>
                  <p>{station.ownerName ?? '—'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Phone size={14} className="mt-0.5 shrink-0 text-brand-500" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    {t('station.contact')}
                  </p>
                  <p>{station.contactNumber ?? '—'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <MapPin size={14} className="mt-0.5 shrink-0 text-brand-500" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    {t('station.address')}
                  </p>
                  <p>{station.addressLine ?? '—'}</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <CalendarClock size={14} className="mt-0.5 shrink-0 text-brand-500" />
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                    {t('station.permitExpires')}
                  </p>
                  <p>{station.permitExpiresOn ? formatDate(station.permitExpiresOn) : '—'}</p>
                  {days != null && days <= 30 && (
                    <p className={days < 0 ? 'mt-0.5 font-semibold text-danger' : 'mt-0.5 text-caution-ink'}>
                      {days < 0
                        ? t('station.permitExpiredDays', { days: Math.abs(days) })
                        : t('station.permitDaysLeft', { days })}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <SectionHeader title={t('station.linkedSource')} />
            {detail.source ? (
              <Link
                to={sourceDetailPath(role, detail.source.id)}
                className="flex items-center gap-2.5 rounded-xl bg-canvas p-2.5 transition hover:bg-brand-50/50"
              >
                <ShieldCheck size={17} className="text-brand-500" />
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold">{detail.source.name}</p>
                  <p className="text-[10px] text-faint">{detail.source.code}</p>
                </div>
              </Link>
            ) : (
              <p className="text-xs text-muted">{t('station.noLinkedSource')}</p>
            )}
          </Card>

          {role !== 'resident' && (
            <Card className="border-brand-200 bg-brand-50/50 p-3.5 dark:border-brand-800 dark:bg-brand-900/20">
              <p className="text-xs leading-relaxed text-brand-800 dark:text-brand-100">
                {t('station.verificationNote')}
              </p>
            </Card>
          )}
        </div>
      </div>

      {editing && user && state.data && (
        <StationFormDialog
          open={editing}
          onClose={() => setEditing(false)}
          onSaved={() => {
            push(t('station.updated'), 'success');
            state.reload();
          }}
          station={station}
          puroks={detail.puroks}
          sources={state.data.sources}
          user={user}
        />
      )}
    </Shell>
  );
}
