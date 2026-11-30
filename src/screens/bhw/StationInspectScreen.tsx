import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, ClipboardCheck, XCircle } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { PhotoPicker } from '@/components/PhotoPicker';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Textarea } from '@/components/ui/Input';
import { stationsRepo } from '@/data/repositories/stations';
import type { ChecklistItem, RefillingStation, User } from '@/data/types';
import { blankChecklist } from '@/domain/station';
import { checklistScore, stationBadge } from '@/domain/thresholds';
import { useAsync } from '@/hooks/useAsync';
import { useI18n, type TranslationKey } from '@/i18n';
import { messageForError } from '@/lib/errors';
import { formatDateTime } from '@/lib/format';
import { COMPLIANCE_LABEL_KEY, STATION_CHECKLIST_LABEL_KEY } from '@/lib/labels';
import { COMPLIANCE_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { useNetwork } from '@/providers/NetworkProvider';
import { useToast } from '@/providers/ToastProvider';
import { stationDetailPath } from '@/routes/paths';

function checklistLabel(key: string, t: (key: TranslationKey) => string): string {
  const known = STATION_CHECKLIST_LABEL_KEY[key];
  return known ? t(known) : key.replace(/_/g, ' ');
}

export function StationInspectScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const { online } = useNetwork();
  const navigate = useNavigate();
  const { stationId } = useParams<{ stationId: string }>();
  const [items, setItems] = useState<ChecklistItem[]>(() => blankChecklist());
  const [remarks, setRemarks] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const state = useAsync(async () => {
    if (!user || !stationId) throw new Error('Not signed in');
    const detail = await stationsRepo.detail(stationId, user);
    return { detail };
  }, [stationId, user?.id, user?.role, user?.purokId]);

  const role = user?.role ?? 'bhw';
  const Shell = role === 'admin' ? AdminShell : MobileShell;
  const station: RefillingStation | null = state.data?.detail?.station ?? null;
  const inspector: User | undefined = state.data?.detail?.inspectors.find(
    (person) => person.id === user?.id,
  );
  const score = useMemo(() => checklistScore(items), [items]);
  const badge = stationBadge(score);

  const toggle = (key: string) => {
    setItems((current) =>
      current.map((item) => (item.key === key ? { ...item, passed: !item.passed } : item)),
    );
    setError(null);
  };

  const submit = async () => {
    if (!user || !station) return;
    setSaving(true);
    setError(null);
    try {
      await stationsRepo.saveInspection(user, station.id, {
        checklist: items,
        remarks,
        photoPaths: photo ? [photo] : [],
      });
      push(online ? t('station.inspectionSaved') : t('station.inspectionSavedOffline'), online ? 'success' : 'info');
      navigate(stationDetailPath(user.role, station.id), { replace: true });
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

  if (!station || !state.data?.detail) {
    return (
      <Shell>
        <Card>
          <EmptyState
            icon={<ClipboardCheck size={22} />}
            title={t('station.notFound')}
            body={t('station.notFoundBody')}
            action={
              <Link to={role === 'admin' ? '/admin/stations' : '/bhw/stations'} className="wt-btn-secondary">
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
        to={stationDetailPath(role, station.id)}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
      >
        <ArrowLeft size={14} />
        {t('station.backToStation')}
      </Link>

      <header className="mb-4">
        <h1 className="text-2xl leading-tight">{t('station.inspectionTitle')}</h1>
        <p className="mt-1 text-sm text-muted">
          {t('station.inspectionSubtitle', { station: station.name })}
        </p>
        <p className="mt-1 text-[11px] text-faint">
          {inspector?.fullName ?? user?.fullName} · {formatDateTime(new Date())}
        </p>
      </header>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card className="p-4">
          <SectionHeader title={t('station.checklist')} subtitle={t('station.checklistHint')} />
          <div className="space-y-2">
            {items.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => toggle(item.key)}
                className={`flex min-h-tap w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                  item.passed
                    ? 'border-safe/40 bg-safe-soft/60 text-safe-ink dark:bg-safe/10 dark:text-safe'
                    : 'border-line bg-surface text-muted hover:border-brand-200'
                }`}
              >
                {item.passed ? (
                  <CheckCircle2 size={18} className="shrink-0 text-safe" />
                ) : (
                  <XCircle size={18} className="shrink-0 text-faint" />
                )}
                <span className="min-w-0 flex-1 font-medium">{checklistLabel(item.key, t)}</span>
                <span className="shrink-0 text-[10px] text-faint">
                  {t('station.weight', { weight: item.weight })}
                </span>
              </button>
            ))}
          </div>

          <Textarea
            className="mt-3"
            label={t('station.remarks')}
            placeholder={t('station.remarksPlaceholder')}
            value={remarks}
            maxLength={500}
            onChange={(event) => {
              setRemarks(event.target.value);
              setError(null);
            }}
          />

          <PhotoPicker
            className="mt-3"
            value={photo}
            onChange={setPhoto}
            label={t('station.photo')}
            hint={t('station.photoHint')}
          />

          {error && <p className="mt-3 text-xs font-medium text-danger">{error}</p>}
        </Card>

        <div className="space-y-3">
          <Card className="p-4">
            <SectionHeader title={t('station.scorePreview')} />
            <div className="flex items-end justify-between gap-2">
              <p className="text-3xl font-bold">{score}%</p>
              <Badge tone={COMPLIANCE_TONE[badge]} dot>
                {t(COMPLIANCE_LABEL_KEY[badge])}
              </Badge>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-line">
              <div
                className={`h-full rounded-full ${
                  badge === 'compliant' ? 'bg-safe' : badge === 'for_improvement' ? 'bg-caution' : 'bg-danger'
                }`}
                style={{ width: `${score}%` }}
              />
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">{t('station.scoreHint')}</p>
            <Button
              className="mt-3 w-full"
              icon={<ClipboardCheck size={17} />}
              loading={saving}
              onClick={() => void submit()}
            >
              {t('station.saveInspection')}
            </Button>
          </Card>

          <Card className="p-3.5">
            <p className="text-xs leading-relaxed text-muted">{t('station.inspectionReminder')}</p>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
