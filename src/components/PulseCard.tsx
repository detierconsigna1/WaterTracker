import type { ReactNode } from 'react';
import { Activity, Users } from 'lucide-react';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import type { PurokPulse } from '@/data/types';
import { HEAT_META, RATING_META, type HeatLevel } from '@/domain/pulse';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { HEAT_LABEL_KEY, RATING_LABEL_KEY } from '@/lib/labels';
import { pct } from '@/lib/format';

const HEAT_TONE: Record<HeatLevel, BadgeTone> = {
  good: 'safe',
  caution: 'caution',
  problem: 'danger',
  nodata: 'nodata',
};

const COUNTS = [
  { level: 'clear', key: 'clearCount' },
  { level: 'cloudy', key: 'cloudyCount' },
  { level: 'bad_taste_smell', key: 'badCount' },
  { level: 'no_supply', key: 'noSupplyCount' },
] as const;

export function PulseCard({
  pulse,
  footer,
  className,
}: {
  pulse: PurokPulse | null;
  footer?: ReactNode;
  className?: string;
}) {
  const { t } = useI18n();
  if (!pulse) return null;

  const heat = HEAT_META[pulse.heat];
  const reporting = pct(pulse.householdsReporting, pulse.householdsTotal);

  return (
    <div className={cn('wt-card p-4', className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={cn('grid h-9 w-9 shrink-0 place-items-center rounded-xl', heat.soft, heat.text)}>
            <Activity size={18} />
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-base leading-tight">{t('home.pulseTitle')}</h2>
            <p className="truncate text-[11px] text-muted">
              {t('home.pulseSubtitle', { purok: pulse.name })}
            </p>
          </div>
        </div>
        <Badge tone={HEAT_TONE[pulse.heat]} dot className="whitespace-nowrap">
          {t(HEAT_LABEL_KEY[pulse.heat])}
        </Badge>
      </div>

      {pulse.totalRatings === 0 ? (
        <div className="mt-4 rounded-xl bg-canvas px-3 py-4 text-center">
          <p className="text-sm font-semibold">{t('home.noRatings')}</p>
          <p className="mt-0.5 text-xs text-muted">{t('home.beFirst')}</p>
        </div>
      ) : (
        <>
          <div className="mt-3.5 grid grid-cols-4 gap-1.5">
            {COUNTS.map(({ level, key }) => {
              const meta = RATING_META[level];
              const value = pulse[key];
              return (
                <div
                  key={level}
                  className={cn(
                    'rounded-xl px-1 py-2 text-center',
                    value > 0 ? 'bg-canvas' : 'bg-canvas opacity-55',
                  )}
                >
                  <p className="text-base leading-none">{meta.emoji}</p>
                  <p className="mt-1 text-lg font-bold leading-none">{value}</p>
                  <p className="mt-1 truncate text-[9px] font-medium leading-tight text-muted">
                    {t(RATING_LABEL_KEY[level])}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="mt-3">
            <div className="flex items-center justify-between text-[11px] text-muted">
              <span className="inline-flex items-center gap-1">
                <Users size={12} />
                {t('home.reporting', {
                  count: pulse.householdsReporting,
                  total: pulse.householdsTotal,
                })}
              </span>
              <span className="font-semibold text-ink">{reporting}%</span>
            </div>
            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-canvas">
              <div
                className={cn(
                  'h-full rounded-full transition-all',
                  pulse.heat === 'problem'
                    ? 'bg-danger'
                    : pulse.heat === 'caution'
                      ? 'bg-caution'
                      : 'bg-safe',
                )}
                style={{ width: `${Math.max(reporting, 2)}%` }}
              />
            </div>
          </div>
        </>
      )}

      {footer && <div className="mt-3.5">{footer}</div>}
    </div>
  );
}
