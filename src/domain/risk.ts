import type { HeatLevel, RiskLevel } from '@/data/types';

/**
 * Client-side mirror of public.v_purok_risk.
 *
 * The score is intentionally simple and explainable to barangay staff:
 *   illness cases x 8 + water complaints x 5 + unsafe tests x 10
 *   + 15 for a "problem" pulse, + 5 for a "caution" pulse
 *
 * The level thresholds follow the SQL view and deliberately use the base
 * score (without the pulse bonus) so a bad day of ratings cannot by itself
 * label a purok "high risk".
 */
export function heatRiskPoints(heat: HeatLevel): number {
  if (heat === 'problem') return 15;
  if (heat === 'caution') return 5;
  return 0;
}

export function riskBaseScore(input: {
  illnessCases: number;
  waterComplaints: number;
  unsafeTests: number;
}): number {
  return input.illnessCases * 8 + input.waterComplaints * 5 + input.unsafeTests * 10;
}

export function riskScoreFor(input: {
  illnessCases: number;
  waterComplaints: number;
  unsafeTests: number;
  heat: HeatLevel;
}): number {
  return Math.min(100, Math.max(0, riskBaseScore(input) + heatRiskPoints(input.heat)));
}

export function riskLevelFor(input: {
  illnessCases: number;
  waterComplaints: number;
  unsafeTests: number;
}): RiskLevel {
  const base = riskBaseScore(input);
  if (base >= 60) return 'high';
  if (base >= 25) return 'moderate';
  return 'low';
}

/** Monday (ISO date) of the week containing the given date. */
export function mondayOf(value: string | Date = new Date()): string {
  const date =
    typeof value === 'string'
      ? new Date(`${value.slice(0, 10)}T00:00:00Z`)
      : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const offset = (date.getUTCDay() + 6) % 7;
  date.setUTCDate(date.getUTCDate() - offset);
  return date.toISOString().slice(0, 10);
}

export function addDaysIso(value: string, days: number): string {
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Oldest Monday included in a rolling N-week window (current week included). */
export function startOfWeekWindow(weeks: number, end: string = mondayOf()): string {
  return addDaysIso(end, -7 * Math.max(0, weeks - 1));
}

/** Every Monday in a rolling window, oldest first. */
export function weekWindow(weeks: number, end: string = mondayOf()): string[] {
  const start = startOfWeekWindow(weeks, end);
  return Array.from({ length: Math.max(0, weeks) }, (_, index) => addDaysIso(start, index * 7));
}
