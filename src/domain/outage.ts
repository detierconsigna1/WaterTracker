import type { Outage, OutageConfirmation, OutageStatus } from '@/data/types';

const ACTIVE_STATUSES: OutageStatus[] = ['ongoing', 'upcoming'];

export interface OutageCounts {
  waterBack: number;
  stillNoWater: number;
  total: number;
  backPct: number;
}

export function isActiveOutage(outage: Pick<Outage, 'status'>): boolean {
  return ACTIVE_STATUSES.includes(outage.status);
}

export function outageAffectsPurok(outage: Pick<Outage, 'affectedPurokIds'>, purokId: string | null): boolean {
  if (outage.affectedPurokIds.length === 0) return true;
  return !!purokId && outage.affectedPurokIds.includes(purokId);
}

export function outageCounts(confirmations: OutageConfirmation[]): OutageCounts {
  const waterBack = confirmations.filter((row) => row.choice === 'water_back').length;
  const stillNoWater = confirmations.filter((row) => row.choice === 'still_no_water').length;
  const total = waterBack + stillNoWater;
  return {
    waterBack,
    stillNoWater,
    total,
    backPct: total ? Math.round((waterBack / total) * 100) : 0,
  };
}

/**
 * Mirrors public.fn_recalc_outage:
 *   ≥3 "water back" and ≥60% → restored
 *   enough "still no water"   → ETA pushed two hours, max eight revisions
 *   an upcoming outage that started → ongoing
 */
export function recalcOutage(
  outage: Outage,
  confirmations: OutageConfirmation[],
  now = new Date(),
): Partial<Outage> | null {
  const counts = outageCounts(confirmations);
  if (counts.total === 0) return null;

  if (counts.waterBack >= 3 && counts.backPct >= 60) {
    if (outage.status === 'restored') return null;
    return {
      status: 'restored',
      restoredAt: outage.restoredAt ?? now.toISOString(),
    };
  }

  const noneThreshold = 3 + outage.etaRevisions * 2;
  if (
    counts.stillNoWater >= noneThreshold &&
    (outage.status === 'upcoming' || outage.status === 'ongoing') &&
    outage.etaRevisions < 8
  ) {
    const base = outage.etaAt ? new Date(outage.etaAt) : now;
    const next = new Date(Math.max(base.getTime(), now.getTime()) + 2 * 3_600_000);
    return {
      etaAt: next.toISOString(),
      etaRevisions: outage.etaRevisions + 1,
    };
  }

  if (outage.status === 'upcoming' && new Date(outage.startsAt).getTime() <= now.getTime()) {
    return { status: 'ongoing' };
  }

  return null;
}

export function sortOutages(a: Outage, b: Outage): number {
  const rank = (outage: Outage) => {
    if (outage.status === 'ongoing') return 0;
    if (outage.status === 'upcoming') return 1;
    if (outage.status === 'restored') return 2;
    return 3;
  };
  const byRank = rank(a) - rank(b);
  if (byRank !== 0) return byRank;
  return b.startsAt.localeCompare(a.startsAt);
}
