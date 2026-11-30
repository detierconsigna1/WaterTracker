import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
  Image as ImageIcon,
  Lock,
  MapPin,
  MessageSquare,
  Play,
  RotateCcw,
  Send,
  ShieldCheck,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { PhotoPicker } from '@/components/PhotoPicker';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Select, Textarea } from '@/components/ui/Input';
import { incidentsRepo, type IncidentDetailData } from '@/data/repositories/incidents';
import type {
  IncidentStatus,
  IncidentUpdate,
  IncidentUpdateAction,
  SessionUser,
} from '@/data/types';
import {
  canConfirmResolution,
  canManageIncident,
  isSlaOverdue,
  nextStatusesFor,
  slaDueAt,
} from '@/domain/incident';
import { purokShortName } from '@/domain/source';
import { useAsync } from '@/hooks/useAsync';
import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/cn';
import { messageForError } from '@/lib/errors';
import { formatDateTime, relativeTime } from '@/lib/format';
import {
  INCIDENT_ACTION_LABEL_KEY,
  INCIDENT_CATEGORY_LABEL_KEY,
  INCIDENT_ORIGIN_LABEL_KEY,
  STATUS_LABEL_KEY,
  URGENCY_LABEL_KEY,
} from '@/lib/labels';
import { STATUS_TONE, URGENCY_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { incidentsListPath } from '@/routes/paths';

const ACTION_ICON: Record<IncidentUpdateAction, LucideIcon> = {
  created: FileText,
  status: Clock3,
  assign: UserRound,
  remark: MessageSquare,
  proof: ImageIcon,
  reopen: RotateCcw,
  resolved: CheckCircle2,
};

const ACTION_TONE: Record<IncidentUpdateAction, 'neutral' | 'brand' | 'safe' | 'caution' | 'danger'> = {
  created: 'brand',
  status: 'neutral',
  assign: 'brand',
  remark: 'neutral',
  proof: 'neutral',
  reopen: 'danger',
  resolved: 'safe',
};

const TRANSITION_SUCCESS: Partial<Record<IncidentStatus, TranslationKey>> = {
  verified: 'report.verified',
  in_progress: 'report.started',
  resolved: 'report.resolved',
  closed: 'report.closed',
  reopened: 'report.reopened',
};

/**
 * Repository timeline entries are stored in English so the audit trail stays
 * stable across languages. Known default remarks are translated for display;
 * free-text staff notes pass through unchanged.
 */
const REMARK_TRANSLATION: Record<string, TranslationKey> = {
  'Report submitted.': 'report.timelineSubmitted',
  'Report filed by a barangay health worker.': 'report.timelineBhwSubmitted',
  'Auto-detected from Community Water Pulse.': 'report.timelineAutoCreated',
  'Ticket verified by barangay staff.': 'report.timelineVerified',
  'Work started.': 'report.timelineStarted',
  'Ticket closed.': 'report.timelineClosed',
  'Ticket reopened.': 'report.timelineReopened',
  'Resident confirmed the problem is fixed.': 'report.timelineResidentFixed',
  'Resident reported the problem is still not fixed.': 'report.timelineResidentBroken',
  'Resident reopened the ticket: problem came back.': 'report.timelineSeedReopen',
  'Assigned to the purok BHW.': 'report.timelineAssignedPurok',
};

function photoSrc(value: string | null | undefined): string | null {
  if (!value) return null;
  return value.startsWith('data:') || value.startsWith('http') ? value : null;
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3 py-1.5">
      <span className="shrink-0 text-[11px] font-medium text-faint">{label}</span>
      <span className="min-w-0 text-right text-[11px] font-semibold text-ink">{children}</span>
    </div>
  );
}

function TimelineItem({
  update,
  actor,
  currentUserId,
}: {
  update: IncidentUpdate;
  actor: string;
  currentUserId: string;
}) {
  const { t } = useI18n();
  const Icon = ACTION_ICON[update.action];
  const photo = photoSrc(update.photoPath);
  const statusChange =
    update.fromStatus &&
    update.toStatus &&
    update.fromStatus !== update.toStatus;
  const remark = update.remark
    ? REMARK_TRANSLATION[update.remark]
      ? t(REMARK_TRANSLATION[update.remark])
      : update.remark
    : null;

  return (
    <li className="relative flex gap-3">
      <span className="relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border border-line bg-surface text-brand-600 dark:text-brand-200">
        <Icon size={15} />
      </span>
      <div className="min-w-0 flex-1 pb-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold">{t(INCIDENT_ACTION_LABEL_KEY[update.action])}</span>
          <Badge tone={ACTION_TONE[update.action]}>
            {update.actorId === currentUserId ? t('report.you') : actor}
          </Badge>
          <span className="text-[10px] text-faint">{relativeTime(update.createdAt)}</span>
        </div>
        {statusChange && (
          <p className="mt-1 text-[11px] font-medium text-muted">
            {t(STATUS_LABEL_KEY[update.fromStatus!])} → {t(STATUS_LABEL_KEY[update.toStatus!])}
          </p>
        )}
        {remark && (
          <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-muted">
            {remark}
          </p>
        )}
        {photo && (
          <img
            src={photo}
            alt={t('report.resolutionPhoto')}
            className="mt-2 max-h-48 w-full rounded-xl border border-line object-cover"
          />
        )}
        <p className="mt-1 text-[10px] text-faint">{formatDateTime(update.createdAt)}</p>
      </div>
    </li>
  );
}

function StaffActions({
  data,
  user,
  busy,
  onTransition,
  onAssign,
  onResolve,
}: {
  data: IncidentDetailData;
  user: SessionUser;
  busy: string | null;
  onTransition: (to: IncidentStatus) => void;
  onAssign: () => void;
  onResolve: () => void;
}) {
  const { t } = useI18n();
  const incident = data.incident;
  const next = nextStatusesFor(user, incident).filter((status) => status !== 'assigned');
  const canAssign =
    user.role === 'admin' && incident.status !== 'resolved' && incident.status !== 'closed';
  const hasActions = next.length > 0 || canAssign;

  if (!hasActions) {
    return (
      <Card className="p-4">
        <SectionHeader title={t('report.actionsTitle')} />
        <p className="text-xs leading-relaxed text-muted">{t('report.noActions')}</p>
      </Card>
    );
  }

  return (
    <Card className="p-4">
      <SectionHeader title={t('report.actionsTitle')} />
      <p className="mb-3 text-xs text-muted">{t('report.availableActions')}</p>
      <div className="grid grid-cols-2 gap-2">
        {canAssign && (
          <Button
            variant="secondary"
            icon={<UserRound size={15} />}
            onClick={onAssign}
            disabled={busy != null}
          >
            {t('report.assign')}
          </Button>
        )}
        {next.includes('verified') && (
          <Button
            variant="secondary"
            icon={<ShieldCheck size={15} />}
            onClick={() => onTransition('verified')}
            loading={busy === 'verified'}
            disabled={busy != null}
          >
            {t('report.verify')}
          </Button>
        )}
        {next.includes('in_progress') && (
          <Button
            icon={<Play size={15} />}
            onClick={() => onTransition('in_progress')}
            loading={busy === 'in_progress'}
            disabled={busy != null}
          >
            {t('report.start')}
          </Button>
        )}
        {next.includes('resolved') && (
          <Button
            icon={<CheckCircle2 size={15} />}
            onClick={onResolve}
            disabled={busy != null}
          >
            {t('report.resolve')}
          </Button>
        )}
        {next.includes('closed') && (
          <Button
            variant="secondary"
            icon={<Lock size={15} />}
            onClick={() => onTransition('closed')}
            loading={busy === 'closed'}
            disabled={busy != null}
          >
            {t('report.close')}
          </Button>
        )}
        {next.includes('reopened') && (
          <Button
            variant="danger"
            icon={<RotateCcw size={15} />}
            onClick={() => onTransition('reopened')}
            loading={busy === 'reopened'}
            disabled={busy != null}
          >
            {t('report.reopen')}
          </Button>
        )}
      </div>
    </Card>
  );
}

export function IncidentDetailScreen() {
  const { incidentId } = useParams<{ incidentId: string }>();
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();

  const [busy, setBusy] = useState<string | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assigneeId, setAssigneeId] = useState('');
  const [assignNote, setAssignNote] = useState('');
  const [assignError, setAssignError] = useState<string | null>(null);
  const [resolveOpen, setResolveOpen] = useState(false);
  const [resolveNote, setResolveNote] = useState('');
  const [resolvePhoto, setResolvePhoto] = useState<string | null>(null);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [updateText, setUpdateText] = useState('');
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [confirmNote, setConfirmNote] = useState('');

  const state = useAsync(
    () =>
      incidentId && user
        ? incidentsRepo.detail(incidentId, user)
        : Promise.resolve(null),
    [incidentId, user?.id, user?.role],
  );

  const data = state.data;
  const role = user?.role ?? 'resident';
  const Shell = role === 'admin' ? AdminShell : MobileShell;

  if (!user) return null;

  const runTransition = async (to: IncidentStatus) => {
    if (!data) return;
    setBusy(to);
    try {
      await incidentsRepo.transition(user, data.incident.id, to);
      push(t(TRANSITION_SUCCESS[to] ?? 'report.statusChanged', {
        status: t(STATUS_LABEL_KEY[to]),
      }), 'success');
      state.reload();
    } catch (cause) {
      push(messageForError(cause, t), 'error');
    } finally {
      setBusy(null);
    }
  };

  const openAssign = () => {
    if (!data) return;
    setAssigneeId(data.incident.assignedTo ?? '');
    setAssignNote('');
    setAssignError(null);
    setAssignOpen(true);
  };

  const submitAssign = async () => {
    if (!data) return;
    const assignee = data.staff.find(
      (row) => row.id === assigneeId && row.purokId === data.incident.purokId,
    );
    if (!assignee) {
      setAssignError(t('report.assigneePurok'));
      return;
    }
    setBusy('assign');
    try {
      await incidentsRepo.assign(user, data.incident.id, assignee.id, assignNote);
      push(t('report.assigned', { name: assignee.fullName }), 'success');
      setAssignOpen(false);
      state.reload();
    } catch (cause) {
      setAssignError(messageForError(cause, t));
    } finally {
      setBusy(null);
    }
  };

  const openResolve = () => {
    setResolveNote('');
    setResolvePhoto(null);
    setResolveError(null);
    setResolveOpen(true);
  };

  const submitResolve = async () => {
    if (!data) return;
    if (!resolveNote.trim()) {
      setResolveError(t('report.resolveRequired'));
      return;
    }
    setBusy('resolve');
    try {
      await incidentsRepo.transition(user, data.incident.id, 'resolved', {
        resolutionNote: resolveNote,
        resolutionPhotoPath: resolvePhoto,
        remark: resolveNote,
      });
      push(t('report.resolved'), 'success');
      setResolveOpen(false);
      state.reload();
    } catch (cause) {
      setResolveError(messageForError(cause, t));
    } finally {
      setBusy(null);
    }
  };

  const submitUpdate = async () => {
    if (!data) return;
    if (!updateText.trim()) {
      setUpdateError(t('report.updateRequired'));
      return;
    }
    setBusy('remark');
    try {
      await incidentsRepo.addRemark(user, data.incident.id, updateText);
      push(t('report.updateAdded'), 'success');
      setUpdateText('');
      setUpdateError(null);
      state.reload();
    } catch (cause) {
      setUpdateError(messageForError(cause, t));
    } finally {
      setBusy(null);
    }
  };

  const confirmResolution = async (stillBroken: boolean) => {
    if (!data) return;
    setBusy(stillBroken ? 'reopen' : 'confirm-fixed');
    try {
      await incidentsRepo.confirmResolution(user, data.incident.id, stillBroken, confirmNote);
      push(
        t(stillBroken ? 'report.confirmReopenToast' : 'report.confirmFixedToast'),
        'success',
      );
      setConfirmNote('');
      state.reload();
    } catch (cause) {
      push(messageForError(cause, t), 'error');
    } finally {
      setBusy(null);
    }
  };

  const backTo = incidentsListPath(role);
  const backLabel = t(
    role === 'admin'
      ? 'report.backToIncidents'
      : role === 'bhw'
        ? 'report.backToTasks'
        : 'report.backToReports',
  );

  if (state.loading) {
    return (
      <Shell>
        <LoadingBlock label={t('common.loading')} />
      </Shell>
    );
  }

  if (state.error || !data) {
    return (
      <Shell>
        <Card>
          <EmptyState
            icon={<ClipboardList size={22} />}
            title={t('report.notFound')}
            body={state.error ?? undefined}
            action={
              <Link to={backTo} className="wt-btn-secondary">
                {backLabel}
              </Link>
            }
          />
        </Card>
      </Shell>
    );
  }

  const { incident, purok, reporter, assignee, updates, users, staff, puroks } = data;
  const usersById = new Map(users.map((row) => [row.id, row]));
  const purokById = new Map(puroks.map((row) => [row.id, row]));
  const assignableStaff = staff.filter((row) => row.purokId === incident.purokId);
  const overdue = isSlaOverdue(incident);
  const due = slaDueAt(incident);
  const photo = photoSrc(incident.photoPaths[0]);
  const resolutionPhoto = photoSrc(incident.resolutionPhotoPath);
  const residentCanConfirm = canConfirmResolution(user, incident);
  const staffCanUpdate = canManageIncident(user, incident);

  const actorName = (update: IncidentUpdate): string => {
    if (!update.actorId) return t('report.systemActor');
    const actor = usersById.get(update.actorId);
    if (actor) return actor.fullName;
    return t('report.actorStaff');
  };

  return (
    <Shell>
      <header className="mb-4 flex items-start gap-3">
        <Link
          to={backTo}
          aria-label={backLabel}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-muted transition hover:text-ink"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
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
          <h1 className="mt-1 text-2xl leading-tight">
            {t(INCIDENT_CATEGORY_LABEL_KEY[incident.category])}
          </h1>
          <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-muted">
            {purok && (
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} />
                {purok.code} · {purokShortName(purok.name)}
              </span>
            )}
            <span aria-hidden="true">·</span>
            <span>{t('report.filed', { time: relativeTime(incident.createdAt) })}</span>
          </p>
        </div>
      </header>

      {incident.isProbable && (
        <div className="mb-3 flex items-start gap-2 rounded-xl border border-caution bg-caution-soft px-3.5 py-2.5 text-[11px] leading-relaxed text-caution-ink dark:border-caution/40 dark:bg-caution/15 dark:text-caution">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          <span>{t('report.autoNote')}</span>
        </div>
      )}

      {residentCanConfirm && (
        <Card className="mb-3 border-safe bg-safe-soft p-4 dark:bg-safe/10">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-safe text-white">
              <CheckCircle2 size={19} />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-safe-ink dark:text-safe">
                {t('report.confirmTitle')}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-safe-ink/80 dark:text-safe/80">
                {t('report.confirmBody')}
              </p>
              <Textarea
                className="mt-3 min-h-20 bg-surface"
                label={t('report.confirmNote')}
                placeholder={t('report.confirmPlaceholder')}
                value={confirmNote}
                maxLength={500}
                onChange={(event) => setConfirmNote(event.target.value)}
              />
              <div className="mt-3 grid grid-cols-2 gap-2">
                <Button
                  variant="secondary"
                  icon={<RotateCcw size={15} />}
                  onClick={() => void confirmResolution(true)}
                  loading={busy === 'reopen'}
                  disabled={busy != null}
                >
                  {t('report.confirmReopen')}
                </Button>
                <Button
                  icon={<CheckCircle2 size={15} />}
                  onClick={() => void confirmResolution(false)}
                  loading={busy === 'confirm-fixed'}
                  disabled={busy != null}
                >
                  {t('report.confirmFixed')}
                </Button>
              </div>
            </div>
          </div>
        </Card>
      )}

      <div className="grid gap-3 lg:grid-cols-[1.45fr_1fr]">
        <div className="space-y-3">
          <Card className="p-4">
            <SectionHeader title={t('report.descriptionTitle')} />
            <p className="whitespace-pre-line text-sm leading-relaxed text-ink">
              {incident.description}
            </p>
            {photo ? (
              <img
                src={photo}
                alt={t('report.photoAlt', { ticket: incident.ticketNo })}
                className="mt-3 max-h-80 w-full rounded-xl border border-line object-cover"
              />
            ) : (
              <p className="mt-3 text-[11px] text-faint">{t('report.noPhoto')}</p>
            )}
          </Card>

          <Card className="p-4">
            <SectionHeader title={t('report.timeline')} />
            {updates.length === 0 ? (
              <p className="text-xs text-muted">{t('report.noTimeline')}</p>
            ) : (
              <ol className="relative mt-1 space-y-4 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-line">
                {updates.map((update) => (
                  <TimelineItem
                    key={update.id}
                    update={update}
                    actor={actorName(update)}
                    currentUserId={user.id}
                  />
                ))}
              </ol>
            )}
          </Card>
        </div>

        <div className="space-y-3">
          <Card className="p-4">
            <SectionHeader title={t('report.details')} />
            <div className="divide-y divide-line">
              <DetailRow label={t('report.statusLabel')}>
                <Badge tone={STATUS_TONE[incident.status]}>
                  {t(STATUS_LABEL_KEY[incident.status])}
                </Badge>
              </DetailRow>
              <DetailRow label={t('report.urgencyLabel')}>
                <Badge tone={URGENCY_TONE[incident.urgency]}>
                  {t(URGENCY_LABEL_KEY[incident.urgency])}
                </Badge>
              </DetailRow>
              <DetailRow label={t('report.purokLabel')}>
                {purok ? `${purok.code} · ${purokShortName(purok.name)}` : '—'}
              </DetailRow>
              <DetailRow label={t('report.origin')}>
                {t(INCIDENT_ORIGIN_LABEL_KEY[incident.origin])}
              </DetailRow>
              {role !== 'resident' && (
                <DetailRow label={t('report.reporterLabel')}>
                  {reporter?.fullName ?? t('report.reporterAnonymous')}
                </DetailRow>
              )}
              <DetailRow label={t('report.assignedStaff')}>
                {assignee?.fullName ?? t('report.unassigned')}
              </DetailRow>
              <DetailRow label={t('report.filedLabel')}>
                {formatDateTime(incident.createdAt)}
              </DetailRow>
              <DetailRow label={t('report.updatedLabel')}>
                {formatDateTime(incident.updatedAt)}
              </DetailRow>
              {due && (
                <DetailRow label={t('report.slaLabel')}>
                  <span className={cn(overdue && 'text-danger')}>
                    {formatDateTime(due.toISOString())}
                    {overdue ? ` · ${t('report.overdue')}` : ''}
                  </span>
                </DetailRow>
              )}
            </div>

            {incident.resolutionNote && (
              <div className="mt-3 rounded-xl bg-canvas p-3">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('report.resolutionNote')}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  {incident.resolutionNote}
                </p>
              </div>
            )}
            {resolutionPhoto && (
              <img
                src={resolutionPhoto}
                alt={t('report.resolutionPhoto')}
                className="mt-3 max-h-56 w-full rounded-xl border border-line object-cover"
              />
            )}
            {incident.status === 'resolved' && role !== 'resident' && (
              <p className="mt-3 rounded-lg bg-caution-soft px-2.5 py-2 text-[10px] font-medium text-caution-ink dark:bg-caution/15 dark:text-caution">
                {t('report.waitingResident')}
              </p>
            )}
          </Card>

          {role !== 'resident' && (
            <StaffActions
              data={data}
              user={user}
              busy={busy}
              onTransition={(to) => void runTransition(to)}
              onAssign={openAssign}
              onResolve={openResolve}
            />
          )}

          {role !== 'resident' && staffCanUpdate && (
            <Card className="p-4">
              <SectionHeader title={t('report.addUpdate')} />
              <Textarea
                placeholder={t('report.updatePlaceholder')}
                value={updateText}
                maxLength={1000}
                rows={3}
                error={updateError}
                onChange={(event) => {
                  setUpdateText(event.target.value);
                  setUpdateError(null);
                }}
              />
              <Button
                className="mt-2.5"
                fullWidth
                icon={<Send size={15} />}
                loading={busy === 'remark'}
                disabled={busy != null}
                onClick={() => void submitUpdate()}
              >
                {t('report.postUpdate')}
              </Button>
            </Card>
          )}

          <Card className="flex items-start gap-2.5 p-3.5">
            <CalendarClock size={16} className="mt-0.5 shrink-0 text-brand-600 dark:text-brand-200" />
            <div className="min-w-0">
              <p className="text-xs font-semibold">{t('report.slaHours', { hours: incident.slaHours ?? '—' })}</p>
              <p className="mt-0.5 text-[11px] text-muted">
                {t('report.filed', { time: relativeTime(incident.createdAt) })}
              </p>
            </div>
          </Card>
        </div>
      </div>

      <Dialog
        open={assignOpen}
        onClose={() => setAssignOpen(false)}
        title={t('report.assignTitle')}
        description={t('report.assignBody')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setAssignOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              loading={busy === 'assign'}
              disabled={busy != null}
              onClick={() => void submitAssign()}
            >
              {t('report.assign')}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Select
            label={t('report.assignTo')}
            value={assigneeId}
            onChange={(event) => {
              setAssigneeId(event.target.value);
              setAssignError(null);
            }}
          >
            <option value="">{t('report.assignPlaceholder')}</option>
            {assignableStaff.map((row) => {
              const rowPurok = row.purokId ? purokById.get(row.purokId) : undefined;
              return (
                <option key={row.id} value={row.id}>
                  {row.fullName}
                  {rowPurok ? ` · ${rowPurok.code}` : ''}
                </option>
              );
            })}
          </Select>
          <Textarea
            label={t('report.confirmNote')}
            placeholder={t('report.updatePlaceholder')}
            value={assignNote}
            maxLength={500}
            rows={2}
            onChange={(event) => setAssignNote(event.target.value)}
          />
          {assignError && <p className="text-xs font-medium text-danger">{assignError}</p>}
        </div>
      </Dialog>

      <Dialog
        open={resolveOpen}
        onClose={() => setResolveOpen(false)}
        title={t('report.resolveTitle')}
        description={t('report.resolveBody')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setResolveOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button
              loading={busy === 'resolve'}
              disabled={busy != null}
              onClick={() => void submitResolve()}
            >
              {t('report.resolve')}
            </Button>
          </>
        }
      >
        <div className="space-y-3">
          <Textarea
            label={t('report.resolveNote')}
            placeholder={t('report.resolvePlaceholder')}
            value={resolveNote}
            maxLength={1000}
            rows={3}
            error={resolveError}
            onChange={(event) => {
              setResolveNote(event.target.value);
              setResolveError(null);
            }}
          />
          <PhotoPicker
            value={resolvePhoto}
            onChange={setResolvePhoto}
            label={t('report.resolvePhoto')}
          />
        </div>
      </Dialog>
    </Shell>
  );
}
