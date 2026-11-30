import type {
  BacteriaResult,
  LabResult,
  PulseRules,
  SourceStatus,
  ThresholdEvaluation,
  Thresholds,
} from '@/data/types';

/**
 * Client-side mirror of public.fn_evaluate_test().
 * The authoritative calculation happens in Postgres; this copy keeps the demo
 * store consistent, powers the live preview in the BHW test form, and is used
 * by the seed builder.
 */
export const DEFAULT_THRESHOLDS: Thresholds = {
  phMin: 6.5,
  phMax: 8.5,
  turbidityMaxNtu: 5,
  chlorineMinMgL: 0.2,
  chlorineMaxMgL: 1.5,
};

export const DEFAULT_PULSE_RULES: PulseRules = {
  clusterWindowHours: 6,
  clusterThreshold: 3,
};

export interface TestInput {
  ph?: number | null;
  turbidityNtu?: number | null;
  chlorineMgL?: number | null;
  h2sResult?: LabResult | null;
  bacteriaResult?: BacteriaResult | null;
}

export function evaluateTest(
  input: TestInput,
  thresholds: Thresholds = DEFAULT_THRESHOLDS,
): ThresholdEvaluation {
  const failed: string[] = [];
  let status: SourceStatus = 'safe';

  const { ph, turbidityNtu, chlorineMgL, h2sResult, bacteriaResult } = input;

  if (h2sResult === 'fail') {
    failed.push('h2s');
    status = 'unsafe';
  }
  if (bacteriaResult === 'positive') {
    failed.push('bacteria');
    status = 'unsafe';
  }
  if (ph != null && (ph < thresholds.phMin || ph > thresholds.phMax)) {
    failed.push('ph');
    status = 'unsafe';
  }
  if (turbidityNtu != null) {
    if (turbidityNtu > thresholds.turbidityMaxNtu * 2) {
      failed.push('turbidity');
      status = 'unsafe';
    } else if (turbidityNtu > thresholds.turbidityMaxNtu) {
      failed.push('turbidity');
      if (status === 'safe') status = 'caution';
    }
  }
  if (
    chlorineMgL != null &&
    (chlorineMgL < thresholds.chlorineMinMgL || chlorineMgL > thresholds.chlorineMaxMgL)
  ) {
    failed.push('chlorine');
    if (status === 'safe') status = 'caution';
  }

  const nothingMeasured =
    ph == null && turbidityNtu == null && chlorineMgL == null && h2sResult == null && bacteriaResult == null;

  if (nothingMeasured) {
    status = 'unknown';
  } else if (ph == null && h2sResult == null && bacteriaResult == null && status === 'safe') {
    status = 'caution';
  }

  return { status, failed, thresholds };
}

export function thresholdsFromSettings(get: (key: string) => number | undefined): Thresholds {
  return {
    phMin: get('thresholds.ph_min') ?? DEFAULT_THRESHOLDS.phMin,
    phMax: get('thresholds.ph_max') ?? DEFAULT_THRESHOLDS.phMax,
    turbidityMaxNtu: get('thresholds.turbidity_max_ntu') ?? DEFAULT_THRESHOLDS.turbidityMaxNtu,
    chlorineMinMgL: get('thresholds.chlorine_min_mg_l') ?? DEFAULT_THRESHOLDS.chlorineMinMgL,
    chlorineMaxMgL: get('thresholds.chlorine_max_mg_l') ?? DEFAULT_THRESHOLDS.chlorineMaxMgL,
  };
}

/** 90+ compliant, 75+ for improvement (mirrors settings + SQL trigger). */
export function stationBadge(score: number, compliantMin = 90, improvementMin = 75) {
  if (score >= compliantMin) return 'compliant' as const;
  if (score >= improvementMin) return 'for_improvement' as const;
  return 'non_compliant' as const;
}

export function checklistScore(items: Array<{ weight: number; passed: boolean }>): number {
  const total = items.reduce((sum, item) => sum + (item.weight || 1), 0);
  const earned = items.reduce((sum, item) => sum + (item.passed ? item.weight || 1 : 0), 0);
  return total ? Math.round((100 * earned) / total) : 0;
}
