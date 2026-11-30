import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Droplets,
  Info,
  Map,
  Send,
} from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { LoadingBlock } from '@/components/ui/Feedback';
import { Textarea } from '@/components/ui/Input';
import { householdsRepo, puroksRepo } from '@/data/repositories/puroks';
import { ratingsRepo, type SubmitRatingResult } from '@/data/repositories/ratings';
import type { RatingLevel } from '@/data/types';
import { RATING_META } from '@/domain/pulse';
import { useAsync } from '@/hooks/useAsync';
import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/cn';
import { messageForError } from '@/lib/errors';
import { formatLongDate } from '@/lib/format';
import { RATING_LABEL_KEY } from '@/lib/labels';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { paths } from '@/routes/paths';

const OPTIONS: RatingLevel[] = ['clear', 'cloudy', 'bad_taste_smell', 'no_supply'];

const HINT_KEY: Record<RatingLevel, TranslationKey> = {
  clear: 'rate.clearHint',
  cloudy: 'rate.cloudyHint',
  bad_taste_smell: 'rate.badHint',
  no_supply: 'rate.noneHint',
};

export function RateWaterScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const [level, setLevel] = useState<RatingLevel | null>(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitRatingResult | null>(null);

  const state = useAsync(async () => {
    if (!user) throw new Error('Not signed in');
    const [purok, household, existing] = await Promise.all([
      user.purokId ? puroksRepo.get(user.purokId) : Promise.resolve(null),
      user.householdId ? householdsRepo.get(user.householdId) : Promise.resolve(null),
      user.householdId ? ratingsRepo.todayForHousehold(user.householdId) : Promise.resolve([]),
    ]);
    return { purok, household, existing: existing[0] ?? null };
  }, [user?.id, user?.purokId, user?.householdId]);

  const data = state.data;
  const purokLabel = data?.purok?.code ?? '';

  const submit = async () => {
    if (!user) return;
    if (!level) {
      setError(t('rate.required'));
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const saved = await ratingsRepo.submit(user, { level, note });
      setResult(saved);
      push(t('rate.savedToast'), 'success');
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        push(t('rate.offline'), 'info');
      }
    } catch (cause) {
      const message = messageForError(cause, t);
      setError(message);
      push(message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MobileShell>
      <Link
        to={paths.residentPulse}
        className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft size={14} />
        {t('common.back')}
      </Link>

      {state.loading && <LoadingBlock label={t('common.loading')} rows={3} />}

      {state.error && (
        <Card className="p-4">
          <p className="text-sm font-medium text-danger">{state.error}</p>
          <Button variant="secondary" className="mt-3" onClick={state.reload}>
            {t('common.retry')}
          </Button>
        </Card>
      )}

      {data && (!data.purok || !data.household) && (
        <Card className="p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution">
              <AlertTriangle size={19} />
            </span>
            <div>
              <p className="text-sm font-semibold">{t('rate.householdTitle')}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted">{t('rate.householdMissing')}</p>
            </div>
          </div>
        </Card>
      )}

      {data?.purok && data.household && result && (
        <Card className="p-5 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-safe-soft text-safe dark:bg-safe/15">
            <CheckCircle2 size={30} />
          </span>
          <h1 className="mt-4 text-2xl leading-tight">{t('rate.successTitle')}</h1>
          <p className="mx-auto mt-1.5 max-w-[32ch] text-sm leading-relaxed text-muted">
            {t('rate.successBody', { purok: purokLabel })}
          </p>
          <div className="mt-4 flex justify-center">
            <Badge tone={RATING_META[result.rating.level].tone} dot>
              {t(RATING_LABEL_KEY[result.rating.level])}
            </Badge>
          </div>

          {result.incident && (
            <div className="mt-4 flex items-start gap-2.5 rounded-xl bg-caution-soft px-3.5 py-3 text-left text-caution-ink dark:bg-caution/15 dark:text-caution">
              <AlertTriangle size={17} className="mt-0.5 shrink-0" />
              <p className="text-xs leading-relaxed">{t('rate.successAuto')}</p>
            </div>
          )}

          <div className="mt-5 space-y-2">
            <Link to={paths.residentPulse} className="wt-btn-primary w-full">
              <Droplets size={17} />
              {t('rate.viewPulse')}
            </Link>
            <Link to={paths.residentMap} className="wt-btn-secondary w-full">
              <Map size={17} />
              {t('pulse.viewMap')}
            </Link>
            <Link to={paths.resident} className="wt-btn-ghost w-full">
              {t('rate.backHome')}
            </Link>
          </div>
        </Card>
      )}

      {data?.purok && data.household && !result && data.existing && (
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-safe-soft text-safe dark:bg-safe/15">
              <CheckCircle2 size={21} />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="text-xl leading-tight">{t('rate.alreadyTitle')}</h1>
              <p className="mt-1 text-sm leading-relaxed text-muted">{t('rate.alreadyBody')}</p>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-canvas px-3.5 py-3">
            <span className="text-xs font-medium text-muted">{t('rate.yourRating')}</span>
            <Badge tone={RATING_META[data.existing.level].tone} dot>
              {t(RATING_LABEL_KEY[data.existing.level])}
            </Badge>
          </div>
          <div className="mt-4 space-y-2">
            <Link to={paths.residentPulse} className="wt-btn-primary w-full">
              <Droplets size={17} />
              {t('rate.viewPulse')}
            </Link>
            <Link to={paths.residentMap} className="wt-btn-secondary w-full">
              <Map size={17} />
              {t('pulse.viewMap')}
            </Link>
            <Link to={paths.resident} className="wt-btn-ghost w-full">
              {t('rate.backHome')}
            </Link>
          </div>
        </Card>
      )}

      {data?.purok && data.household && !result && !data.existing && (
        <>
          <header className="mb-4">
            <p className="text-xs font-medium text-faint">{formatLongDate()}</p>
            <h1 className="mt-0.5 text-2xl leading-tight">{t('rate.title')}</h1>
            <p className="mt-1 text-sm text-muted">{t('rate.subtitle', { purok: purokLabel })}</p>
          </header>

          <Card className="p-4">
            <p className="text-sm font-semibold">{t('rate.question')}</p>
            <p className="mt-0.5 text-xs text-faint">{t('rate.onePerDay')}</p>

            <div className="mt-4 grid grid-cols-2 gap-2.5" role="radiogroup" aria-label={t('rate.question')}>
              {OPTIONS.map((option) => {
                const meta = RATING_META[option];
                const selected = level === option;
                return (
                  <button
                    key={option}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => {
                      setLevel(option);
                      setError(null);
                    }}
                    className={cn(
                      'flex min-h-[116px] flex-col items-start rounded-2xl border-2 p-3.5 text-left transition active:scale-[0.985]',
                      selected
                        ? 'border-brand-500 bg-brand-50 ring-4 ring-brand-500/10 dark:bg-brand-900/30'
                        : 'border-line bg-surface hover:border-brand-200 hover:bg-brand-50/40 dark:hover:bg-brand-900/20',
                    )}
                  >
                    <span className="text-2xl" aria-hidden="true">
                      {meta.emoji}
                    </span>
                    <span className="mt-2 text-sm font-semibold leading-tight">
                      {t(RATING_LABEL_KEY[option])}
                    </span>
                    <span className="mt-1 text-[11px] leading-snug text-muted">
                      {t(HINT_KEY[option])}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4">
              <Textarea
                label={t('rate.noteLabel')}
                hint={t('rate.noteHint')}
                placeholder={t('rate.notePlaceholder')}
                value={note}
                maxLength={240}
                onChange={(event) => setNote(event.target.value)}
                className="min-h-[104px]"
              />
              <p className="mt-1 text-right text-[10px] text-faint">{note.length}/240</p>
            </div>

            {error && (
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-danger-soft px-3 py-2.5 text-danger-ink dark:bg-danger/15 dark:text-danger">
                <Info size={15} className="mt-0.5 shrink-0" />
                <p className="text-xs font-medium leading-snug">{error}</p>
              </div>
            )}

            <Button
              fullWidth
              className="mt-4"
              icon={<Send size={17} />}
              loading={submitting}
              disabled={!level}
              onClick={submit}
            >
              {submitting ? t('rate.saving') : t('rate.submit')}
            </Button>
          </Card>
        </>
      )}
    </MobileShell>
  );
}
