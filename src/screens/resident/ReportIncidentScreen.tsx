import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CloudRain,
  ClipboardList,
  Droplets,
  FlaskConical,
  HelpCircle,
  Info,
  MapPin,
  Send,
  Trash2,
  Waves,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { PhotoPicker } from '@/components/PhotoPicker';
import { SmsFallbackCard } from '@/components/SmsFallbackCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Textarea } from '@/components/ui/Input';
import { incidentsRepo } from '@/data/repositories/incidents';
import { puroksRepo } from '@/data/repositories/puroks';
import type { IncidentCategory, UrgencyLevel } from '@/data/types';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { messageForError } from '@/lib/errors';
import { INCIDENT_CATEGORY_LABEL_KEY, URGENCY_LABEL_KEY } from '@/lib/labels';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { incidentDetailPath, paths } from '@/routes/paths';

const CATEGORY_OPTIONS: Array<{ value: IncidentCategory; icon: LucideIcon }> = [
  { value: 'leak', icon: Droplets },
  { value: 'no_water', icon: Ban },
  { value: 'dirty_water', icon: Waves },
  { value: 'broken_pipe', icon: Wrench },
  { value: 'contaminated_source', icon: FlaskConical },
  { value: 'clogged_drainage', icon: CloudRain },
  { value: 'open_defecation', icon: AlertTriangle },
  { value: 'overflowing_septic', icon: Trash2 },
  { value: 'other', icon: HelpCircle },
];

const URGENCIES: UrgencyLevel[] = ['low', 'medium', 'high', 'critical'];

const URGENCY_ACTIVE: Record<UrgencyLevel, string> = {
  low: 'border-nodata bg-nodata-soft text-nodata-ink dark:bg-nodata/15 dark:text-muted',
  medium:
    'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200',
  high: 'border-caution bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution',
  critical: 'border-danger bg-danger-soft text-danger-ink dark:bg-danger/15 dark:text-danger',
};

export function ReportIncidentScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const navigate = useNavigate();

  const [category, setCategory] = useState<IncidentCategory | null>(null);
  const [urgency, setUrgency] = useState<UrgencyLevel>('medium');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const purokState = useAsync(
    () => (user?.purokId ? puroksRepo.get(user.purokId) : Promise.resolve(null)),
    [user?.purokId],
  );

  const purok = purokState.data;
  const count = description.trim().length;
  const smsMessage = t('sms.reportMessage', {
    purok: purok?.name ?? '—',
    category: category ? t(INCIDENT_CATEGORY_LABEL_KEY[category]) : '—',
    urgency: t(URGENCY_LABEL_KEY[urgency]),
    description: description.trim().slice(0, 280) || '—',
  });

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) return;

    if (!category) {
      setCategoryError(t('report.categoryRequired'));
      return;
    }
    if (description.trim().length < 5) {
      setError(t('report.descriptionRequired'));
      return;
    }
    if (description.trim().length > 2000) {
      setError(t('report.descriptionTooLong'));
      return;
    }

    setError(null);
    setSubmitting(true);
    try {
      const saved = await incidentsRepo.create(user, {
        category,
        description,
        urgency,
        photoPaths: photo ? [photo] : [],
      });
      push(t('report.success', { ticket: saved.ticketNo }), 'success');
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        push(t('report.offline'), 'info');
      }
      navigate(incidentDetailPath('resident', saved.id), { replace: true });
    } catch (cause) {
      push(messageForError(cause, t), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MobileShell>
      <header className="mb-4 flex items-start gap-3">
        <Link
          to={paths.resident}
          aria-label={t('report.backHome')}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line bg-surface text-muted transition hover:text-ink"
        >
          <ArrowLeft size={18} />
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-2xl leading-tight">{t('report.title')}</h1>
          <p className="mt-1 text-sm text-muted">
            {t('report.subtitle', { purok: purok?.name ?? t('report.purokMissing') })}
          </p>
          {purok && (
            <Badge tone="brand" className="mt-2" dot>
              {purok.code} · {purok.name}
            </Badge>
          )}
        </div>
      </header>

      {purokState.loading ? (
        <LoadingBlock label={t('common.loading')} rows={2} />
      ) : !user?.purokId || !purok ? (
        <Card>
          <EmptyState
            icon={<MapPin size={22} />}
            title={t('report.purokMissing')}
            body={t('profile.purok')}
            action={
              <Link to={paths.resident} className="wt-btn-secondary">
                {t('report.backHome')}
              </Link>
            }
          />
        </Card>
      ) : (
        <form onSubmit={submit} className="space-y-3.5">
          <Card className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-base font-semibold">{t('report.categoryTitle')}</h2>
                <p className="mt-0.5 text-xs text-muted">{t('report.categoryHint')}</p>
              </div>
              <span className="text-[10px] font-medium text-faint">{t('common.required')}</span>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORY_OPTIONS.map(({ value, icon: Icon }) => {
                const selected = category === value;
                return (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setCategory(value);
                      setCategoryError(null);
                      setError(null);
                    }}
                    className={cn(
                      'flex min-h-16 items-center gap-2 rounded-xl border px-2.5 py-2 text-left text-xs font-semibold leading-snug transition active:scale-[0.99]',
                      selected
                        ? 'border-brand-500 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-200'
                        : 'border-line bg-surface text-ink hover:border-brand-200 hover:bg-brand-50/30 dark:hover:bg-brand-900/20',
                    )}
                  >
                    <span
                      className={cn(
                        'grid h-8 w-8 shrink-0 place-items-center rounded-lg',
                        selected
                          ? 'bg-brand-500 text-white'
                          : 'bg-canvas text-muted',
                      )}
                    >
                      <Icon size={16} />
                    </span>
                    <span>{t(INCIDENT_CATEGORY_LABEL_KEY[value])}</span>
                  </button>
                );
              })}
            </div>
            {categoryError && (
              <p className="mt-2 text-xs font-medium text-danger">{categoryError}</p>
            )}
          </Card>

          <Card className="p-4">
            <h2 className="text-base font-semibold">{t('report.urgencyTitle')}</h2>
            <p className="mt-0.5 text-xs text-muted">{t('report.urgencyHint')}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {URGENCIES.map((level) => {
                const selected = urgency === level;
                return (
                  <button
                    key={level}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setUrgency(level)}
                    className={cn(
                      'min-h-11 rounded-xl border px-3 text-sm font-semibold transition active:scale-[0.99]',
                      selected
                        ? URGENCY_ACTIVE[level]
                        : 'border-line bg-surface text-muted hover:border-brand-200 hover:text-ink',
                    )}
                  >
                    {t(URGENCY_LABEL_KEY[level])}
                  </button>
                );
              })}
            </div>
          </Card>

          <Card className="p-4">
            <Textarea
              label={t('report.descriptionTitle')}
              placeholder={t('report.descriptionPlaceholder')}
              hint={t('report.descriptionHint')}
              value={description}
              maxLength={2000}
              rows={5}
              error={error}
              onChange={(event) => {
                setDescription(event.target.value);
                setError(null);
              }}
              required
            />
            <p className="mt-1.5 text-right text-[10px] font-medium text-faint">
              {count}/2000
            </p>
          </Card>

          <Card className="p-4">
            <PhotoPicker
              value={photo}
              onChange={setPhoto}
              label={t('report.photoTitle')}
              hint={t('report.photoHint')}
            />
          </Card>

          <SmsFallbackCard context="report" message={smsMessage} />

          <Card className="flex items-start gap-3 p-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
              <ClipboardList size={19} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{t('report.nextTitle')}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{t('report.nextBody')}</p>
            </div>
          </Card>

          <div className="flex items-start gap-2 rounded-xl border border-brand-100 bg-brand-50/60 px-3.5 py-2.5 text-[11px] leading-relaxed text-brand-700 dark:border-brand-900 dark:bg-brand-900/20 dark:text-brand-200">
            <Info size={15} className="mt-0.5 shrink-0" />
            <span>{t('report.autoNote')}</span>
          </div>

          <Button
            type="submit"
            fullWidth
            loading={submitting}
            icon={<Send size={17} />}
            className="min-h-12"
          >
            {submitting ? t('report.submitting') : t('report.submit')}
          </Button>
        </form>
      )}
    </MobileShell>
  );
}
