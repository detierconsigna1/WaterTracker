import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input, Select } from '@/components/ui/Input';
import { stationsRepo, type StationInput } from '@/data/repositories/stations';
import type { PermitStatus, Purok, RefillingStation, SessionUser, WaterSource } from '@/data/types';
import { PERMIT_STATUSES } from '@/domain/station';
import { useI18n } from '@/i18n';
import { messageForError } from '@/lib/errors';
import { PERMIT_STATUS_LABEL_KEY } from '@/lib/labels';

interface FormState {
  code: string;
  name: string;
  ownerName: string;
  contactNumber: string;
  purokId: string;
  addressLine: string;
  gpsLat: string;
  gpsLng: string;
  permitNo: string;
  permitStatus: PermitStatus;
  permitExpiresOn: string;
  sourceId: string;
  isActive: boolean;
}

function initialForm(station?: RefillingStation | null, purok?: Purok | null): FormState {
  return {
    code: station?.code ?? '',
    name: station?.name ?? '',
    ownerName: station?.ownerName ?? '',
    contactNumber: station?.contactNumber ?? '',
    purokId: station?.purokId ?? purok?.id ?? '',
    addressLine: station?.addressLine ?? '',
    gpsLat: station ? String(station.gpsLat ?? '') : purok ? String(purok.centroidLat) : '',
    gpsLng: station ? String(station.gpsLng ?? '') : purok ? String(purok.centroidLng) : '',
    permitNo: station?.permitNo ?? '',
    permitStatus: station?.permitStatus ?? 'pending',
    permitExpiresOn: station?.permitExpiresOn ?? '',
    sourceId: station?.sourceId ?? '',
    isActive: station?.isActive ?? true,
  };
}

export function StationFormDialog({
  open,
  onClose,
  onSaved,
  station,
  puroks,
  sources,
  user,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  station?: RefillingStation | null;
  puroks: Purok[];
  sources: WaterSource[];
  user: SessionUser;
}) {
  const { t } = useI18n();
  const [form, setForm] = useState<FormState>(() => initialForm(station, puroks[0]));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setForm(initialForm(station, puroks[0]));
      setError(null);
    }
  }, [open, station, puroks]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    setError(null);
  };

  const submit = async () => {
    setSaving(true);
    setError(null);
    try {
      const input: StationInput = {
        code: form.code,
        name: form.name,
        ownerName: form.ownerName,
        contactNumber: form.contactNumber,
        purokId: form.purokId,
        addressLine: form.addressLine,
        gpsLat: form.gpsLat.trim() ? Number(form.gpsLat) : null,
        gpsLng: form.gpsLng.trim() ? Number(form.gpsLng) : null,
        permitNo: form.permitNo,
        permitStatus: form.permitStatus,
        permitExpiresOn: form.permitExpiresOn || null,
        sourceId: form.sourceId || null,
        isActive: form.isActive,
      };
      if (station) await stationsRepo.update(user, station.id, input);
      else await stationsRepo.create(user, input);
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
      title={station ? t('station.editTitle') : t('station.newTitle')}
      description={t('station.formBody')}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            {t('common.cancel')}
          </Button>
          <Button onClick={() => void submit()} loading={saving}>
            {station ? t('common.save') : t('station.create')}
          </Button>
        </>
      }
    >
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={t('station.formName')}
            placeholder={t('station.formNamePlaceholder')}
            value={form.name}
            onChange={(event) => update('name', event.target.value)}
            required
          />
          <Input
            label={t('station.formCode')}
            placeholder={t('station.formCodePlaceholder')}
            value={form.code}
            onChange={(event) => update('code', event.target.value)}
            hint={t('station.formCodeHint')}
            disabled={!!station}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Select
            label={t('station.formPurok')}
            value={form.purokId}
            onChange={(event) => {
              update('purokId', event.target.value);
              const purok = puroks.find((row) => row.id === event.target.value);
              if (purok) {
                update('gpsLat', String(purok.centroidLat));
                update('gpsLng', String(purok.centroidLng));
              }
            }}
            required
          >
            <option value="">{t('station.formPurokPlaceholder')}</option>
            {puroks.map((purok) => (
              <option key={purok.id} value={purok.id}>
                {purok.code} · {purok.name}
              </option>
            ))}
          </Select>
          <Input
            label={t('station.owner')}
            placeholder={t('station.formOwnerPlaceholder')}
            value={form.ownerName}
            onChange={(event) => update('ownerName', event.target.value)}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={t('station.contact')}
            placeholder="0917 000 0000"
            value={form.contactNumber}
            onChange={(event) => update('contactNumber', event.target.value)}
          />
          <Input
            label={t('station.address')}
            placeholder={t('station.formAddressPlaceholder')}
            value={form.addressLine}
            onChange={(event) => update('addressLine', event.target.value)}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={t('station.formLat')}
            inputMode="decimal"
            value={form.gpsLat}
            onChange={(event) => update('gpsLat', event.target.value)}
          />
          <Input
            label={t('station.formLng')}
            inputMode="decimal"
            value={form.gpsLng}
            onChange={(event) => update('gpsLng', event.target.value)}
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={t('station.permitNo')}
            placeholder="RP-2026-0000"
            value={form.permitNo}
            onChange={(event) => update('permitNo', event.target.value)}
          />
          <Select
            label={t('station.permitStatus')}
            value={form.permitStatus}
            onChange={(event) => update('permitStatus', event.target.value as PermitStatus)}
          >
            {PERMIT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {t(PERMIT_STATUS_LABEL_KEY[value])}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            label={t('station.permitExpires')}
            type="date"
            value={form.permitExpiresOn}
            onChange={(event) => update('permitExpiresOn', event.target.value)}
          />
          <Select
            label={t('station.linkedSource')}
            value={form.sourceId}
            onChange={(event) => update('sourceId', event.target.value)}
          >
            <option value="">{t('station.noLinkedSource')}</option>
            {sources.map((source) => (
              <option key={source.id} value={source.id}>
                {source.code} · {source.name}
              </option>
            ))}
          </Select>
        </div>

        <label className="flex min-h-tap cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-canvas px-3 text-sm">
          <input
            type="checkbox"
            checked={form.isActive}
            onChange={(event) => update('isActive', event.target.checked)}
            className="h-4 w-4 accent-brand-500"
          />
          <span>
            <span className="block font-medium">{t('station.formActive')}</span>
            <span className="block text-[11px] text-muted">{t('station.formActiveHint')}</span>
          </span>
        </label>

        {error && <p className="text-xs font-medium text-danger">{error}</p>}
      </div>
    </Dialog>
  );
}
