import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Droplets,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  ShieldAlert,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { OutageFormDialog } from '@/components/OutageFormDialog';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Textarea } from '@/components/ui/Input';
import { outagesRepo, type OutageDetail, type OutageInput } from '@/data/repositories/outages';
import { puroksRepo } from '@/data/repositories/puroks';
import type { Outage, OutageChoice, OutageStatus, Purok, SessionUser } from '@/data/types';
import { isActiveOutage, outageAffectsPurok } from '@/domain/outage';
import { purokShortName } from '@/domain/source';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { messageForError } from '@/lib/errors';
import { countdown, formatDateTime, relativeTime } from '@/lib/format';
import {
  OUTAGE_CHOICE_LABEL_KEY,
  OUTAGE_LABEL_KEY,
  OUTAGE_TYPE_LABEL_KEY,
} from '@/lib/labels';
import { OUTAGE_STATUS_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { outagesPathFor } from '@/routes/paths';

function OutageCard({
  detail,
  user,
  puroks,
  onChanged,
  onEdit,
}: {
  detail: OutageDetail;
  user: SessionUser;
  puroks: Purok[];
  onChanged: () => void;
  onEdit: (outage: Outage) => void;
}) {
  const { t } = useI18n();
  const { push } = useToast();
  const { outage, myConfirmation, counts } = detail;
  const [note, setNote] = useState(myConfirmation?.note ?? '');
  const [saving, setSaving] = useState<OutageChoice | OutageStatus | null>(null);
  const [error, setError] = useState<string | null>(null);

  const affected = puroks.filter((purok) => outage.affectedPurokIds.includes(purok.id));
  const affectsMe = outageAffectsPurok(outage, user.purokId);
  const canConfirm = user.role === 'resident' && affectsMe && isActiveOutage(outage);

  const confirm = async (choice: OutageChoice) => {
    setSaving(choice);
    setError(null);
    try {
      await outagesRepo.confirm(user, outage.id, choice, note);
      push(t('outage.confirmSaved'), 'success');
      onChanged();
    } catch (cause) {
      setError(messageForError(cause, t));
    } finally {
      setSaving(null);
    }
  };

  const setStatus = async (status: OutageStatus) => {
    setSaving(status);
    setError(null);
    try {
      const input: OutageInput = {
        type: outage.type,
        status,
        title: outage.title,
        reason: outage.reason,
        affectedPurokIds: outage.affectedPurokIds,
        affectedAreas: outage.affectedAreas,
        startsAt: outage.startsAt,
        etaAt: outage.etaAt,
      };
      await outagesRepo.update(user, outage.id, input);
      push(t('outage.statusUpdated'), 'success');
      onChanged();
    } catch (cause) {
      setError(messageForError(cause, t));
    } finally {
      setSaving(null);
    }
  };

  return (
    <Card className="overflow-hidden">
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="flex min-w-0 flex-wrap items-center gap-1.5">
            <Badge tone={OUTAGE_STATUS_TONE[outage.status]}>
              {t(OUTAGE_LABEL_KEY[outage.status])}
            </Badge>
            <Badge tone="neutral">{t(OUTAGE_TYPE_LABEL_KEY[outage.type])}</Badge>
            <span className="font-mono text-[10px] font-semibold text-faint">{outage.refNo}</span>
          </div>
          {user.role === 'admin' && (
            <Button
              variant="ghost"
              className="min-h-8 px-2 text-xs"
              icon={<Pencil size={14} />}
              onClick={() => onEdit(outage)}
            >
              {t('common.edit')}
            </Button>
          )}
        </div>

        <h3 className="mt-2 text-lg leading-snug">{outage.title}</h3>
        {outage.reason && <p className="mt-1 text-sm leading-relaxed text-muted">{outage.reason}</p>}

        <div className="mt-3 grid gap-2 text-xs text-muted sm:grid-cols-2">
          <div className="flex items-start gap-2">
            <Clock3 size={14} className="mt-0.5 shrink-0 text-brand-500" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                {t('outage.startsAt')}
              </p>
              <p>{formatDateTime(outage.startsAt)}</p>
            </div>
          </div>
          <div className="flex items-start gap-2">
            <CalendarClock size={14} className="mt-0.5 shrink-0 text-caution-ink" />
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                {outage.status === 'restored' ? t('outage.restoredAt') : t('outage.etaAt')}
              </p>
              <p>
                {outage.status === 'restored'
                  ? formatDateTime(outage.restoredAt)
                  : outage.etaAt
                    ? `${formatDateTime(outage.etaAt)} · ${countdown(outage.etaAt)}`
                    : t('outage.etaUnknown')}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl bg-canvas px-3 py-2.5 text-xs text-muted">
          <MapPin size={14} className="mt-0.5 shrink-0 text-brand-500" />
          <div className="min-w-0">
            <p className="font-medium text-ink">
              {affected.length
                ? affected.map((purok) => `${purok.code} ${purokShortName(purok.name)}`).join(', ')
                : t('outage.wholeBarangay')}
            </p>
            {outage.affectedAreas && <p className="mt-0.5">{outage.affectedAreas}</p>}
          </div>
        </div>

        {outage.etaRevisions > 0 && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] text-caution-ink">
            <RotateCcw size={12} />
            {t('outage.etaRevisions', { count: outage.etaRevisions })}
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          <Badge tone="safe">
            {t('outage.backCount', { count: counts.waterBack })}
          </Badge>
          <Badge tone="caution">
            {t('outage.noneCount', { count: counts.stillNoWater })}
          </Badge>
          <span className="self-center text-[10px] text-faint">
            {t('outage.neighborUpdates', { count: counts.total })}
          </span>
        </div>

        {canConfirm && (
          <div className="mt-3 rounded-xl border border-line p-3">
            <p className="text-sm font-semibold">{t('outage.confirmQuestion')}</p>
            {myConfirmation && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-safe-ink">
                <CheckCircle2 size={14} />
                {t('outage.yourUpdate')}: {t(OUTAGE_CHOICE_LABEL_KEY[myConfirmation.choice])} ·{' '}
                {relativeTime(myConfirmation.createdAt)}
              </p>
            )}
            <Textarea
              className="mt-2 min-h-[64px] text-sm"
              aria-label={t('outage.note')}
              placeholder={t('outage.notePlaceholder')}
              value={note}
              maxLength={240}
              onChange={(event) => {
                setNote(event.target.value);
                setError(null);
              }}
            />
            <div className="mt-2 grid grid-cols-2 gap-2">
              <Button
                variant={myConfirmation?.choice === 'water_back' ? 'primary' : 'secondary'}
                className="min-h-11 px-2 text-xs"
                icon={<Droplets size={15} />}
                loading={saving === 'water_back'}
                onClick={() => void confirm('water_back')}
              >
                {t('outage.waterBack')}
              </Button>
              <Button
                variant={myConfirmation?.choice === 'still_no_water' ? 'danger' : 'secondary'}
                className="min-h-11 px-2 text-xs"
                icon={<AlertTriangle size={15} />}
                loading={saving === 'still_no_water'}
                onClick={() => void confirm('still_no_water')}
              >
                {t('outage.stillNoWater')}
              </Button>
            </div>
            <p className="mt-1.5 text-[10px] text-faint">{t('outage.confirmHint')}</p>
          </div>
        )}

        {user.role === 'resident' && !affectsMe && (
          <p className="mt-3 rounded-xl bg-canvas px-3 py-2 text-xs text-muted">
            {t('outage.notAffected')}
          </p>
        )}

        {user.role === 'admin' && (
          <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
            {(['ongoing', 'restored', 'cancelled'] as OutageStatus[]).map((status) => (
              <Button
                key={status}
                variant="ghost"
                className="min-h-9 px-2.5 text-xs"
                loading={saving === status}
                disabled={outage.status === status}
                onClick={() => void setStatus(status)}
              >
                {status === 'ongoing'
                  ? t('outage.markOngoing')
                  : status === 'restored'
                    ? t('outage.markRestored')
                    : t('outage.markCancelled')}
              </Button>
            ))}
          </div>
        )}

        {error && <p className="mt-2 text-xs font-medium text-danger">{error}</p>}
      </div>
    </Card>
  );
}

export function OutagesScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Outage | null>(null);

  const state = useAsync(async () => {
    if (!user) throw new Error('Not signed in');
    const [details, puroks] = await Promise.all([
      outagesRepo.detailAll(user),
      puroksRepo.list(),
    ]);
    return { details, puroks };
  }, [user?.id, user?.role, user?.purokId]);

  const role = user?.role ?? 'resident';
  const Shell = role === 'admin' ? AdminShell : MobileShell;
  const details = state.data?.details ?? [];
  const puroks = state.data?.puroks ?? [];

  const active = useMemo(() => details.filter((detail) => isActiveOutage(detail.outage)), [details]);
  const past = useMemo(() => details.filter((detail) => !isActiveOutage(detail.outage)), [details]);
  const myPurok = puroks.find((purok) => purok.id === user?.purokId);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (outage: Outage) => {
    setEditing(outage);
    setDialogOpen(true);
  };

  const saved = () => {
    push(editing ? t('outage.updated') : t('outage.created'), 'success');
    state.reload();
  };

  return (
    <Shell>
      <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight">{t('outage.title')}</h1>
          <p className="mt-1 max-w-[52ch] text-sm text-muted">
            {role === 'admin'
              ? t('outage.adminSubtitle')
              : role === 'bhw'
                ? t('outage.bhwSubtitle', { purok: myPurok?.name ?? '' })
                : t('outage.subtitle')}
          </p>
        </div>
        {role === 'admin' && (
          <Button icon={<Plus size={17} />} onClick={openCreate}>
            {t('outage.new')}
          </Button>
        )}
      </header>

      {state.loading && <LoadingBlock label={t('common.loading')} rows={3} />}

      {state.error && (
        <Card className="p-4">
          <p className="text-sm font-medium text-danger">{state.error}</p>
          <Button variant="secondary" className="mt-3" onClick={state.reload}>
            {t('common.retry')}
          </Button>
        </Card>
      )}

      {state.data && (
        <>
          {active.length > 0 && (
            <section>
              <SectionHeader
                title={t('outage.activeTitle')}
                subtitle={t('outage.activeSubtitle', { count: active.length })}
              />
              <div className="space-y-3">
                {active.map((detail) => (
                  <OutageCard
                    key={detail.outage.id}
                    detail={detail}
                    user={user!}
                    puroks={puroks}
                    onChanged={state.reload}
                    onEdit={openEdit}
                  />
                ))}
              </div>
            </section>
          )}

          {active.length === 0 && (
            <Card className="mb-4">
              <EmptyState
                icon={<CheckCircle2 size={22} />}
                title={t('outage.emptyTitle')}
                body={t('outage.emptyBody')}
              />
            </Card>
          )}

          <section className={active.length ? 'mt-5' : ''}>
            <SectionHeader title={t('outage.historyTitle')} subtitle={t('outage.historySubtitle')} />
            {past.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<Clock3 size={22} />}
                  title={t('outage.noHistory')}
                  body={t('outage.noHistoryBody')}
                />
              </Card>
            ) : (
              <div className="space-y-3">
                {past.map((detail) => (
                  <OutageCard
                    key={detail.outage.id}
                    detail={detail}
                    user={user!}
                    puroks={puroks}
                    onChanged={state.reload}
                    onEdit={openEdit}
                  />
                ))}
              </div>
            )}
          </section>

          {role === 'resident' && (
            <Card className="mt-4 flex items-start gap-3 border-brand-200 bg-brand-50/60 p-3.5 dark:border-brand-800 dark:bg-brand-900/20">
              <ShieldAlert size={18} className="mt-0.5 shrink-0 text-brand-600" />
              <p className="text-xs leading-relaxed text-brand-800 dark:text-brand-100">
                {t('outage.tip')}
              </p>
            </Card>
          )}
        </>
      )}

      {user && (
        <OutageFormDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onSaved={saved}
          outage={editing}
          puroks={puroks}
          user={user}
        />
      )}
    </Shell>
  );
}
