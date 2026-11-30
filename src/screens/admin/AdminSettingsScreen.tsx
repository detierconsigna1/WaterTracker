import { useEffect, useState } from 'react';
import {
  BellRing,
  Droplets,
  Info,
  MessageSquare,
  Save,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, Divider, SectionHeader } from '@/components/ui/Card';
import { LoadingBlock } from '@/components/ui/Feedback';
import { Input } from '@/components/ui/Input';
import { settingsRepo } from '@/data/repositories/settings';
import { useAsync } from '@/hooks/useAsync';
import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/cn';
import { APP } from '@/lib/env';
import { messageForError } from '@/lib/errors';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';

interface NumberField {
  key: string;
  labelKey: TranslationKey;
  integer?: boolean;
}

const WATER_FIELDS: NumberField[] = [
  { key: 'thresholds.ph_min', labelKey: 'settings.phMin' },
  { key: 'thresholds.ph_max', labelKey: 'settings.phMax' },
  { key: 'thresholds.turbidity_max_ntu', labelKey: 'settings.turbidityMax' },
  { key: 'thresholds.chlorine_min_mg_l', labelKey: 'settings.chlorineMin' },
  { key: 'thresholds.chlorine_max_mg_l', labelKey: 'settings.chlorineMax' },
];

const OPS_FIELDS: NumberField[] = [
  { key: 'tests.due_days', labelKey: 'settings.testsDue', integer: true },
  { key: 'inspections.due_days', labelKey: 'settings.inspectionsDue', integer: true },
  { key: 'sanitation.desludge_interval_years', labelKey: 'settings.desludgeYears', integer: true },
  { key: 'incidents.auto_resolve_days', labelKey: 'settings.autoResolveDays', integer: true },
  { key: 'outage.eta_bump_confirmations', labelKey: 'settings.etaBump', integer: true },
  { key: 'pulse.cluster_threshold', labelKey: 'settings.clusterThreshold', integer: true },
  { key: 'pulse.cluster_window_hours', labelKey: 'settings.clusterWindow', integer: true },
];

const PRIVACY_FIELDS: NumberField[] = [
  { key: 'privacy.retention_days', labelKey: 'settings.retention', integer: true },
];

const ALL_NUMERIC = [...WATER_FIELDS, ...OPS_FIELDS, ...PRIVACY_FIELDS];

function NumberGrid({
  fields,
  values,
  errors,
  onChange,
}: {
  fields: NumberField[];
  values: Record<string, string>;
  errors: Record<string, string>;
  onChange: (key: string, value: string) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {fields.map((field) => (
        <Input
          key={field.key}
          type="number"
          inputMode={field.integer ? 'numeric' : 'decimal'}
          step={field.integer ? 1 : 'any'}
          min={0}
          label={t(field.labelKey)}
          value={values[field.key] ?? ''}
          error={errors[field.key]}
          onChange={(event) => onChange(field.key, event.target.value)}
        />
      ))}
    </div>
  );
}

export function AdminSettingsScreen() {
  const { user: admin } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();

  const state = useAsync(() => settingsRepo.list(true), []);
  const [form, setForm] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!state.data || ready) return;
    const next: Record<string, string> = {};
    state.data.forEach((row) => {
      next[row.key] = String(row.value ?? '');
    });
    setForm(next);
    setReady(true);
  }, [state.data, ready]);

  const setValue = (key: string, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  };

  const validate = (): Record<string, string> => {
    const next: Record<string, string> = {};
    ALL_NUMERIC.forEach((field) => {
      const value = Number(form[field.key]);
      if (!Number.isFinite(value) || value <= 0) {
        next[field.key] = t('settings.positive');
      }
    });

    if (
      !next['thresholds.ph_min'] &&
      !next['thresholds.ph_max'] &&
      Number(form['thresholds.ph_min']) >= Number(form['thresholds.ph_max'])
    ) {
      next['thresholds.ph_max'] = t('settings.phRange');
    }
    if (
      !next['thresholds.chlorine_min_mg_l'] &&
      !next['thresholds.chlorine_max_mg_l'] &&
      Number(form['thresholds.chlorine_min_mg_l']) >= Number(form['thresholds.chlorine_max_mg_l'])
    ) {
      next['thresholds.chlorine_max_mg_l'] = t('settings.chlorineRange');
    }

    const hotline = (form['notifications.sms_number'] ?? '').replace(/\D/g, '');
    if (hotline.length < 7) next['notifications.sms_number'] = t('settings.smsNumberInvalid');

    return next;
  };

  const save = async () => {
    const found = validate();
    setErrors(found);
    if (Object.keys(found).length > 0) {
      push(t('settings.invalid'), 'error');
      return;
    }

    setSaving(true);
    try {
      for (const field of ALL_NUMERIC) {
        const raw = Number(form[field.key]);
        await settingsRepo.update(field.key, field.integer ? Math.round(raw) : raw, admin?.id);
      }
      await settingsRepo.update(
        'advisories.sms_fallback',
        form['advisories.sms_fallback'] === 'true',
        admin?.id,
      );
      await settingsRepo.update(
        'notifications.sms_number',
        (form['notifications.sms_number'] ?? '').trim(),
        admin?.id,
      );
      settingsRepo.invalidate();
      push(t('settings.saved'), 'success');
      state.reload();
    } catch (cause) {
      push(messageForError(cause, t), 'error');
    } finally {
      setSaving(false);
    }
  };

  const smsFallback = form['advisories.sms_fallback'] === 'true';

  return (
    <AdminShell>
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight">{t('settings.title')}</h1>
          <p className="mt-1 text-sm text-muted">{t('settings.subtitle')}</p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
          <SlidersHorizontal size={21} />
        </span>
      </header>

      {state.loading && <LoadingBlock label={t('common.loading')} rows={4} />}

      {state.error && (
        <Card className="p-4">
          <p className="text-sm font-medium text-danger">{state.error}</p>
          <Button variant="secondary" className="mt-3" onClick={state.reload}>
            {t('common.retry')}
          </Button>
        </Card>
      )}

      {!state.loading && !state.error && (
        <div className="space-y-4">
          <Card className="p-4">
            <SectionHeader title={t('settings.generalTitle')} />
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('settings.barangayName')}
                </dt>
                <dd className="mt-0.5 text-sm font-medium">{APP.barangayName}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('settings.city')}
                </dt>
                <dd className="mt-0.5 text-sm font-medium">{APP.barangayCity}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('settings.dataMode')}
                </dt>
                <dd className="mt-0.5">
                  <Badge tone={APP.dataMode === 'demo' ? 'caution' : 'safe'}>
                    {APP.dataMode === 'demo' ? t('common.demoMode') : 'Supabase'}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                  {t('settings.version')}
                </dt>
                <dd className="mt-0.5 text-sm font-medium">{APP.version}</dd>
              </div>
            </dl>
          </Card>

          <Card className="p-4">
            <SectionHeader title={t('settings.waterTitle')} subtitle={t('settings.waterBody')} />
            <NumberGrid fields={WATER_FIELDS} values={form} errors={errors} onChange={setValue} />
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-canvas px-3 py-2 text-[10px] leading-relaxed text-muted">
              <Droplets size={14} className="mt-0.5 shrink-0 text-brand-500" />
              <span>{t('test.thresholds', {
                phMin: form['thresholds.ph_min'] ?? '—',
                phMax: form['thresholds.ph_max'] ?? '—',
                turbMax: form['thresholds.turbidity_max_ntu'] ?? '—',
                clMin: form['thresholds.chlorine_min_mg_l'] ?? '—',
                clMax: form['thresholds.chlorine_max_mg_l'] ?? '—',
              })}</span>
            </div>
          </Card>

          <Card className="p-4">
            <SectionHeader title={t('settings.opsTitle')} subtitle={t('settings.opsBody')} />
            <NumberGrid fields={OPS_FIELDS} values={form} errors={errors} onChange={setValue} />
          </Card>

          <Card className="p-4">
            <SectionHeader title={t('settings.notifyTitle')} subtitle={t('settings.notifyBody')} />
            <div className="flex items-center justify-between gap-4 rounded-xl border border-line bg-canvas px-3.5 py-3">
              <div className="flex min-w-0 items-start gap-2.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
                  <BellRing size={17} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold">{t('settings.smsFallback')}</p>
                  <p className="mt-0.5 text-[11px] leading-snug text-muted">
                    {t('settings.smsFallbackHint')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={smsFallback}
                aria-label={t('settings.smsFallback')}
                onClick={() => setValue('advisories.sms_fallback', smsFallback ? 'false' : 'true')}
                className={cn(
                  'relative h-6 w-11 shrink-0 rounded-full transition',
                  smsFallback ? 'bg-brand-500' : 'bg-line',
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
                    smsFallback ? 'left-[22px]' : 'left-0.5',
                  )}
                />
              </button>
            </div>

            <div className="mt-3">
              <Input
                label={t('settings.smsNumber')}
                hint={t('settings.smsNumberHint')}
                error={errors['notifications.sms_number']}
                value={form['notifications.sms_number'] ?? ''}
                onChange={(event) => setValue('notifications.sms_number', event.target.value)}
                icon={<MessageSquare size={15} />}
              />
            </div>
          </Card>

          <Card className="p-4">
            <SectionHeader title={t('settings.privacyTitle')} subtitle={t('settings.retentionHint')} />
            <NumberGrid fields={PRIVACY_FIELDS} values={form} errors={errors} onChange={setValue} />
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-canvas px-3 py-2 text-[10px] leading-relaxed text-muted">
              <ShieldCheck size={14} className="mt-0.5 shrink-0 text-safe" />
              <span>{t('profile.privacyBody')}</span>
            </div>
          </Card>

          <Card className="flex items-start gap-2 p-3.5 text-[10px] leading-relaxed text-muted">
            <Info size={14} className="mt-0.5 shrink-0 text-brand-500" />
            <span>{t('settings.demoNote')}</span>
          </Card>

          <Divider />

          <Button
            fullWidth
            className="min-h-12"
            loading={saving}
            onClick={() => void save()}
            icon={<Save size={17} />}
          >
            {t('settings.save')}
          </Button>
        </div>
      )}
    </AdminShell>
  );
}
