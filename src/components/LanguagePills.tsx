import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';

export function LanguagePills({
  full = false,
  inverse = false,
  className,
}: {
  full?: boolean;
  inverse?: boolean;
  className?: string;
}) {
  const { language, setLanguage, options } = useI18n();

  return (
    <div
      role="group"
      aria-label="Language"
      className={cn(
        'inline-flex rounded-full border p-0.5',
        inverse ? 'border-white/25 bg-white/10' : 'border-line bg-surface',
        className,
      )}
    >
      {options.map((option) => {
        const active = option.value === language;
        return (
          <button
            key={option.value}
            type="button"
            onClick={() => setLanguage(option.value)}
            aria-pressed={active}
            className={cn(
              'min-h-[32px] rounded-full px-2.5 text-[11px] font-semibold transition',
              full ? 'px-3' : 'uppercase',
              active
                ? inverse
                  ? 'bg-white text-brand-700 shadow-sm'
                  : 'bg-brand-500 text-white shadow-sm'
                : inverse
                  ? 'text-white/70 hover:text-white'
                  : 'text-muted hover:text-ink',
            )}
          >
            {full ? option.native : option.value}
          </button>
        );
      })}
    </div>
  );
}
