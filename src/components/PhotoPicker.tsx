import { useId, useRef, useState } from 'react';
import { ImagePlus, Loader2, RefreshCw, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { compressImage } from '@/lib/image';

export function PhotoPicker({
  value,
  onChange,
  label,
  hint,
  error,
  className,
}: {
  value: string | null;
  onChange: (value: string | null) => void;
  label?: string;
  hint?: string;
  error?: string | null;
  className?: string;
}) {
  const { t } = useI18n();
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const pick = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setLocalError(null);
    try {
      onChange(await compressImage(file));
    } catch {
      setLocalError(t('report.photoError'));
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const shownError = error ?? localError;

  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="wt-label">
          {label}
        </label>
      )}
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept="image/*"
        capture="environment"
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => void pick(event.target.files?.[0])}
      />

      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-line bg-canvas">
          <img
            src={value}
            alt={label ?? t('report.photoTitle')}
            className="h-44 w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-overlay p-2">
            <Button
              type="button"
              variant="secondary"
              className="min-h-9 px-3 text-xs"
              icon={<RefreshCw size={14} />}
              onClick={() => inputRef.current?.click()}
              loading={busy}
            >
              {t('report.photoChange')}
            </Button>
            <button
              type="button"
              aria-label={t('report.photoRemove')}
              onClick={() => onChange(null)}
              className="grid h-9 w-9 place-items-center rounded-full bg-surface text-danger shadow-soft"
            >
              <X size={17} />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={busy}
          className={cn(
            'flex min-h-24 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line bg-canvas px-4 text-sm font-semibold text-brand-600 transition hover:border-brand-300 hover:bg-brand-50/40 disabled:opacity-60 dark:hover:bg-brand-900/20',
          )}
        >
          {busy ? <Loader2 size={19} className="animate-spin" /> : <ImagePlus size={19} />}
          {busy ? t('common.loading') : t('report.photoChoose')}
        </button>
      )}

      {shownError ? (
        <p className="mt-1.5 text-xs font-medium text-danger">{shownError}</p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-faint">{hint}</p>
      ) : null}
    </div>
  );
}
