import { data } from '@/data/adapters';
import type {
  ID,
  IllnessCase,
  Incident,
  IncidentCategory,
  Purok,
  RefillingStation,
  SessionUser,
  SourceStatus,
  WaterRating,
  WaterSource,
  WaterTest,
} from '@/data/types';
import { AppError } from '@/data/types';
import { addDaysIso, mondayOf } from '@/domain/risk';
import { displayBadge } from '@/domain/station';
import { todayIso } from '@/lib/format';
import { sanitationRepo } from './sanitation';

const DAY = 86_400_000;

export type AnalyticsPeriod = 7 | 30 | 90;

export interface AnalyticsFilters {
  purokId: ID | null;
  days: AnalyticsPeriod;
}

export interface AnalyticsKpis {
  incidents: number;
  openIncidents: number;
  resolvedIncidents: number;
  resolutionRate: number | null;
  avgResolutionHours: number | null;
  ratings: number;
  clearRate: number | null;
  waterTests: number;
  unsafeSources: number;
  nonCompliantStations: number;
  sanitationOverdue: number;
  illnessCases: number;
}

export interface AnalyticsTrendPoint {
  date: string;
  total: number;
  clear: number;
  problem: number;
}

export interface AnalyticsCategoryPoint {
  category: IncidentCategory;
  total: number;
  open: number;
  avgResolutionHours: number | null;
}

export interface AnalyticsPurokPoint {
  purokId: ID;
  code: string;
  name: string;
  incidents: number;
  openIncidents: number;
  ratings: number;
  clear: number;
  problem: number;
  unsafeSources: number;
  nonCompliantStations: number;
  sanitationOverdue: number;
  illnessCases: number;
}

export interface AnalyticsSourceStatusPoint {
  status: SourceStatus;
  count: number;
}

export interface AnalyticsData {
  filters: AnalyticsFilters;
  periodStart: string;
  kpis: AnalyticsKpis;
  trend: AnalyticsTrendPoint[];
  categories: AnalyticsCategoryPoint[];
  puroks: AnalyticsPurokPoint[];
  sourceStatus: AnalyticsSourceStatusPoint[];
  incidents: Incident[];
  recent: Incident[];
  purokOptions: Purok[];
}

const isOpen = (incident: Incident) =>
  incident.status !== 'resolved' && incident.status !== 'closed';

const resolutionHours = (incident: Incident): number | null => {
  if (!incident.resolvedAt) return null;
  const hours =
    (new Date(incident.resolvedAt).getTime() - new Date(incident.createdAt).getTime()) /
    3_600_000;
  return Number.isFinite(hours) ? hours : null;
};

const round1 = (value: number | null): number | null =>
  value == null ? null : Math.round(value * 10) / 10;

function average(values: number[]): number | null {
  if (values.length === 0) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function assertAdmin(user: SessionUser): void {
  if (user.role !== 'admin') {
    throw new AppError('analytics_admin_only', 'Only a barangay admin can open analytics.');
  }
}

export const analyticsRepo = {
  async load(user: SessionUser, filters: AnalyticsFilters): Promise<AnalyticsData> {
    assertAdmin(user);
    const days = ([7, 30, 90] as const).includes(filters.days) ? filters.days : 30;
    const purokOptions = await data.list<Purok>('puroks', {
      sortBy: (a, b) => a.sortOrder - b.sortOrder,
    });
    const selected = filters.purokId
      ? purokOptions.find((purok) => purok.id === filters.purokId) ?? null
      : null;
    const scope = selected ? [selected] : purokOptions;
    const scopeIds = new Set(scope.map((purok) => purok.id));

    const periodStart = todayIso(new Date(Date.now() - (days - 1) * DAY));
    const sinceIso = new Date(Date.now() - (days - 1) * DAY).toISOString();
    const illnessStart = mondayOf(periodStart);

    const [incidents, ratings, sources, stations, tests, illnesses, scorecards] =
      await Promise.all([
        data.list<Incident>('incidents', {
          where: (row) => scopeIds.has(row.purokId) && row.createdAt >= sinceIso,
          sortBy: (a, b) => b.createdAt.localeCompare(a.createdAt),
        }),
        data.list<WaterRating>('water_ratings', {
          where: (row) => scopeIds.has(row.purokId) && row.ratingDate >= periodStart,
        }),
        data.list<WaterSource>('water_sources', {
          where: (row) => scopeIds.has(row.purokId) && row.isActive,
        }),
        data.list<RefillingStation>('refilling_stations', {
          where: (row) => scopeIds.has(row.purokId) && row.isActive,
        }),
        data.list<WaterTest>('water_tests', {
          where: (row) => !!row.purokId && scopeIds.has(row.purokId) && row.testedAt >= sinceIso,
        }),
        data.list<IllnessCase>('illness_cases', {
          where: (row) => scopeIds.has(row.purokId) && row.onsetWeek >= illnessStart,
        }),
        sanitationRepo.scorecards(),
      ]);

    const resolved = incidents.filter((incident) => incident.resolvedAt);
    const resolutionSamples = resolved
      .map(resolutionHours)
      .filter((hours): hours is number => hours != null);
    const clearRatings = ratings.filter((rating) => rating.level === 'clear');
    const resolvedIncidents = incidents.filter(
      (incident) => incident.status === 'resolved' || incident.status === 'closed',
    );
    const unsafeSources = sources.filter((source) => source.status === 'unsafe');
    const nonCompliantStations = stations.filter(
      (station) => displayBadge(station) === 'non_compliant',
    );
    const scopedScorecards = scorecards.filter((card) => scopeIds.has(card.purokId));

    const kpis: AnalyticsKpis = {
      incidents: incidents.length,
      openIncidents: incidents.filter(isOpen).length,
      resolvedIncidents: resolvedIncidents.length,
      resolutionRate: incidents.length
        ? round1((100 * resolvedIncidents.length) / incidents.length)
        : null,
      avgResolutionHours: round1(average(resolutionSamples)),
      ratings: ratings.length,
      clearRate: ratings.length ? round1((100 * clearRatings.length) / ratings.length) : null,
      waterTests: tests.length,
      unsafeSources: unsafeSources.length,
      nonCompliantStations: nonCompliantStations.length,
      sanitationOverdue: scopedScorecards.reduce(
        (sum, card) => sum + card.desludgingOverdue,
        0,
      ),
      illnessCases: illnesses.reduce((sum, row) => sum + row.caseCount, 0),
    };

    const trend: AnalyticsTrendPoint[] = [];
    for (let date = periodStart; date <= todayIso(); date = addDaysIso(date, 1)) {
      const rows = ratings.filter((rating) => rating.ratingDate === date);
      trend.push({
        date,
        total: rows.length,
        clear: rows.filter((rating) => rating.level === 'clear').length,
        problem: rows.filter((rating) => rating.level !== 'clear').length,
      });
    }

    const categoryMap = new Map<IncidentCategory, Incident[]>();
    for (const incident of incidents) {
      const rows = categoryMap.get(incident.category) ?? [];
      rows.push(incident);
      categoryMap.set(incident.category, rows);
    }
    const categories = [...categoryMap.entries()]
      .map(([category, rows]) => ({
        category,
        total: rows.length,
        open: rows.filter(isOpen).length,
        avgResolutionHours: round1(
          average(
            rows
              .map(resolutionHours)
              .filter((hours): hours is number => hours != null),
          ),
        ),
      }))
      .sort((a, b) => b.total - a.total);

    const puroks = scope
      .map((purok) => {
        const purokIncidents = incidents.filter((incident) => incident.purokId === purok.id);
        const purokRatings = ratings.filter((rating) => rating.purokId === purok.id);
        const card = scopedScorecards.find((item) => item.purokId === purok.id);
        return {
          purokId: purok.id,
          code: purok.code,
          name: purok.name,
          incidents: purokIncidents.length,
          openIncidents: purokIncidents.filter(isOpen).length,
          ratings: purokRatings.length,
          clear: purokRatings.filter((rating) => rating.level === 'clear').length,
          problem: purokRatings.filter((rating) => rating.level !== 'clear').length,
          unsafeSources: sources.filter(
            (source) => source.purokId === purok.id && source.status === 'unsafe',
          ).length,
          nonCompliantStations: stations.filter(
            (station) =>
              station.purokId === purok.id && displayBadge(station) === 'non_compliant',
          ).length,
          sanitationOverdue: card?.desludgingOverdue ?? 0,
          illnessCases: illnesses
            .filter((row) => row.purokId === purok.id)
            .reduce((sum, row) => sum + row.caseCount, 0),
        };
      })
      .sort((a, b) => b.incidents - a.incidents || a.code.localeCompare(b.code));

    const statuses: SourceStatus[] = ['safe', 'caution', 'unsafe', 'unknown'];
    const sourceStatus = statuses.map((status) => ({
      status,
      count: sources.filter((source) => source.status === status).length,
    }));

    return {
      filters: { purokId: selected?.id ?? null, days },
      periodStart,
      kpis,
      trend,
      categories,
      puroks,
      sourceStatus,
      incidents,
      recent: incidents.slice(0, 8),
      purokOptions,
    };
  },
};
