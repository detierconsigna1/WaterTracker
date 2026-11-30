import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Droplets, Map as MapIcon } from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { PurokHeatMap } from '@/components/PurokHeatMap';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { puroksRepo } from '@/data/repositories/puroks';
import { allPurokPulses } from '@/data/repositories/stats';
import type { HeatLevel } from '@/data/types';
import { HEAT_META } from '@/domain/pulse';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { formatLongDate, relativeTime } from '@/lib/format';
import { HEAT_LABEL_KEY } from '@/lib/labels';
import { useAuth } from '@/providers/AuthProvider';
import { homePathFor, paths } from '@/routes/paths';

const HEAT_TONE: Record<HeatLevel, BadgeTone> = {
  good: 'safe',
  caution: 'caution',
  problem: 'danger',
  nodata: 'nodata',
};

const HEAT_LEVELS: HeatLevel[] = ['good', 'caution', 'problem', 'nodata'];

export function PurokMapScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const [params] = useSearchParams();
  const queryPurok = params.get('purok');
  const [selectedId, setSelectedId] = useState<string | null>(queryPurok);

  useEffect(() => {
    if (queryPurok) setSelectedId(queryPurok);
  }, [queryPurok]);

  const state = useAsync(async () => {
    const [pulses, puroks] = await Promise.all([allPurokPulses(), puroksRepo.list()]);
    return { pulses, puroks };
  }, []);

  const data = state.data;
  const Shell = user?.role === 'admin' ? AdminShell : MobileShell;

  // Focus a resident or BHW on their own purok. Admins start with the whole
  // barangay in view so they can compare all five puroks.
  useEffect(() => {
    if (!data || selectedId || user?.role === 'admin') return;
    const mine = data.pulses.find((pulse) => pulse.purokId === user?.purokId);
    if (mine) setSelectedId(mine.purokId);
  }, [data, selectedId, user?.purokId, user?.role]);

  return (
    <Shell>
      {user?.role !== 'admin' && (
        <Link
          to={homePathFor(user?.role ?? 'resident')}
          className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"
        >
          <ArrowLeft size={14} />
          {t('common.back')}
        </Link>
      )}

      {state.loading && <LoadingBlock label={t('map.loading')} rows={4} />}

      {state.error && (
        <Card className="p-4">
          <p className="text-sm font-medium text-danger">{state.error}</p>
          <Button variant="secondary" className="mt-3" onClick={state.reload}>
            {t('common.retry')}
          </Button>
        </Card>
      )}

      {data && (
        <>
          <header className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-faint">{formatLongDate()}</p>
              <h1 className="mt-0.5 text-2xl leading-tight">{t('map.title')}</h1>
              <p className="mt-1 text-sm text-muted">{t('map.subtitle')}</p>
            </div>
            {user?.role === 'resident' && (
              <div className="flex flex-wrap gap-2">
                <Link to={paths.residentPulse} className="wt-btn-secondary">
                  <MapIcon size={16} />
                  {t('map.viewPulse')}
                </Link>
                <Link to={paths.residentRate} className="wt-btn-primary">
                  <Droplets size={16} />
                  {t('map.rate')}
                </Link>
              </div>
            )}
          </header>

          <Card className="mb-3 flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
            <span className="text-[10px] font-semibold uppercase tracking-wide text-faint">
              {t('map.legend')}
            </span>
            {HEAT_LEVELS.map((level) => (
              <span key={level} className="inline-flex items-center gap-1.5 text-[10px] text-muted">
                <span className={cn('h-2.5 w-2.5 rounded-full', HEAT_META[level].dot)} />
                {t(HEAT_LABEL_KEY[level])}
              </span>
            ))}
          </Card>

          {data.pulses.length === 0 ? (
            <Card>
              <EmptyState icon={<MapIcon size={22} />} title={t('map.noData')} />
            </Card>
          ) : (
            <PurokHeatMap
              pulses={data.pulses}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          )}

          <section className="mt-4">
            <SectionHeader
              title={t('map.listTitle')}
              subtitle={t('map.tap')}
              action={<MapIcon size={17} className="text-brand-500" />}
            />
            <div className="grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
              {data.pulses.map((pulse) => {
                const selected = selectedId === pulse.purokId;
                return (
                  <button
                    key={pulse.purokId}
                    type="button"
                    onClick={() => setSelectedId(pulse.purokId)}
                    className={cn(
                      'wt-card w-full p-3.5 text-left transition hover:border-brand-200',
                      selected && 'border-brand-400 ring-2 ring-brand-500/20',
                    )}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[10px] font-semibold uppercase tracking-wide text-faint">
                            {pulse.code}
                          </span>
                          {pulse.purokId === user?.purokId && user?.role !== 'admin' && (
                            <Badge tone="brand">{t('map.myPurok')}</Badge>
                          )}
                          {selected && <Badge tone="neutral">{t('map.selected')}</Badge>}
                        </div>
                        <p className="mt-0.5 truncate text-sm font-semibold">{pulse.name}</p>
                      </div>
                      <Badge tone={HEAT_TONE[pulse.heat]} dot>
                        {t(HEAT_LABEL_KEY[pulse.heat])}
                      </Badge>
                    </div>

                    <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted">
                      <span>
                        {t('map.reporting', {
                          reporting: pulse.householdsReporting,
                          total: pulse.householdsTotal,
                        })}
                      </span>
                      <span className="shrink-0 font-semibold text-ink">
                        {t('map.ratings', { count: pulse.totalRatings })}
                      </span>
                    </div>

                    <div className="mt-2 flex gap-1">
                      {[
                        ['bg-safe', pulse.clearCount],
                        ['bg-caution', pulse.cloudyCount],
                        ['bg-caution/60', pulse.badCount],
                        ['bg-danger', pulse.noSupplyCount],
                      ].map(([color, value], index) => (
                        <span
                          key={index}
                          className={cn(
                            'h-1.5 flex-1 rounded-full',
                            (value as number) > 0 ? (color as string) : 'bg-line',
                          )}
                        />
                      ))}
                    </div>

                    <p className="mt-2 text-[10px] text-faint">
                      {pulse.lastRatingAt
                        ? t('map.lastUpdated', { time: relativeTime(pulse.lastRatingAt) })
                        : t('map.noData')}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        </>
      )}
    </Shell>
  );
}
