import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { healthRepo, type IllnessInput } from '@/data/repositories/health';
import type {
  AgeGroup,
  IllnessCase,
  IllnessType,
  Purok,
  SessionUser,
  SexAtBirth,
} from '@/data/types';
import { mondayOf } from '@/domain/risk';
import { useI18n } from '@/i18n';
import { messageForError } from '@/lib/errors';
import { todayIso } from '@/lib/format';
import {
  AGE_GROUP_LABEL_KEY,
  ILLNESS_LABEL_KEY,
  ILLNESS_SOURCE_LABEL_KEY,
  SEX_LABEL_KEY,
} from '@/lib/labels';
import { useToast } from '@/providers/ToastProvider';

const ILLNESSES = Object.keys(ILLNESS_LABEL_KEY) as IllnessType[];
const AGES = Object.keys(AGE_GROUP_LABEL_KEY) as AgeGroup[];
const SEXES = Object.keys(SEX_LABEL_KEY) as SexAtBirth[];
const SOURCES = Object.keys(ILLNESS_SOURCE_LABEL_KEY) as IllnessCase['source'][];

interface FormState {
  purokId: string;
  illness: IllnessType;
  ageGroup: AgeGroup;
  sex: SexAtBirth;
  onsetWeek: string;
  caseCount: string;
  source: IllnessCase['source'];
  isConfirmed: boolean;
  notes: string;
}

function initialForm(puroks: Purok[], defaultPurokId?: string | null): FormState {
  return {
    purokId: defaultPurokId ?? puroks[0]?.id ?? '',
    illness: 'diarrhea',
    ageGroup: '18_59',
    sex: 'unknown',
    onsetWeek: mondayOf(todayIso()),
    caseCount: '1',
    source: 'bhw',
    isConfirmed: true,
    notes: '',
  };
}

export function IllnessFormDialog({
  open,
  onClose,
  onSaved,
  user,
  puroks,
  defaultPurokId,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  user: SessionUser;
  puroks: Purok[];
  defaultPurokId?: string | null;
}) {
  const { t } = useI18n();
  const { push } = useToast();
  const [form, setForm] = useState<FormState>(() => initialForm(puroks, defaultPurokId));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(initialForm(puroks, defaultPurokId));
      setError(null);
    }
  }, [open, puroks, defaultPurokId]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      const input: IllnessInput = {
        purokId: form.purokId || null,
        illness: form.illness,
        ageGroup: form.ageGroup,
        sex: form.sex,
        onsetWeek: form.onsetWeek,
        caseCount: Number(form.caseCount),
        source: form.source,
        isConfirmed: form.isConfirmed,
        notes: form.notes,
      };
      await healthRepo.logIllness(user, input);
      push(t('health.logSaved'), 'success');
      onSaved();
      onClose();
    } catch (cause) {
      setError(messageForError(cause, t));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={t('health.logTitle')}
      description={t('health.logBody')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            {t('common.cancel')}
          </Button>
          <Button onClick={() => void submit()} loading={saving}>
            {t('health.saveCase')}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        {user.role === 'admin' ? (
          <Select
            label={t('health.formPurok')}
            value={form.purokId}
            onChange={(event) => update('purokId', event.target.value)}
            required
          >
            {puroks.map((purok) => (
              <option key={purok.id} value={purok.id}>
                {purok.name}
              </option>
            ))}
          </Select>
        ) : (
          <div className="rounded-xl border border-line bg-canvas px-3.5 py-2.5">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
              {t('health.formPurok')}
            </p>
            <p className="mt-0.5 text-sm font-semibold">
              {puroks[0]?.name ?? t('health.myPurok')}
            </p>
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label={t('health.formIllness')}
            value={form.illness}
            onChange={(event) => update('illness', event.target.value as IllnessType)}
          >
            {ILLNESSES.map((value) => (
              <option key={value} value={value}>
                {t(ILLNESS_LABEL_KEY[value])}
              </option>
            ))}
          </Select>
          <Select
            label={t('health.formAge')}
            value={form.ageGroup}
            onChange={(event) => update('ageGroup', event.target.value as AgeGroup)}
          >
            {AGES.map((value) => (
              <option key={value} value={value}>
                {t(AGE_GROUP_LABEL_KEY[value])}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label={t('health.formSex')}
            value={form.sex}
            onChange={(event) => update('sex', event.target.value as SexAtBirth)}
          >
            {SEXES.map((value) => (
              <option key={value} value={value}>
                {t(SEX_LABEL_KEY[value])}
              </option>
            ))}
          </Select>
          <Input
            label={t('health.formCount')}
            type="number"
            min={1}
            max={500}
            value={form.caseCount}
            onChange={(event) => update('caseCount', event.target.value)}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={t('health.formWeek')}
            type="date"
            max={mondayOf(todayIso())}
            value={form.onsetWeek}
            onChange={(event) => update('onsetWeek', event.target.value)}
          />
          <Select
            label={t('health.formSource')}
            value={form.source}
            onChange={(event) =>
              update('source', event.target.value as IllnessCase['source'])
            }
          >
            {SOURCES.map((value) => (
              <option key={value} value={value}>
                {t(ILLNESS_SOURCE_LABEL_KEY[value])}
              </option>
            ))}
          </Select>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-line bg-canvas px-3 py-2.5">
          <input
            type="checkbox"
            checked={form.isConfirmed}
            onChange={(event) => update('isConfirmed', event.target.checked)}
            className="mt-0.5 h-4 w-4 accent-brand-500"
          />
          <span className="min-w-0">
            <span className="block text-xs font-semibold">{t('health.formConfirmed')}</span>
            <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">
              {t('health.formConfirmedHint')}
            </span>
          </span>
        </label>

        <Textarea
          label={t('health.formNotes')}
          placeholder={t('health.formNotesPlaceholder')}
          maxLength={280}
          value={form.notes}
          onChange={(event) => update('notes', event.target.value)}
        />

        <div className="flex items-start gap-2 rounded-xl bg-canvas px-3 py-2.5 text-[11px] leading-relaxed text-muted">
          <ShieldCheck size={15} className="mt-0.5 shrink-0 text-safe" />
          <span>{t('health.formHint')}</span>
        </div>

        {error && <p className="text-xs font-medium text-danger">{error}</p>}
      </div>
    </Dialog>
  );
}
