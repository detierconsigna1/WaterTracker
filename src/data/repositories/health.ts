import { data } from '@/data/adapters';
import type {
  Advisory,
  AgeGroup,
  ID,
  IllnessCase,
  IllnessType,
  Incident,
  Outage,
  Purok,
  RiskRow,
  SessionUser,
  SexAtBirth,
  SourceStatus,
  WaterSource,
  WaterTest,
} from '@/data/types';
import { AppError } from '@/data/types';
import {
  mondayOf,
  riskLevelFor,
  riskScoreFor,
  startOfWeekWindow,
  weekWindow,
} from '@/domain/risk';
import { newId } from '@/lib/id';
import { activeOutagesForPurok, allPurokPulses, listActiveAdvisories, pulseForPurok } from './stats';
import { puroksRepo } from './puroks';

const DAY = 86_400_000;

const WATER_COMPLAINT_CATEGORIES = new Set<Incident['category']>([
  'dirty_water',
  'contaminated_source',
  'no_water',
  'leak',
  'broken_pipe',
]);

const ILLNESS_TYPES: IllnessType[] = [
  'diarrhea',
  'typhoid',
  'cholera',
  'skin_infection',
  'hepatitis_a',
];
const AGE_GROUPS: AgeGroup[] = ['under_5', '5_17', '18_59', '60_plus'];
const SEXES: SexAtBirth[] = ['female', 'male', 'unknown'];
const SOURCES: IllnessCase['source'][] = ['bhw', 'health_center', 'self_report'];

export interface HealthFilters {
  purokId?: ID | null;
  weeks?: number;
}

export interface HealthWeekPoint {
  week: string;
  total: number;
  confirmed: number;
}

export interface HealthTypePoint {
  illness: IllnessType;
  cases: number;
}

export interface HealthAgePoint {
  ageGroup: AgeGroup;
  cases: number;
}

export interface HealthDashboardData {
  filters: { purokId: ID | null; weeks: number };
  puroks: Purok[];
  risk: RiskRow[];
  weekly: HealthWeekPoint[];
  byType: HealthTypePoint[];
  byAge: HealthAgePoint[];
  recent: IllnessCase[];
  totalCases: number;
  confirmedCases: number;
  windowStart: string;
}

export interface IllnessInput {
  purokId: ID | null;
  illness: IllnessType;
  ageGroup: AgeGroup;
  sex: SexAtBirth;
  onsetWeek: string;
  caseCount: number;
  source: IllnessCase['source'];
  isConfirmed: boolean;
  notes?: string | null;
}

export interface ResidentHealthData {
  purok: Purok | null;
  pulse: Awaited<ReturnType<typeof pulseForPurok>> | null;
  advisories: Advisory[];
  outage: Outage | null;
  sourceSummary: Record<SourceStatus, number> & { total: number };
}

const nowIso = () => new Date().toISOString();
const nowStamp = () => {
  const now = nowIso();
  return { createdAt: now, updatedAt: now, deletedAt: null };
};

function accessiblePuroks(user: SessionUser, puroks: Purok[]): Purok[] {
  if (user.role === 'admin') return puroks;
  if (user.role === 'bhw' && user.purokId) {
    return puroks.filter((purok) => purok.id === user.purokId);
  }
  return [];
}

function assertStaff(user: SessionUser): void {
  if (user.role !== 'bhw' && user.role !== 'admin') {
    throw new AppError('health_staff_only', 'Only barangay staff can view or record illness cases.');
  }
}

function validateIllness(input: IllnessInput): void {
  if (!input.purokId) {
    throw new AppError('health_purok_required', 'Choose a purok.');
  }
  if (!ILLNESS_TYPES.includes(input.illness)) {
    throw new AppError('health_illness_required', 'Choose an illness.');
  }
  if (!AGE_GROUPS.includes(input.ageGroup)) {
    throw new AppError('health_age_required', 'Choose an age group.');
  }
  if (!SEXES.includes(input.sex)) {
    throw new AppError('health_age_required', 'Choose a sex at birth.');
  }
  if (!input.onsetWeek || !mondayOf(input.onsetWeek)) {
    throw new AppError('health_week_invalid', 'Choose a valid week.');
  }
  if (!Number.isInteger(input.caseCount) || input.caseCount < 1 || input.caseCount > 500) {
    throw new AppError('health_count_invalid', 'Enter a case count between 1 and 500.');
  }
  if (!SOURCES.includes(input.source)) {
    throw new AppError('health_illness_required', 'Choose a valid case source.');
  }
  if (input.notes && input.notes.trim().length > 280) {
    throw new AppError('health_notes_too_long', 'Keep the notes under 280 characters.');
  }
}

export const healthRepo = {
  async dashboard(user: SessionUser, filters: HealthFilters = {}): Promise<HealthDashboardData> {
    assertStaff(user);
    const weeks = Math.min(26, Math.max(4, Math.round(filters.weeks ?? 12)));
    const puroks = await puroksRepo.list();
    const allowed = accessiblePuroks(user, puroks);
    const requested =
      user.role === 'admin' && filters.purokId
        ? allowed.find((purok) => purok.id === filters.purokId) ?? null
        : null;
    const scope = requested ? [requested] : allowed;
    const scopeIds = new Set(scope.map((purok) => purok.id));

    if (scope.length === 0) {
      const windowStart = startOfWeekWindow(weeks);
      return {
        filters: { purokId: null, weeks },
        puroks: allowed,
        risk: [],
        weekly: weekWindow(weeks).map((week) => ({ week, total: 0, confirmed: 0 })),
        byType: [],
        byAge: [],
        recent: [],
        totalCases: 0,
        confirmedCases: 0,
        windowStart,
      };
    }

    const windowStart = startOfWeekWindow(weeks);
    const fourWeekStart = startOfWeekWindow(4);
    const complaintCutoff = new Date(Date.now() - 28 * DAY).toISOString();
    const unsafeCutoff = new Date(Date.now() - 30 * DAY).toISOString();

    const [pulses, illnesses, incidents, unsafeTests] = await Promise.all([
      allPurokPulses(),
      data.list<IllnessCase>('illness_cases', {
        where: (row) => scopeIds.has(row.purokId) && row.onsetWeek >= windowStart,
        sortBy: (a, b) =>
          b.onsetWeek.localeCompare(a.onsetWeek) || b.createdAt.localeCompare(a.createdAt),
      }),
      data.list<Incident>('incidents', {
        where: (row) => scopeIds.has(row.purokId) && row.createdAt >= complaintCutoff,
      }),
      data.list<WaterTest>('water_tests', {
        where: (row) =>
          !!row.purokId &&
          scopeIds.has(row.purokId) &&
          row.status === 'unsafe' &&
          row.testedAt >= unsafeCutoff,
      }),
    ]);

    const risk: RiskRow[] = scope
      .map((purok) => {
        const pulse = pulses.find((item) => item.purokId === purok.id);
        const illnessCases4w = illnesses
          .filter((row) => row.purokId === purok.id && row.onsetWeek >= fourWeekStart)
          .reduce((sum, row) => sum + row.caseCount, 0);
        const waterComplaints4w = incidents.filter(
          (row) => row.purokId === purok.id && WATER_COMPLAINT_CATEGORIES.has(row.category),
        ).length;
        const unsafeTests30d = unsafeTests.filter((row) => row.purokId === purok.id).length;
        const heat = pulse?.heat ?? 'nodata';
        return {
          purokId: purok.id,
          code: purok.code,
          purokName: purok.name,
          illnessCases4w,
          waterComplaints4w,
          unsafeTests30d,
          ratingsToday: pulse?.totalRatings ?? 0,
          heat,
          riskScore: riskScoreFor({
            illnessCases: illnessCases4w,
            waterComplaints: waterComplaints4w,
            unsafeTests: unsafeTests30d,
            heat,
          }),
          riskLevel: riskLevelFor({
            illnessCases: illnessCases4w,
            waterComplaints: waterComplaints4w,
            unsafeTests: unsafeTests30d,
          }),
        };
      })
      .sort((a, b) => b.riskScore - a.riskScore || a.code.localeCompare(b.code));

    const weekly = weekWindow(weeks).map((week) => {
      const rows = illnesses.filter((row) => row.onsetWeek === week);
      return {
        week,
        total: rows.reduce((sum, row) => sum + row.caseCount, 0),
        confirmed: rows
          .filter((row) => row.isConfirmed)
          .reduce((sum, row) => sum + row.caseCount, 0),
      };
    });

    const typeMap = new Map<IllnessType, number>();
    const ageMap = new Map<AgeGroup, number>();
    for (const row of illnesses) {
      typeMap.set(row.illness, (typeMap.get(row.illness) ?? 0) + row.caseCount);
      ageMap.set(row.ageGroup, (ageMap.get(row.ageGroup) ?? 0) + row.caseCount);
    }

    return {
      filters: { purokId: requested?.id ?? null, weeks },
      puroks: allowed,
      risk,
      weekly,
      byType: [...typeMap.entries()]
        .map(([illness, cases]) => ({ illness, cases }))
        .sort((a, b) => b.cases - a.cases),
      byAge: [...ageMap.entries()]
        .map(([ageGroup, cases]) => ({ ageGroup, cases }))
        .sort((a, b) => b.cases - a.cases),
      recent: illnesses.slice(0, 24),
      totalCases: illnesses.reduce((sum, row) => sum + row.caseCount, 0),
      confirmedCases: illnesses
        .filter((row) => row.isConfirmed)
        .reduce((sum, row) => sum + row.caseCount, 0),
      windowStart,
    };
  },

  async logIllness(user: SessionUser, input: IllnessInput): Promise<IllnessCase> {
    assertStaff(user);
    const purokId = user.role === 'admin' ? input.purokId : user.purokId;
    if (user.role === 'bhw' && input.purokId && input.purokId !== user.purokId) {
      throw new AppError(
        'health_outside_purok',
        'You can only record illness cases in your assigned purok.',
      );
    }
    const normalized: IllnessInput = { ...input, purokId };
    validateIllness(normalized);
    const purok = await puroksRepo.get(normalized.purokId!);
    if (!purok) {
      throw new AppError('health_purok_required', 'Choose a valid purok.');
    }

    const row: IllnessCase = {
      id: newId(),
      purokId: purok.id,
      illness: normalized.illness,
      ageGroup: normalized.ageGroup,
      sex: normalized.sex,
      onsetWeek: mondayOf(normalized.onsetWeek),
      caseCount: normalized.caseCount,
      reportedBy: user.id,
      source: normalized.source,
      isConfirmed: normalized.isConfirmed,
      notes: normalized.notes?.trim() ? normalized.notes.trim() : null,
      ...nowStamp(),
    };

    return data.insert<IllnessCase>('illness_cases', row);
  },

  async residentHealth(user: SessionUser): Promise<ResidentHealthData> {
    const purok = user.purokId ? await puroksRepo.get(user.purokId) : null;
    const [pulse, advisories, outages, sources] = await Promise.all([
      purok ? pulseForPurok(purok) : Promise.resolve(null),
      listActiveAdvisories(purok?.id ?? null),
      activeOutagesForPurok(purok?.id ?? null),
      purok
        ? data.list<WaterSource>('water_sources', {
            where: (source) => source.purokId === purok.id && source.isActive,
          })
        : Promise.resolve([]),
    ]);

    const sourceSummary: ResidentHealthData['sourceSummary'] = {
      total: sources.length,
      safe: 0,
      caution: 0,
      unsafe: 0,
      unknown: 0,
    };
    for (const source of sources) sourceSummary[source.status] += 1;

    return {
      purok,
      pulse,
      advisories,
      outage: outages[0] ?? null,
      sourceSummary,
    };
  },
};
