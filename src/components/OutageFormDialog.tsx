import { useEffect, useState } from 'react';
import { CalendarClock, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input, Select, Textarea } from '@/components/ui/Input';
import { outagesRepo, type OutageInput } from '@/data/repositories/outages';
import type { Outage, OutageStatus, OutageType, Purok, SessionUser } from '@/data/types';
import { useI18n } from '@/i18n';
import { messageForError } from '@/lib/errors';
import { OUTAGE_LABEL_KEY, OUTAGE_TYPE_LABEL_KEY } from '@/lib/labels';

const TYPES = Object.keys(OUTAGE_TYPE_LABEL_KEY) as OutageType[];
const STATUSES = Object.keys(OUTAGE_LABEL_KEY) as OutageStatus[];

interface FormState {
  title: string;
  type: OutageType;
  status: OutageStatus;
  reason: string;
  affectedAreas: string;
  affectedPurokIds: string[];
  startsAt: string;
  etaAt: string;
}

function toLocalInput(iso: string | null | undefined): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const offset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - offset).toISOString().slice(0, 16);
}

function fromLocalInput(value: string): string {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString();
}

function initialForm(outage?: Outage | null): FormState {
  if (outage) {
    return {
      title: outage.title,
      type: outage.type,
      status: outage.status,
      reason: outage.reason ?? '',
      affectedAreas: outage.affectedAreas ?? '',
      affectedPurokIds: outage.affectedPurokIds,
      startsAt: toLocalInput(outage.startsAt),
      etaAt: toLocalInput(outage.etaAt),
    };
  }
  const now = new Date();
  now.setMinutes(0, 0, 0);
  const eta = new Date(now.getTime() + 4 * 3_600_000);
  return {
    title: '',
    type: 'unscheduled',
    status: 'ongoing',
    reason: '',
    affectedAreas: '',
    affectedPurokIds: [],
    startsAt: toLocalInput(now.toISOString()),
    etaAt: toLocalInput(eta.toISOString()),
  };
}

export function OutageFormDialog({
  open,
  onClose,
  onSaved,
  outage,
  puroks,
  user,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  outage?: Outage | null;
  puroks: Purok[];
  user: SessionUser;
}) {
  const { t } = useI18n();
  const [form, setForm] = useState<FormState>(() => initialForm(outage));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(initialForm(outage));
      setError(null);
    }
  }, [open, outage]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const togglePurok = (purokId: string) => {
    setForm((current) => ({
      ...current,
      affectedPurokIds: current.affectedPurokIds.includes(purokId)
        ? current.affectedPurokIds.filter((id) => id !== purokId)
        : [...current.affectedPurokIds, purokId],
    }));
    setError(null);
  };

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      const input: OutageInput = {
        title: form.title,
        type: form.type,
        status: form.status,
        reason: form.reason,
        affectedAreas: form.affectedAreas,
        affectedPurokIds: form.affectedPurokIds,
        startsAt: fromLocalInput(form.startsAt),
        etaAt: form.etaAt ? fromLocalInput(form.etaAt) : null,
      };
      if (outage) await outagesRepo.update(user, outage.id, input);
      else await outagesRepo.create(user, input);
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
      title={outage ? t('outage.editTitle') : t('outage.newTitle')}
      description={t('outage.formBody')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            {t('common.cancel')}
          </Button>
          <Button onClick={() => void submit()} loading={saving}>
            {outage ? t('common.save') : t('outage.post')}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <Input
          label={t('outage.formTitle')}
          placeholder={t('outage.formTitlePlaceholder')}
          value={form.title}
          onChange={(event) => update('title', event.target.value)}
          error={error && !form.title.trim() ? error : null}
          required
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label={t('outage.type')}
            value={form.type}
            onChange={(event) => update('type', event.target.value as OutageType)}
          >
            {TYPES.map((value) => (
              <option key={value} value={value}>
                {t(OUTAGE_TYPE_LABEL_KEY[value])}
              </option>
            ))}
          </Select>
          <Select
            label={t('outage.statusLabel')}
            value={form.status}
            onChange={(event) => update('status', event.target.value as OutageStatus)}
          >
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {t(OUTAGE_LABEL_KEY[value])}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={t('outage.startsAt')}
            type="datetime-local"
            value={form.startsAt}
            onChange={(event) => update('startsAt', event.target.value)}
          />
          <Input
            label={t('outage.etaAt')}
            type="datetime-local"
            value={form.etaAt}
            onChange={(event) => update('etaAt', event.target.value)}
          />
        </div>

        <div>
          <p className="wt-label inline-flex items-center gap-1.5">
            <MapPin size={13} />
            {t('outage.affectedPuroks')}
          </p>
          <div className="grid grid-cols-2 gap-2">
            {puroks.map((purok) => {
              const checked = form.affectedPurokIds.includes(purok.id);
              return (
                <label
                  key={purok.id}
                  className={`flex min-h-tap cursor-pointer items-center gap-2 rounded-xl border px-3 text-xs font-medium transition ${
                    checked
                      ? 'border-brand-300 bg-brand-50 text-brand-700 dark:bg-brand-900/30 dark:text-brand-100'
                      : 'border-line bg-surface text-muted'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => togglePurok(purok.id)}
                    className="h-4 w-4 accent-brand-500"
                  />
                  <span className="truncate">{purok.code} · {purok.name}</span>
                </label>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-faint">{t('outage.affectedPuroksHint')}</p>
        </div>

        <Input
          label={t('outage.affectedAreas')}
          placeholder={t('outage.affectedAreasPlaceholder')}
          value={form.affectedAreas}
          onChange={(event) => update('affectedAreas', event.target.value)}
        />

        <Textarea
          label={t('outage.reason')}
          placeholder={t('outage.reasonPlaceholder')}
          value={form.reason}
          onChange={(event) => update('reason', event.target.value)}
        />

        <div className="flex items-start gap-2 rounded-xl bg-canvas px-3 py-2.5 text-[11px] leading-relaxed text-muted">
          <CalendarClock size={15} className="mt-0.5 shrink-0 text-brand-500" />
          <span>{t('outage.formHint')}</span>
        </div>

        {error && form.title.trim() && (
          <p className="text-xs font-medium text-danger">{error}</p>
        )}
      </div>
    </Dialog>
  );
}
