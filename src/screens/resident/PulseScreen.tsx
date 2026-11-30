import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Droplets,
  Info,
  Map,
  MessageSquare,
  TrendingUp,
} from 'lucide-react';
import { MobileShell } from '@/components/layout/MobileShell';
import { PulseCard } from '@/components/PulseCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { puroksRepo } from '@/data/repositories/puroks';
import { ratingsRepo } from '@/data/repositories/ratings';
import { pulseForPurok } from '@/data/repositories/stats';
import type { RatingLevel } from '@/data/types';
import { RATING_META } from '@/domain/pulse';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { formatLongDate, formatShortDate, relativeTime } from '@/lib/format';
import { RATING_LABEL_KEY } from '@/lib/labels';
import { useAuth } from '@/providers/AuthProvider';
import { paths } from '@/routes/paths';

const TREND_LEGEND: Array<{ level: RatingLevel; color: string }> = [
  { level: 'clear', color: 'bg-safe' },
  { level: 'cloudy', color: 'bg-caution' },
  { level: 'bad_taste_smell', color: 'bg-caution/60' },
  { level: 'no_supply', color: 'bg-danger' },
];

export function PulseScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const state = useAsync(async () => {
    if (!user) throw new Error('Not signed in');
    const purok = user.purokId ? await puroksRepo.get(user.purokId) : null;
    if (!purok) return { purok: null, pulse: null, myRating: null, trend: [], recent: [] };
    const [pulse, myRating, trend, recent] = await Promise.all([
      pulseForPurok(purok),
      ratingsRepo.todayForUser(user.id),
      ratingsRepo.trendForPurok(purok.id, 14),
      ratingsRepo.recentForPurok(purok.id, 8),
    ]);
    return { purok, pulse, myRating: myRating[0] ?? null, trend, recent };
  }, [user?.id, user?.purokId]);

  const data = state.data;
  const maxTotal = Math.max(1, ...(data?.trend.map((point) => point.total) ?? [1]));

  return (
    <MobileShell>
      <Link
        to={paths.resident}
        className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft size={14} />
        {t('common.back')}
      </Link>

      {state.loading && <LoadingBlock label={t('common.loading')} rows={4} />}

      {state.error && (
        <Card className="p-4">
          <p className="text-sm font-medium text-danger">{state.error}</p>
          <Button variant="secondary" className="mt-3" onClick={state.reload}>
            {t('common.retry')}
          </Button>
        </Card>
      )}

      {data && !data.purok && (
        <Card>
          <EmptyState icon={<Droplets size={22} />} title={t('pulse.noPurok')} />
        </Card>
      )}

      {data?.purok && data.pulse && (
        <>
          <header className="mb-4">
            <p className="text-xs font-medium text-faint">{formatLongDate()}</p>
            <h1 className="mt-0.5 text-2xl leading-tight">{t('pulse.title')}</h1>
            <p className="mt-1 text-sm text-muted">
              {t('pulse.subtitle', { purok: data.purok.code })}
            </p>
          </header>

          <PulseCard
            pulse={data.pulse}
            footer={
              data.myRating ? (
                <div className="flex items-center gap-2 rounded-xl bg-safe-soft px-3 py-2.5 text-sm font-medium text-safe-ink dark:bg-safe/15 dark:text-safe">
                  <CheckCircle2 size={17} />
                  <span>
                    {t('pulse.rated')} · {t(RATING_LABEL_KEY[data.myRating.level])}
                  </span>
                </div>
              ) : (
                <Link to={paths.residentRate} className="wt-btn-primary w-full">
                  <Droplets size={18} />
                  {t('pulse.rate')}
                </Link>
              )
            }
          />

          <Link
            to={paths.residentMap}
            className="mt-2.5 flex items-center justify-between rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-semibold text-brand-600 transition hover:border-brand-200 hover:bg-brand-50/40 dark:hover:bg-brand-900/20"
          >
            <span className="inline-flex items-center gap-2">
              <Map size={15} />
              {t('pulse.viewMap')}
            </span>
            <span aria-hidden="true">→</span>
          </Link>

          <Card className="mt-4 p-4">
            <SectionHeader
              title={t('pulse.trend')}
              subtitle={t('pulse.trendSubtitle')}
              action={<TrendingUp size={17} className="text-brand-500" />}
            />
            <div className="mt-4 flex h-28 items-end gap-1.5" aria-label={t('pulse.trend')}>
              {data.trend.map((point, index) => {
                const height = point.total
                  ? Math.max(8, Math.round((point.total / maxTotal) * 100))
                  : 4;
                const segments: Array<{ count: number; color: string }> = [
                  { count: point.clear, color: 'bg-safe' },
                  { count: point.cloudy, color: 'bg-caution' },
                  { count: point.bad, color: 'bg-caution/60' },
                  { count: point.none, color: 'bg-danger' },
                ];
                return (
                  <div
                    key={point.date}
                    className="flex h-full min-w-0 flex-1 flex-col justify-end gap-1"
                    title={`${formatShortDate(point.date)} · ${t('map.ratings', { count: point.total })}`}
                  >
                    <div className="relative w-full flex-1">
                      <div
                        className="absolute inset-x-0 bottom-0 overflow-hidden rounded-t-md bg-nodata-soft"
                        style={{ height: `${height}%` }}
                      >
                        {point.total > 0 && (
                          <div className="flex h-full flex-col-reverse">
                            {segments.map((segment) =>
                              segment.count > 0 ? (
                                <span
                                  key={segment.color}
                                  className={segment.color}
                                  style={{ height: `${(segment.count / point.total) * 100}%` }}
                                />
                              ) : null,
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                    <span
                      className={cn(
                        'h-3 text-center text-[8px] leading-3 text-faint',
                        index % 2 === 0 || index === data.trend.length - 1
                          ? 'opacity-100'
                          : 'opacity-0',
                      )}
                    >
                      {formatShortDate(point.date)}
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 border-t border-line pt-3">
              {TREND_LEGEND.map((item) => (
                <span key={item.level} className="inline-flex items-center gap-1.5 text-[10px] text-muted">
                  <span className={cn('h-2 w-2 rounded-full', item.color)} />
                  {t(RATING_LABEL_KEY[item.level])}
                </span>
              ))}
            </div>
          </Card>

          <section className="mt-5">
            <SectionHeader
              title={t('pulse.recent')}
              subtitle={t('pulse.recentSubtitle')}
              action={<MessageSquare size={17} className="text-brand-500" />}
            />
            {data.recent.length === 0 ? (
              <Card>
                <EmptyState
                  icon={<MessageSquare size={22} />}
                  title={t('pulse.noRecent')}
                  body={t('pulse.noRecentBody')}
                  action={
                    <Link to={paths.residentRate} className="wt-btn-primary">
                      <Droplets size={17} />
                      {t('pulse.rate')}
                    </Link>
                  }
                />
              </Card>
            ) : (
              <div className="space-y-2">
                {data.recent.map((rating) => (
                  <Card key={rating.id} className="p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge tone={RATING_META[rating.level].tone} dot>
                        {t(RATING_LABEL_KEY[rating.level])}
                      </Badge>
                      <span className="text-[10px] text-faint">{relativeTime(rating.createdAt)}</span>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-ink">
                      {rating.note || t('pulse.noteNone')}
                    </p>
                    <p className="mt-1 text-[10px] text-faint">
                      {t('pulse.anonymous', { purok: data.purok?.code ?? '' })}
                    </p>
                  </Card>
                ))}
              </div>
            )}
          </section>

          <Card className="mt-4 flex items-start gap-3 p-4">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
              <Info size={17} />
            </span>
            <div>
              <p className="text-sm font-semibold">{t('pulse.how')}</p>
              <p className="mt-1 text-xs leading-relaxed text-muted">{t('pulse.howBody')}</p>
            </div>
          </Card>
        </>
      )}
    </MobileShell>
  );
}
