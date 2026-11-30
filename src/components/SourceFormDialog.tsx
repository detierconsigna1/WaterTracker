import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input, Select } from '@/components/ui/Input';
import { sourcesRepo, type SourceInput } from '@/data/repositories/sources';
import type { Purok, SourceType, WaterSource } from '@/data/types';
import { useI18n } from '@/i18n';
import { messageForError } from '@/lib/errors';
import { SOURCE_TYPE_LABEL_KEY } from '@/lib/labels';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';

const SOURCE_TYPES = Object.keys(SOURCE_TYPE_LABEL_KEY) as SourceType[];

interface FormState {
  name: string;
  type: SourceType;
  purokId: string;
  locationDesc: string;
  gpsLat: string;
  gpsLng: string;
  operatorName: string;
  operatorContact: string;
  isPublic: boolean;
  isActive: boolean;
}

function blankForm(purok?: Purok): FormState {
  return {
    name: '',
    type: 'deep_well',
    purokId: purok?.id ?? '',
    locationDesc: '',
    gpsLat: purok ? String(purok.centroidLat) : '',
    gpsLng: purok ? String(purok.centroidLng) : '',
    operatorName: 'Barangay San Isidro',
    operatorContact: '',
    isPublic: true,
    isActive: true,
  };
}

function fromSource(source: WaterSource): FormState {
  return {
    name: source.name,
    type: source.type,
    purokId: source.purokId,
    locationDesc: source.locationDesc ?? '',
    gpsLat: String(source.gpsLat),
    gpsLng: String(source.gpsLng),
    operatorName: source.operatorName ?? '',
    operatorContact: source.operatorContact ?? '',
    isPublic: source.isPublic,
    isActive: source.isActive,
  };
}

export function SourceFormDialog({
  open,
  source,
  puroks,
  onClose,
  onSaved,
}: {
  open: boolean;
  source: WaterSource | null;
  puroks: Purok[];
  onClose: () => void;
  onSaved: (source: WaterSource) => void;
}) {
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const [form, setForm] = useState<FormState>(() => blankForm(puroks[0]));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setForm(source ? fromSource(source) : blankForm(puroks[0]));
    setError(null);
    // The dialog is re-initialised when it opens or switches to another source.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, source?.id, puroks.length]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const changePurok = (purokId: string) => {
    const purok = puroks.find((item) => item.id === purokId);
    setForm((current) => ({
      ...current,
      purokId,
      ...(source
        ? {}
        : {
            gpsLat: purok ? String(purok.centroidLat) : current.gpsLat,
            gpsLng: purok ? String(purok.centroidLng) : current.gpsLng,
          }),
    }));
  };

  const save = async () => {
    if (!user) return;
    if (!form.name.trim() || !form.purokId) {
      setError(t('source.formRequired'));
      return;
    }
    const gpsLat = Number(form.gpsLat);
    const gpsLng = Number(form.gpsLng);
    if (!Number.isFinite(gpsLat) || !Number.isFinite(gpsLng)) {
      setError(t('source.formCoordsInvalid'));
      return;
    }

    const input: SourceInput = {
      name: form.name,
      type: form.type,
      purokId: form.purokId,
      locationDesc: form.locationDesc,
      gpsLat,
      gpsLng,
      operatorName: form.operatorName,
      operatorContact: form.operatorContact,
      isPublic: form.isPublic,
      isActive: form.isActive,
    };

    setSaving(true);
    setError(null);
    try {
      const saved = source
        ? await sourcesRepo.update(source.id, user, input)
        : await sourcesRepo.create(user, input);
      push(t(source ? 'source.saved' : 'source.created'), 'success');
      onSaved(saved);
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
      title={t(source ? 'source.formTitleEdit' : 'source.formTitleNew')}
      description={t('source.formBody')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button loading={saving} onClick={() => void save()} icon={<Plus size={16} />}>
            {t(source ? 'source.formSave' : 'source.formCreate')}
          </Button>
        </>
      }
    >
      <div className="grid gap-3 sm:grid-cols-2">
        <Input
          className="sm:col-span-2"
          label={t('source.formName')}
          value={form.name}
          onChange={(event) => update('name', event.target.value)}
          placeholder={t('source.formNamePlaceholder')}
          required
        />
        <Select
          label={t('source.formType')}
          value={form.type}
          onChange={(event) => update('type', event.target.value as SourceType)}
        >
          {SOURCE_TYPES.map((type) => (
            <option key={type} value={type}>
              {t(SOURCE_TYPE_LABEL_KEY[type])}
            </option>
          ))}
        </Select>
        <Select
          label={t('source.formPurok')}
          value={form.purokId}
          onChange={(event) => changePurok(event.target.value)}
          disabled={!!source}
          hint={source ? t('source.formCodeHint') : undefined}
          required
        >
          <option value="">{t('source.formPurokPlaceholder')}</option>
          {puroks.map((purok) => (
            <option key={purok.id} value={purok.id}>
              {purok.code} · {purok.name}
            </option>
          ))}
        </Select>
        <Input
          className="sm:col-span-2"
          label={t('source.formLocation')}
          value={form.locationDesc}
          onChange={(event) => update('locationDesc', event.target.value)}
          placeholder={t('source.formLocationPlaceholder')}
        />
        <Input
          label={t('source.formLat')}
          value={form.gpsLat}
          onChange={(event) => update('gpsLat', event.target.value)}
          inputMode="decimal"
          required
        />
        <Input
          label={t('source.formLng')}
          value={form.gpsLng}
          onChange={(event) => update('gpsLng', event.target.value)}
          inputMode="decimal"
          required
        />
        <Input
          label={t('source.formOperator')}
          value={form.operatorName}
          onChange={(event) => update('operatorName', event.target.value)}
        />
        <Input
          label={t('source.formContact')}
          value={form.operatorContact}
          onChange={(event) => update('operatorContact', event.target.value)}
          inputMode="tel"
        />
        <label className="flex items-start gap-2.5 rounded-xl border border-line bg-canvas px-3 py-2.5 sm:col-span-2">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-line text-brand-500 focus:ring-brand-500"
            checked={form.isPublic}
            onChange={(event) => update('isPublic', event.target.checked)}
          />
          <span>
            <span className="block text-sm font-medium">{t('source.formPublic')}</span>
            <span className="mt-0.5 block text-xs text-muted">{t('source.formPublicHint')}</span>
          </span>
        </label>
        <label className="flex items-start gap-2.5 rounded-xl border border-line bg-canvas px-3 py-2.5 sm:col-span-2">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4 rounded border-line text-brand-500 focus:ring-brand-500"
            checked={form.isActive}
            onChange={(event) => update('isActive', event.target.checked)}
          />
          <span>
            <span className="block text-sm font-medium">{t('source.formActive')}</span>
            <span className="mt-0.5 block text-xs text-muted">{t('source.formActiveHint')}</span>
          </span>
        </label>
        {source && (
          <p className="rounded-xl bg-canvas px-3 py-2 font-mono text-[11px] text-muted sm:col-span-2">
            {source.code} · {source.qrToken}
          </p>
        )}
        {error && (
          <p className="rounded-xl bg-danger-soft px-3 py-2 text-xs font-medium text-danger-ink sm:col-span-2">
            {error}
          </p>
        )}
      </div>
    </Dialog>
  );
}
