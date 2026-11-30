import type {
  Advisory,
  AppNotification,
  AppState,
  HealthCase,
  Incident,
  Outage,
  Purok,
  RefillingStation,
  SanitationRecord,
  SourceStatus,
  User,
  WaterRating,
  WaterSource,
} from './types';
import { isToday, isWithinHours } from '../utils/format';

export type PulseTone = 'safe' | 'caution' | 'danger' | 'neutral';

export interface PurokPulse {
  purok: Purok;
  total: number;
  clear: number;
  cloudy: number;
  bad: number;
  noSupply: number;
  score: number;
  tone: PulseTone;
  status: SourceStatus | 'problem' | 'nodata';
  label: string;
}

export function findPurok(state: AppState, purokId: string | null): Purok | undefined {
  return state.puroks.find((purok) => purok.id === purokId);
}

export function findUser(state: AppState, userId: string | null): User | undefined {
  return state.users.find((user) => user.id === userId);
}

export function findSource(state: AppState, sourceId: string | null): WaterSource | undefined {
  return state.sources.find((source) => source.id === sourceId);
}

export function findStation(state: AppState, stationId: string | null): RefillingStation | undefined {
  return state.stations.find((station) => station.id === stationId);
}

export function purokName(state: AppState, purokId: string | null): string {
  const purok = findPurok(state, purokId);
  return purok ? purok.name : 'Unassigned';
}

export function purokCode(state: AppState, purokId: string | null): string {
  const purok = findPurok(state, purokId);
  return purok ? purok.code : '—';
}

export function currentUser(state: AppState): User | null {
  return state.users.find((user) => user.id === state.sessionUserId) ?? null;
}

export function notificationsForUser(state: AppState, user: User | null): AppNotification[] {
  if (!user) return [];
  if (!state.settings.notifications) return [];
  return state.notifications
    .filter(
      (notification) =>
        notification.userId === user.id ||
        (notification.userId === null && (notification.role === null || notification.role === user.role)),
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function unreadNotificationCount(state: AppState, user: User | null): number {
  return notificationsForUser(state, user).filter((notification) => !notification.read).length;
}

export function incidentsForUser(state: AppState, user: User | null): Incident[] {
  if (!user) return [];
  const rows =
    user.role === 'admin'
      ? state.incidents
      : user.role === 'bhw'
        ? state.incidents.filter(
            (incident) =>
              incident.assignedTo === user.id ||
              (user.purokId !== null && incident.purokId === user.purokId),
          )
        : state.incidents.filter((incident) => incident.residentId === user.id);
  return [...rows].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
}

export function sourcesForUser(state: AppState, user: User | null): WaterSource[] {
  if (!user) return state.sources;
  if (user.role === 'bhw' && user.purokId) {
    return state.sources.filter((source) => source.purokId === user.purokId);
  }
  return state.sources;
}

export function advisoriesForUser(state: AppState, user: User | null): Advisory[] {
  return state.advisories
    .filter(
      (advisory) =>
        advisory.active &&
        (user?.role !== 'resident' ||
          advisory.purokId === null ||
          advisory.purokId === user.purokId),
    )
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function outagesForUser(state: AppState, user: User | null): Outage[] {
  return state.outages
    .filter(
      (outage) =>
        user?.role !== 'resident' ||
        outage.purokId === null ||
        outage.purokId === user.purokId,
    )
    .sort((a, b) => new Date(b.startAt).getTime() - new Date(a.startAt).getTime());
}

export function todayRatingsForPurok(state: AppState, purokId: string): WaterRating[] {
  return state.ratings.filter((rating) => rating.purokId === purokId && isToday(rating.createdAt));
}

export function todayRatingForUser(state: AppState, userId: string): WaterRating | undefined {
  return state.ratings.find((rating) => rating.userId === userId && isToday(rating.createdAt));
}

export function pulseForPurok(state: AppState, purok: Purok): PurokPulse {
  const ratings = todayRatingsForPurok(state, purok.id);
  const clear = ratings.filter((rating) => rating.level === 'clear').length;
  const cloudy = ratings.filter((rating) => rating.level === 'cloudy').length;
  const bad = ratings.filter((rating) => rating.level === 'bad_taste_smell').length;
  const noSupply = ratings.filter((rating) => rating.level === 'no_supply').length;
  const total = ratings.length;
  const score = total ? Math.round((clear / total) * 100) : 0;
  const problemCount = cloudy + bad + noSupply;

  let tone: PulseTone = 'neutral';
  let status: PurokPulse['status'] = 'nodata';
  let label = 'No data';

  if (total > 0) {
    if (noSupply >= 2 || bad >= 2 || problemCount >= 4) {
      tone = 'danger';
      status = 'problem';
      label = 'Problem';
    } else if (problemCount > 0) {
      tone = 'caution';
      status = 'caution';
      label = 'Caution';
    } else {
      tone = 'safe';
      status = 'safe';
      label = 'Safe';
    }
  }

  return { purok, total, clear, cloudy, bad, noSupply, score, tone, status, label };
}

export function allPurokPulses(state: AppState): PurokPulse[] {
  return state.puroks.map((purok) => pulseForPurok(state, purok));
}

export function sourceStatusForPurok(state: AppState, purokId: string): SourceStatus {
  const sources = state.sources.filter((source) => source.purokId === purokId && source.active);
  if (sources.some((source) => source.status === 'unsafe')) return 'unsafe';
  if (sources.some((source) => source.status === 'caution')) return 'caution';
  if (sources.some((source) => source.status === 'safe')) return 'safe';
  return 'unknown';
}

export function latestSanitationForPurok(state: AppState, purokId: string): SanitationRecord | undefined {
  return state.sanitation
    .filter((record) => record.purokId === purokId)
    .sort((a, b) => new Date(b.inspectedAt).getTime() - new Date(a.inspectedAt).getTime())[0];
}

export function sanitationScoreForPurok(state: AppState, purokId: string): number {
  return latestSanitationForPurok(state, purokId)?.score ?? 0;
}

export function healthCasesForPurok(state: AppState, purokId: string, days = 14): HealthCase[] {
  return state.health.filter(
    (row) => row.purokId === purokId && isWithinHours(row.reportedAt, days * 24),
  );
}

export function healthRiskForPurok(
  state: AppState,
  purokId: string,
): { level: 'low' | 'watch' | 'high'; count: number; label: string } {
  const cases = healthCasesForPurok(state, purokId);
  const unsafeSource = sourceStatusForPurok(state, purokId) === 'unsafe';
  if (cases.length >= 3 || (unsafeSource && cases.length >= 1)) {
    return { level: 'high', count: cases.length, label: 'High' };
  }
  if (cases.length >= 1) return { level: 'watch', count: cases.length, label: 'Watch' };
  return { level: 'low', count: 0, label: 'Low' };
}

export function latestAdvisoryForUser(state: AppState, user: User | null): Advisory | undefined {
  return advisoriesForUser(state, user)[0];
}

export function activeOutageForUser(state: AppState, user: User | null): Outage | undefined {
  return outagesForUser(state, user).find((outage) => outage.status === 'ongoing');
}

export function stationForPurok(state: AppState, purokId: string): RefillingStation[] {
  return state.stations.filter((station) => station.purokId === purokId);
}

export function openIncidentCount(state: AppState): number {
  return state.incidents.filter((incident) =>
    ['submitted', 'verified', 'assigned', 'in_progress', 'reopened'].includes(incident.status),
  ).length;
}

export function unsafeSourceCount(state: AppState): number {
  return state.sources.filter((source) => source.status === 'unsafe').length;
}

export function pendingUserCount(state: AppState): number {
  return state.users.filter((user) => user.status === 'pending').length;
}

export function populationServed(state: AppState): number {
  return state.puroks.reduce((total, purok) => total + purok.population, 0);
}

export function averageSanitationScore(state: AppState): number {
  const scores = state.puroks
    .map((purok) => sanitationScoreForPurok(state, purok.id))
    .filter((score) => score > 0);
  if (!scores.length) return 0;
  return Math.round(scores.reduce((total, score) => total + score, 0) / scores.length);
}

export function todayPulseSummary(state: AppState): { total: number; clear: number; percent: number } {
  const ratings = state.ratings.filter((rating) => isToday(rating.createdAt));
  const clear = ratings.filter((rating) => rating.level === 'clear').length;
  return {
    total: ratings.length,
    clear,
    percent: ratings.length ? Math.round((clear / ratings.length) * 100) : 0,
  };
}

export function incidentTrend(state: AppState, days = 7): { label: string; count: number; date: string }[] {
  const result: { label: string; count: number; date: string }[] = [];
  const now = new Date();
  for (let index = days - 1; index >= 0; index -= 1) {
    const date = new Date(now);
    date.setDate(now.getDate() - index);
    date.setHours(0, 0, 0, 0);
    const next = new Date(date);
    next.setDate(date.getDate() + 1);
    const count = state.incidents.filter((incident) => {
      const at = new Date(incident.createdAt).getTime();
      return at >= date.getTime() && at < next.getTime();
    }).length;
    result.push({
      label: date.toLocaleDateString('en-PH', { weekday: 'short' }).slice(0, 2),
      count,
      date: date.toISOString(),
    });
  }
  return result;
}

export function incidentsByCategory(state: AppState): { key: string; label: string; count: number }[] {
  const map = new Map<string, number>();
  for (const incident of state.incidents) {
    map.set(incident.category, (map.get(incident.category) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([key, count]) => ({ key, label: key.replace(/_/g, ' '), count }))
    .sort((a, b) => b.count - a.count);
}

export function healthCasesByPurok(state: AppState): { purok: Purok; count: number; risk: string }[] {
  return state.puroks.map((purok) => {
    const risk = healthRiskForPurok(state, purok.id);
    return { purok, count: risk.count, risk: risk.label };
  });
}

export function sourceCounts(state: AppState): { safe: number; caution: number; unsafe: number; unknown: number } {
  return state.sources.reduce(
    (counts, source) => {
      counts[source.status] += 1;
      return counts;
    },
    { safe: 0, caution: 0, unsafe: 0, unknown: 0 },
  );
}
