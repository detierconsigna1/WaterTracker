import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, CheckCircle2, FlaskConical, Info } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { SourceStatusBadge } from '@/components/SourceStatusBadge';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { puroksRepo } from '@/data/repositories/puroks';
import { settingsRepo } from '@/data/repositories/settings';
import { sourcesRepo, type TestInput } from '@/data/repositories/sources';
import type { BacteriaResult, LabResult, Purok, WaterSource } from '@/data/types';
import { purokShortName } from '@/domain/source';
import { DEFAULT_THRESHOLDS, evaluateTest } from '@/domain/thresholds';
import { useAsync } from '@/hooks/useAsync';
import { useI18n, type TranslationKey } from '@/i18n';
import { messageForError } from '@/lib/errors';
import {
  BACTERIA_LABEL_KEY,
  FAILED_CRITERIA_LABEL_KEY,
  LAB_RESULT_LABEL_KEY,
  SOURCE_STATUS_LABEL_KEY,
} from '@/lib/labels';
import { useAuth } from '@/providers/AuthProvider';
import { useNetwork } from '@/providers/NetworkProvider';
import { useToast } from '@/providers/ToastProvider';
import { sourceDetailPath, sourcesListPath } from '@/routes/paths';

interface FormState {
  ph: string;
  turbidity: string;
  chlorine: string;
  temperature: string;
  h2s: '' | LabResult;
  bacteria: '' | BacteriaResult;
  remarks: string;
}

const EMPTY_FORM: FormState = {
  ph: '',
  turbidity: '',
  chlorine: '',
  temperature: '',
  h2s: '',
  bacteria: '',
  remarks: '',
};

function parseNumber(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const value = Number(trimmed);
  if (!Number.isFinite(value)) throw new Error('invalid');
  return value;
}

function criteriaLabel(key: string, t: (key: TranslationKey) => string): string {
  const known = FAILED_CRITERIA_LABEL_KEY[key];
  return known ? t(known) : key.replace(/_/g, ' ');
}

export function SourceTestScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { online } = useNetwork();
  const { push } = useToast();
  const navigate = useNavigate();
  const { sourceId } = useParams<{ sourceId: string }>();
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const state = useAsync(async () => {
    if (!user || !sourceId) throw new Error('Not signed in');
    const source = await sourcesRepo.getVisible(sourceId, user);
    if (!source) return { source: null, purok: null, thresholds: DEFAULT_THRESHOLDS };
    const [puroks, thresholds] = await Promise.all([puroksRepo.list(), settingsRepo.thresholds()]);
    return {
      source,
      purok: puroks.find((item) => item.id === source.purokId) ?? null,
      thresholds,
    };
  }, [sourceId, user?.id, user?.role, user?.purokId]);

  const role = user?.role ?? 'bhw';
  const Shell = role === 'admin' ? AdminShell : MobileShell;
  const data = state.data;
  const source = data?.source ?? null;
  const thresholds = data?.thresholds ?? DEFAULT_THRESHOLDS;

  const parsed = useMemo(() => {
    const numeric = (raw: string) => {
      if (!raw.trim()) return null;
      const value = Number(raw);
      return Number.isFinite(value) ? value : null;
    };
    return {
      ph: numeric(form.ph),
      turbidityNtu: numeric(form.turbidity),
      chlorineMgL: numeric(form.chlorine),
      h2sResult: form.h2s || null,
      bacteriaResult: form.bacteria || null,
    };
  }, [form.ph, form.turbidity, form.chlorine, form.h2s, form.bacteria]);

  const evaluation = useMemo(
    () => evaluateTest(parsed, thresholds),
    [parsed, thresholds],
  );

  const measured =
    parsed.ph != null ||
    parsed.turbidityNtu != null ||
    parsed.chlorineMgL != null ||
    parsed.h2sResult != null ||
    parsed.bacteriaResult != null;

  const liveKey = !measured
    ? 'test.liveUnknown'
    : evaluation.status === 'safe'
      ? 'test.liveSafe'
      : evaluation.status === 'caution'
        ? 'test.liveCaution'
        : 'test.liveUnsafe';

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const submit = async () => {
    if (!user || !source) return;

    let input: TestInput;
    try {
      const ph = parseNumber(form.ph);
      const turbidityNtu = parseNumber(form.turbidity);
      const chlorineMgL = parseNumber(form.chlorine);
      const temperatureC = parseNumber(form.temperature);
      if (ph != null && (ph < 0 || ph > 14)) {
        setError(t('test.invalidPh'));
        return;
      }
      input = {
        ph,
        turbidityNtu,
        chlorineMgL,
        temperatureC,
        h2sResult: form.h2s || null,
        bacteriaResult: form.bacteria || null,
        remarks: form.remarks,
      };
    } catch {
      setError(t('test.invalidNumber'));
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const result = await sourcesRepo.submitTest(user, source.id, input);
      const status = t(SOURCE_STATUS_LABEL_KEY[result.test.status]);
      push(
        online ? t('test.saved', { status }) : t('test.savedOffline'),
        online ? 'success' : 'info',
      );
      if (result.notified > 0) {
        push(
          t('source.notifyUnsafe', {
            count: result.notified,
            purok: data?.purok?.code ?? '',
          }),
          'info',
        );
      }
      navigate(sourceDetailPath(user.role, source.id), { replace: true });
    } catch (cause) {
      setError(messageForError(cause, t));
    } finally {
      setSaving(false);
    }
  };

  if (state.loading) {
    return (
      <Shell>
        <LoadingBlock label={t('common.loading')} rows={3} />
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
            icon={<FlaskConical size={22} />}
            title={t('test.sourceMissing')}
            body={t('source.emptyBody')}
            action={
              <Link to={sourcesListPath(role)} className="wt-btn-secondary">
                {t('source.backToSources')}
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
        to={sourceDetailPath(role, source.id)}
        className="mb-3 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
      >
        <ArrowLeft size={14} />
        {t('test.backToSource')}
      </Link>

      <header className="mb-4">
        <h1 className="text-2xl leading-tight">{t('test.title')}</h1>
        <p className="mt-1 text-sm text-muted">{t('test.subtitle', { source: source.name })}</p>
      </header>

      <Card className="mb-3 p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
            <FlaskConical size={20} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="font-mono text-[10px] font-semibold text-faint">{source.code}</span>
              <SourceStatusBadge status={source.status} />
              {data?.purok && (
                <Badge tone="neutral">
                  {data.purok.code} · {purokShortName(data.purok.name)}
                </Badge>
              )}
            </div>
            <p className="mt-1 text-sm font-semibold">{source.name}</p>
            <p className="mt-0.5 text-[11px] text-muted">{source.locationDesc ?? '—'}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Card className="p-4">
          <SectionHeader title={t('test.title')} subtitle={t('test.phHint')} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label={t('test.ph')}
              hint={t('test.phHint')}
              value={form.ph}
              onChange={(event) => update('ph', event.target.value)}
              inputMode="decimal"
              placeholder="7.2"
            />
            <Input
              label={`${t('test.turbidity')} (${t('test.turbidityUnit')})`}
              hint={t('test.turbidityHint')}
              value={form.turbidity}
              onChange={(event) => update('turbidity', event.target.value)}
              inputMode="decimal"
              placeholder="2.0"
            />
            <Input
              label={`${t('test.chlorine')} (${t('test.chlorineUnit')})`}
              hint={t('test.chlorineHint')}
              value={form.chlorine}
              onChange={(event) => update('chlorine', event.target.value)}
              inputMode="decimal"
              placeholder="0.5"
            />
            <Input
              label={`${t('test.temperature')} (${t('test.temperatureUnit')})`}
              hint={t('test.temperatureHint')}
              value={form.temperature}
              onChange={(event) => update('temperature', event.target.value)}
              inputMode="decimal"
              placeholder="28"
            />
            <Select
              label={t('test.h2s')}
              hint={t('test.h2sHint')}
              value={form.h2s}
              onChange={(event) => update('h2s', event.target.value as '' | LabResult)}
            >
              <option value="">{t('test.notTested')}</option>
              <option value="pass">{t(LAB_RESULT_LABEL_KEY.pass)}</option>
              <option value="fail">{t(LAB_RESULT_LABEL_KEY.fail)}</option>
            </Select>
            <Select
              label={t('test.bacteria')}
              hint={t('test.bacteriaHint')}
              value={form.bacteria}
              onChange={(event) => update('bacteria', event.target.value as '' | BacteriaResult)}
            >
              <option value="">{t('test.notTested')}</option>
              <option value="negative">{t(BACTERIA_LABEL_KEY.negative)}</option>
              <option value="positive">{t(BACTERIA_LABEL_KEY.positive)}</option>
              <option value="inconclusive">{t(BACTERIA_LABEL_KEY.inconclusive)}</option>
            </Select>
            <Textarea
              className="sm:col-span-2"
              label={t('test.remarks')}
              hint={`${form.remarks.length}/300`}
              value={form.remarks}
              onChange={(event) => update('remarks', event.target.value)}
              placeholder={t('test.remarksPlaceholder')}
              maxLength={300}
            />
          </div>

          {error && (
            <p className="mt-3 rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger-ink">
              {error}
            </p>
          )}

          <Button
            fullWidth
            className="mt-4"
            loading={saving}
            onClick={() => void submit()}
            icon={<FlaskConical size={17} />}
          >
            {t('test.submit')}
          </Button>
        </Card>

        <div className="space-y-3">
          <Card className="p-4">
            <SectionHeader title={t('test.liveTitle')} />
            <div className="flex items-center gap-2">
              <SourceStatusBadge status={evaluation.status} />
              {evaluation.status === 'safe' ? (
                <CheckCircle2 size={18} className="text-safe" />
              ) : evaluation.status === 'unsafe' ? (
                <AlertTriangle size={18} className="text-danger" />
              ) : (
                <Info size={18} className="text-caution" />
              )}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">{t(liveKey)}</p>

            {evaluation.failed.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {evaluation.failed.map((key) => (
                  <Badge key={key} tone={evaluation.status === 'unsafe' ? 'danger' : 'caution'}>
                    {criteriaLabel(key, t)}
                  </Badge>
                ))}
              </div>
            )}

            <p className="mt-3 rounded-xl bg-canvas px-3 py-2 text-[10px] leading-relaxed text-muted">
              {t('test.thresholds', {
                phMin: thresholds.phMin,
                phMax: thresholds.phMax,
                turbMax: thresholds.turbidityMaxNtu,
                clMin: thresholds.chlorineMinMgL,
                clMax: thresholds.chlorineMaxMgL,
              })}
            </p>
          </Card>

          <Card className="p-4">
            <p className="text-xs font-semibold text-ink">{t('test.sourceLabel')}</p>
            <p className="mt-1 text-sm text-muted">{source.name}</p>
            <p className="mt-0.5 font-mono text-[10px] text-faint">{source.code}</p>
            <Link
              to={sourceDetailPath(role, source.id)}
              className="mt-3 inline-flex text-xs font-semibold text-brand-600 hover:underline"
            >
              {t('source.viewProfile')}
            </Link>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
