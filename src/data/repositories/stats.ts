import { data } from '@/data/adapters';
import type {
  Advisory,
  AppNotification,
  DashboardKpis,
  Household,
  Incident,
  IllnessCase,
  Outage,
  Purok,
  PurokPulse,
  RefillingStation,
  SanitationRecord,
  SessionUser,
  User,
  WaterRating,
  WaterSource,
  WaterTest,
} from '@/data/types';
import { advisoryMatchesPurok, isActiveAdvisory, sortAdvisories } from '@/domain/advisory';
import { heatFor, type PulseCounts } from '@/domain/pulse';
import { todayIso } from '@/lib/format';
import { puroksRepo } from './puroks';

const DAY = 86_400_000;

const isOpenIncident = (incident: Incident) =>
  incident.status !== 'resolved' && incident.status !== 'closed';

const daysSince = (iso: string | null): number | null => {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / DAY);
};

function countLevels(ratings: WaterRating[]): PulseCounts {
  return ratings.reduce<PulseCounts>(
    (acc, rating) => {
      if (rating.level === 'clear') acc.clear += 1;
      else if (rating.level === 'cloudy') acc.cloudy += 1;
      else if (rating.level === 'bad_taste_smell') acc.bad += 1;
      else acc.none += 1;
      return acc;
    },
    { clear: 0, cloudy: 0, bad: 0, none: 0 },
  );
}

export async function listActiveAdvisories(purokId?: string | null): Promise<Advisory[]> {
  const rows = await data.list<Advisory>('advisories');
  return rows
    .filter((advisory) => isActiveAdvisory(advisory) && advisoryMatchesPurok(advisory, purokId))
    .sort(sortAdvisories);
}

export async function activeOutagesForPurok(purokId: string | null): Promise<Outage[]> {
  const rows = await data.list<Outage>('outages', {
    where: (outage) => outage.status === 'ongoing' || outage.status === 'upcoming',
  });
  return rows
    .filter(
      (outage) =>
        outage.affectedPurokIds.length === 0 ||
        (!!purokId && outage.affectedPurokIds.includes(purokId)),
    )
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function pulseForPurok(purok: Purok): Promise<PurokPulse> {
  const [ratings, households] = await Promise.all([
    data.list<WaterRating>('water_ratings', {
      where: (rating) => rating.purokId === purok.id && rating.ratingDate === todayIso(),
    }),
    data.list<Household>('households', { where: (household) => household.purokId === purok.id }),
  ]);

  const counts = countLevels(ratings);
  const lastRatingAt = ratings.reduce<string | null>(
    (latest, rating) => (!latest || rating.createdAt > latest ? rating.createdAt : latest),
    null,
  );

  return {
    purokId: purok.id,
    code: purok.code,
    name: purok.name,
    lat: purok.centroidLat,
    lng: purok.centroidLng,
    totalRatings: ratings.length,
    householdsReporting: new Set(ratings.map((rating) => rating.householdId)).size,
    clearCount: counts.clear,
    cloudyCount: counts.cloudy,
    badCount: counts.bad,
    noSupplyCount: counts.none,
    lastRatingAt,
    householdsTotal: households.length || purok.householdTarget,
    heat: heatFor(counts),
  };
}

export async function allPurokPulses(): Promise<PurokPulse[]> {
  const puroks = await puroksRepo.list();
  return Promise.all(puroks.map((purok) => pulseForPurok(purok)));
}

// ---------------------------------------------------------------------------
// Resident home
// ---------------------------------------------------------------------------
export interface ResidentHomeData {
  purok: Purok | null;
  household: Household | null;
  pulse: PurokPulse | null;
  myRatingToday: WaterRating | null;
  advisories: Advisory[];
  outage: Outage | null;
  unread: number;
}

export async function residentHome(user: SessionUser): Promise<ResidentHomeData> {
  const purok = user.purokId ? await puroksRepo.get(user.purokId) : null;
  const household = user.householdId
    ? await data.get<Household>('households', user.householdId)
    : null;

  const [pulse, myRating, advisories, outages, unread] = await Promise.all([
    purok ? pulseForPurok(purok) : Promise.resolve(null),
    data.list<WaterRating>('water_ratings', {
      where: (rating) => rating.userId === user.id && rating.ratingDate === todayIso(),
      limit: 1,
    }),
    listActiveAdvisories(purok?.id),
    activeOutagesForPurok(purok?.id ?? null),
    data.list<AppNotification>('notifications', {
      where: (notification) => notification.userId === user.id && !notification.isRead,
    }),
  ]);

  return {
    purok,
    household,
    pulse,
    myRatingToday: myRating[0] ?? null,
    advisories: advisories.slice(0, 3),
    outage: outages[0] ?? null,
    unread: unread.length,
  };
}

// ---------------------------------------------------------------------------
// BHW dashboard
// ---------------------------------------------------------------------------
export interface BhwHomeData {
  purok: Purok | null;
  pulse: PurokPulse | null;
  assigned: Incident[];
  dueSources: WaterSource[];
  stationsDue: RefillingStation[];
  desludgeDue: SanitationRecord[];
  advisories: Advisory[];
  testsThisMonth: number;
  unread: number;
}

export async function bhwHome(user: SessionUser): Promise<BhwHomeData> {
  const purok = user.purokId ? await puroksRepo.get(user.purokId) : null;
  const monthStart = new Date();
  monthStart.setDate(1);
  monthStart.setHours(0, 0, 0, 0);

  const [incidents, sources, stations, sanitation, advisories, tests, unread] = await Promise.all([
    data.list<Incident>('incidents', {
      where: (incident) =>
        (incident.assignedTo === user.id || (!!purok && incident.purokId === purok.id)) &&
        isOpenIncident(incident),
      sortBy: (a, b) => b.createdAt.localeCompare(a.createdAt),
    }),
    data.list<WaterSource>('water_sources', {
      where: (source) => (purok ? source.purokId === purok.id : true) && source.isActive,
    }),
    data.list<RefillingStation>('refilling_stations', {
      where: (station) => (purok ? station.purokId === purok.id : true) && station.isActive,
    }),
    data.list<SanitationRecord>('sanitation_records', {
      where: (record) => (purok ? record.purokId === purok.id : true),
    }),
    listActiveAdvisories(purok?.id),
    data.list<WaterTest>('water_tests', {
      where: (test) =>
        (!purok || test.purokId === purok.id) &&
        new Date(test.testedAt).getTime() >= monthStart.getTime(),
    }),
    data.list<AppNotification>('notifications', {
      where: (notification) => notification.userId === user.id && !notification.isRead,
    }),
  ]);

  const dueCutoff = Date.now() - 30 * DAY;
  const dueSources = sources
    .filter((source) => !source.lastTestDate || new Date(source.lastTestDate).getTime() < dueCutoff)
    .sort((a, b) => (a.lastTestDate ?? '').localeCompare(b.lastTestDate ?? ''));

  const stationsDue = stations
    .filter(
      (station) =>
        !station.lastInspectionAt || new Date(station.lastInspectionAt).getTime() < dueCutoff,
    )
    .sort((a, b) => (a.lastInspectionAt ?? '').localeCompare(b.lastInspectionAt ?? ''));

  const desludgeCutoff = Date.now() + 30 * DAY;
  const desludgeDue = sanitation
    .filter(
      (record) =>
        record.septicStatus === 'overdue' ||
        record.septicStatus === 'due_soon' ||
        (!!record.nextDesludgeDue &&
          new Date(record.nextDesludgeDue).getTime() <= desludgeCutoff),
    )
    .sort((a, b) => (a.nextDesludgeDue ?? '').localeCompare(b.nextDesludgeDue ?? ''));

  return {
    purok,
    pulse: purok ? await pulseForPurok(purok) : null,
    assigned: incidents.filter((incident) => incident.assignedTo === user.id),
    dueSources,
    stationsDue,
    desludgeDue,
    advisories: advisories.slice(0, 2),
    testsThisMonth: tests.length,
    unread: unread.length,
  };
}

// ---------------------------------------------------------------------------
// Admin dashboard
// ---------------------------------------------------------------------------
export interface AdminHomeData {
  kpis: DashboardKpis;
  latest: Incident[];
  pulses: PurokPulse[];
  pendingUsers: User[];
  advisories: Advisory[];
  sourcesUnsafe: WaterSource[];
}

export async function adminHome(): Promise<AdminHomeData> {
  const [incidents, sources, ratings, stations, illnesses, advisories, pendingUsers, pulses] =
    await Promise.all([
      data.list<Incident>('incidents', { sortBy: (a, b) => b.createdAt.localeCompare(a.createdAt) }),
      data.list<WaterSource>('water_sources'),
      data.list<WaterRating>('water_ratings', { where: (rating) => rating.ratingDate === todayIso() }),
      data.list<RefillingStation>('refilling_stations'),
      data.list<IllnessCase>('illness_cases'),
      listActiveAdvisories(),
      data.list<User>('users', { where: (user) => user.status === 'pending' }),
      allPurokPulses(),
    ]);

  const resolved = incidents.filter((incident) => incident.resolvedAt);
  const avgResolutionHours = resolved.length
    ? Math.round(
        resolved.reduce(
          (sum, incident) =>
            sum +
            (new Date(incident.resolvedAt!).getTime() - new Date(incident.createdAt).getTime()) /
              3_600_000,
          0,
        ) / resolved.length,
      )
    : null;

  const fourWeeksAgo = new Date(Date.now() - 28 * DAY).toISOString().slice(0, 10);
  const illnessCases4w = illnesses
    .filter((illness) => illness.onsetWeek >= fourWeeksAgo)
    .reduce((sum, illness) => sum + illness.caseCount, 0);

  const kpis: DashboardKpis = {
    activeIncidents: incidents.filter(isOpenIncident).length,
    pendingReports: incidents.filter((incident) => incident.status === 'submitted').length,
    unsafeSources: sources.filter((source) => source.status === 'unsafe').length,
    ratingsToday: ratings.length,
    avgResolutionHours,
    activeAdvisories: advisories.length,
    nonCompliantStations: stations.filter((station) => station.badge === 'non_compliant').length,
    illnessCases4w,
  };

  return {
    kpis,
    latest: incidents.slice(0, 6),
    pulses,
    pendingUsers,
    advisories: advisories.slice(0, 3),
    sourcesUnsafe: sources.filter((source) => source.status === 'unsafe'),
  };
}
