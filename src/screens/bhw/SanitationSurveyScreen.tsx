import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarClock, ClipboardCheck, Home, ShieldCheck, Toilet } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { PhotoPicker } from '@/components/PhotoPicker';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { sanitationRepo, type SurveyInput } from '@/data/repositories/sanitation';
import type { Household, SanitationRecord, SepticStatus, ToiletType } from '@/data/types';
import {
  nextDesludgeDue,
  septicStatusFor,
} from '@/domain/sanitation';
import { purokShortName } from '@/domain/source';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { messageForError } from '@/lib/errors';
import { formatDate, todayIso } from '@/lib/format';
import { SEPTIC_LABEL_KEY, TOILET_LABEL_KEY } from '@/lib/labels';
import { SEPTIC_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { useNetwork } from '@/providers/NetworkProvider';
import { useToast } from '@/providers/ToastProvider';
import { sanitationPathFor } from '@/routes/paths';

const TOILET_TYPES: ToiletType[] = ['sanitary', 'shared', 'unsanitary', 'none', 'unknown'];

interface FormState {
  surveyDate: string;
  toiletType: ToiletType;
  toiletShared: boolean;
  drainageIssue: boolean;
  openDefecationObserved: boolean;
  lastDesludgeOn: string;
  notes: string;
}

function initialForm(household: Household, record: SanitationRecord | null): FormState {
  return {
    surveyDate: todayIso(),
    toiletType: record?.toiletType ?? household.toiletType,
    toiletShared: record?.toiletShared ?? household.toiletType === 'shared',
    drainageIssue: record?.drainageIssue ?? false,
    openDefecationObserved: record?.openDefecationObserved ?? false,
    lastDesludgeOn: record?.lastDesludgeOn ?? household.lastDesludgeOn ?? '',
    notes: record?.notes ?? '',
  };
}

export function SanitationSurveyScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const { online } = useNetwork();
  const navigate = useNavigate();
  const { householdId } = useParams<{ householdId: string }>();

  const state = useAsync(async () => {
    if (!user || !householdId) throw new Error('Not signed in');
    const detail = await sanitationRepo.detailForHousehold(householdId, user);
    return { detail };
  }, [householdId, user?.id, user?.role, user?.purokId, user?.householdId]);

  const role = user?.role ?? 'bhw';
  const Shell = role === 'admin' ? AdminShell : MobileShell;
  const detail = state.data?.detail ?? null;
  const household = detail?.household ?? null;
  const latest = detail?.latest ?? null;
  const [form, setForm] = useState<FormState | null>(null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeForm = form ?? (household ? initialForm(household, latest) : null);
  const todayRecord = detail?.records.find((record) => record.surveyDate === todayIso()) ?? null;

  const preview = useMemo(() => {
    if (!household || !activeForm) return null;
    const due = nextDesludgeDue(
      activeForm.lastDesludgeOn || latest?.lastDesludgeOn || household.lastDesludgeOn,
      activeForm.surveyDate,
      household.desludgeIntervalYears,
    );
    const status: SepticStatus = septicStatusFor(activeForm.toiletType, due, activeForm.surveyDate);
    return { due, status };
  }, [household, activeForm, latest?.lastDesludgeOn]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm({ ...(activeForm ?? (household ? initialForm(household, latest) : ({} as FormState))), [key]: value });
    setError(null);
  };

  const submit = async () => {
    if (!user || !household || !activeForm) return;
    setSaving(true);
    setError(null);
    try {
      const input: SurveyInput = {
        surveyDate: activeForm.surveyDate,
        toiletType: activeForm.toiletType,
        toiletShared: activeForm.toiletShared,
        drainageIssue: activeForm.drainageIssue,
        openDefecationObserved: activeForm.openDefecationObserved,
        lastDesludgeOn: activeForm.lastDesludgeOn || null,
        notes: activeForm.notes,
        photoPath: photo,
      };
      await sanitationRepo.saveSurvey(user, household.id, input);
      push(online ? t('sanitation.surveySaved') : t('sanitation.surveySavedOffline'), online ? 'success' : 'info');
      navigate(sanitationPathFor(user.role), { replace: true });
    } catch (cause) {
      setError(messageForError(cause, t));
    } finally {
      setSaving(false);
    }
  };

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

  if (!household || !detail || !activeForm) {
    return (
      <Shell>
        <Card>
          <EmptyState
            icon={<Home size={22} />}
            title={t('sanitation.householdNotFound')}
            body={t('sanitation.householdNotFoundBody')}
            action={
              <Link to={sanitationPathFor(role)} className="wt-btn-secondary">
                {t('sanitation.backToSanitation')}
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
        to={sanitationPathFor(role)}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
      >
        <ArrowLeft size={14} />
        {t('sanitation.backToSanitation')}
      </Link>

      <header className="mb-4">
        <h1 className="text-2xl leading-tight">{t('sanitation.surveyTitle')}</h1>
        <p className="mt-1 text-sm text-muted">
          {t('sanitation.surveySubtitle', { household: household.code })}
        </p>
        <p className="mt-1 text-[11px] text-faint">
          {household.headName ? `${household.headName} · ` : ''}
          {detail.purok ? `${detail.purok.code} ${purokShortName(detail.purok.name)}` : ''}
        </p>
      </header>

      {todayRecord && (
        <Card className="mb-3 border-caution/30 bg-caution-soft/50 p-3.5 dark:bg-caution/10">
          <p className="text-xs leading-relaxed text-caution-ink dark:text-caution">
            {t('sanitation.duplicateSurvey')}
          </p>
        </Card>
      )}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="p-4">
          <SectionHeader title={t('sanitation.surveyChecklist')} subtitle={t('sanitation.surveyHint')} />
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label={t('sanitation.surveyDate')}
                type="date"
                value={activeForm.surveyDate}
                max={todayIso()}
                onChange={(event) => update('surveyDate', event.target.value)}
              />
              <Select
                label={t('sanitation.toiletType')}
                value={activeForm.toiletType}
                onChange={(event) => update('toiletType', event.target.value as ToiletType)}
              >
                {TOILET_TYPES.map((value) => (
                  <option key={value} value={value}>
                    {t(TOILET_LABEL_KEY[value])}
                  </option>
                ))}
              </Select>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <label className="flex min-h-tap cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-canvas px-3 text-sm">
                <input
                  type="checkbox"
                  checked={activeForm.toiletShared}
                  onChange={(event) => update('toiletShared', event.target.checked)}
                  className="h-4 w-4 accent-brand-500"
                />
                <span>{t('sanitation.toiletShared')}</span>
              </label>
              <label className="flex min-h-tap cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-canvas px-3 text-sm">
                <input
                  type="checkbox"
                  checked={activeForm.drainageIssue}
                  onChange={(event) => update('drainageIssue', event.target.checked)}
                  className="h-4 w-4 accent-brand-500"
                />
                <span>{t('sanitation.drainageIssue')}</span>
              </label>
              <label className="flex min-h-tap cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-canvas px-3 text-sm">
                <input
                  type="checkbox"
                  checked={activeForm.openDefecationObserved}
                  onChange={(event) => update('openDefecationObserved', event.target.checked)}
                  className="h-4 w-4 accent-brand-500"
                />
                <span>{t('sanitation.openDefecationObserved')}</span>
              </label>
              <Input
                label={t('sanitation.lastDesludge')}
                type="date"
                value={activeForm.lastDesludgeOn}
                max={todayIso()}
                onChange={(event) => update('lastDesludgeOn', event.target.value)}
              />
            </div>

            <Textarea
              label={t('sanitation.notes')}
              placeholder={t('sanitation.notesPlaceholder')}
              value={activeForm.notes}
              maxLength={500}
              onChange={(event) => update('notes', event.target.value)}
            />

            <PhotoPicker
              value={photo}
              onChange={setPhoto}
              label={t('sanitation.photo')}
              hint={t('sanitation.photoHint')}
            />

            {error && <p className="text-xs font-medium text-danger">{error}</p>}
          </div>
        </Card>

        <div className="space-y-3">
          <Card className="p-4">
            <SectionHeader title={t('sanitation.surveyPreview')} />
            <div className="rounded-xl bg-canvas p-3">
              <div className="flex items-center gap-2">
                <Toilet size={17} className="text-brand-500" />
                <span className="text-sm font-semibold">{t(TOILET_LABEL_KEY[activeForm.toiletType])}</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                <span className="text-muted">{t('sanitation.nextDesludge')}</span>
                <span className="font-semibold">{preview ? formatDate(preview.due) : '—'}</span>
              </div>
              <div className="mt-2 flex items-center justify-between gap-2 text-xs">
                <span className="text-muted">{t('sanitation.septicStatus')}</span>
                {preview && (
                  <Badge tone={SEPTIC_TONE[preview.status]} dot>
                    {t(SEPTIC_LABEL_KEY[preview.status])}
                  </Badge>
                )}
              </div>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              {t('sanitation.previewHint', { years: household.desludgeIntervalYears })}
            </p>
            <Button
              className="mt-3 w-full"
              icon={<ClipboardCheck size={17} />}
              loading={saving}
              onClick={() => void submit()}
            >
              {t('sanitation.saveSurvey')}
            </Button>
          </Card>

          <Card className="p-3.5">
            <div className="flex items-start gap-2">
              <ShieldCheck size={16} className="mt-0.5 shrink-0 text-safe" />
              <p className="text-[11px] leading-relaxed text-muted">{t('sanitation.surveyPrivacy')}</p>
            </div>
          </Card>

          <Card className="p-3.5">
            <div className="flex items-start gap-2">
              <CalendarClock size={16} className="mt-0.5 shrink-0 text-brand-500" />
              <p className="text-[11px] leading-relaxed text-muted">{t('sanitation.reminderBody')}</p>
            </div>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
