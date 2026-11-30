import type { IncidentCategory, RatingLevel } from '@/data/types';

export type HeatLevel = 'good' | 'caution' | 'problem' | 'nodata';

export interface PulseCounts {
  clear: number;
  cloudy: number;
  bad: number;
  none: number;
}

/**
 * Mirrors v_purok_pulse_today.heat.
 *   problem  → 3+ problem ratings, or 60 %+ of today's ratings
 *   good     → 3+ ratings and 70 %+ clear
 *   caution  → anything else with at least one rating
 *   nodata   → no ratings today
 */
export function heatFor(counts: PulseCounts): HeatLevel {
  const total = counts.clear + counts.cloudy + counts.bad + counts.none;
  if (total === 0) return 'nodata';
  const problems = counts.cloudy + counts.bad + counts.none;
  if (problems >= 3) return 'problem';
  if (problems / total >= 0.6) return 'problem';
  if (total >= 3 && counts.clear / total >= 0.7) return 'good';
  return 'caution';
}

/** A rating is a "problem" unless the household says the water is clear. */
export function isProblemLevel(level: RatingLevel): boolean {
  return level !== 'clear';
}

/**
 * Mirrors the CASE in public.fn_rating_cluster().
 * Clear ratings never create an incident.
 */
export function incidentCategoryForLevel(level: RatingLevel): IncidentCategory | null {
  if (level === 'cloudy') return 'dirty_water';
  if (level === 'bad_taste_smell') return 'contaminated_source';
  if (level === 'no_supply') return 'no_water';
  return null;
}

/**
 * Mirrors the SQL auto_key: purok + category + time bucket. One probable
 * incident per purok/category/window, even if many households report.
 */
export function clusterAutoKey(
  purokId: string,
  category: IncidentCategory,
  at: number = Date.now(),
  windowHours = 6,
): string {
  const windowMs = Math.max(1, windowHours) * 3_600_000;
  const bucket = Math.floor(at / windowMs);
  return `${purokId}:${category}:${bucket}`;
}

export const HEAT_META: Record<
  HeatLevel,
  { label: string; dot: string; soft: string; text: string; ring: string }
> = {
  good: {
    label: 'Good',
    dot: 'bg-safe',
    soft: 'bg-safe-soft',
    text: 'text-safe-ink',
    ring: 'ring-safe/30',
  },
  caution: {
    label: 'Caution',
    dot: 'bg-caution',
    soft: 'bg-caution-soft',
    text: 'text-caution-ink',
    ring: 'ring-caution/30',
  },
  problem: {
    label: 'Problem',
    dot: 'bg-danger',
    soft: 'bg-danger-soft',
    text: 'text-danger-ink',
    ring: 'ring-danger/30',
  },
  nodata: {
    label: 'No data',
    dot: 'bg-nodata',
    soft: 'bg-nodata-soft',
    text: 'text-nodata-ink',
    ring: 'ring-nodata/30',
  },
};

export const RATING_META: Record<
  string,
  { label: string; emoji: string; tone: 'safe' | 'caution' | 'danger' | 'nodata' }
> = {
  clear: { label: 'Clear', emoji: '💧', tone: 'safe' },
  cloudy: { label: 'Cloudy', emoji: '🌫️', tone: 'caution' },
  bad_taste_smell: { label: 'Smelly / bad taste', emoji: '👃', tone: 'caution' },
  no_supply: { label: 'No supply', emoji: '🚫', tone: 'danger' },
};
