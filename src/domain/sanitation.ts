import type {
  Household,
  Incident,
  Purok,
  SanitationRecord,
  SanitationScorecard,
  SepticStatus,
  ToiletType,
} from '@/data/types';
import { todayIso } from '@/lib/format';

const SANITATION_CATEGORIES = new Set([
  'clogged_drainage',
  'open_defecation',
  'overflowing_septic',
  'dirty_water',
]);

const DAY = 86_400_000;

export function latestSanitationByHousehold(records: SanitationRecord[]): Map<string, SanitationRecord> {
  const latest = new Map<string, SanitationRecord>();
  records.forEach((record) => {
    const current = latest.get(record.householdId);
    if (
      !current ||
      record.surveyDate > current.surveyDate ||
      (record.surveyDate === current.surveyDate && record.updatedAt > current.updatedAt)
    ) {
      latest.set(record.householdId, record);
    }
  });
  return latest;
}

export function addYears(dateIso: string, years: number): string {
  const date = new Date(`${dateIso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(date.getTime())) return dateIso;
  date.setUTCFullYear(date.getUTCFullYear() + years);
  return date.toISOString().slice(0, 10);
}

export function nextDesludgeDue(
  lastDesludgeOn: string | null,
  fallbackDate: string,
  intervalYears: number,
): string {
  return addYears(lastDesludgeOn ?? fallbackDate, intervalYears || 5);
}

export function septicStatusFor(
  toiletType: ToiletType,
  nextDue: string | null,
  today = todayIso(),
): SepticStatus {
  if (toiletType === 'none') return 'none';
  if (!nextDue) return 'unknown';
  if (nextDue <= today) return 'overdue';
  const soon = new Date(`${today}T12:00:00Z`);
  soon.setUTCDate(soon.getUTCDate() + 180);
  if (nextDue <= soon.toISOString().slice(0, 10)) return 'due_soon';
  return 'ok';
}

export function desludgeDaysLeft(record: Pick<SanitationRecord, 'nextDesludgeDue'>): number | null {
  if (!record.nextDesludgeDue) return null;
  const due = new Date(`${record.nextDesludgeDue.slice(0, 10)}T23:59:59`);
  if (Number.isNaN(due.getTime())) return null;
  return Math.ceil((due.getTime() - Date.now()) / DAY);
}

export function isDesludgeDue(record: Pick<SanitationRecord, 'septicStatus' | 'nextDesludgeDue'>): boolean {
  if (record.septicStatus === 'overdue' || record.septicStatus === 'due_soon') return true;
  const days = desludgeDaysLeft(record);
  return days != null && days <= 30;
}

export function scorecardsFor(
  puroks: Purok[],
  households: Household[],
  records: SanitationRecord[],
  incidents: Incident[],
): SanitationScorecard[] {
  const latest = latestSanitationByHousehold(records);

  return puroks.map((purok) => {
    const purokHouseholds = households.filter((household) => household.purokId === purok.id);
    const purokRecords = purokHouseholds
      .map((household) => latest.get(household.id))
      .filter((record): record is SanitationRecord => !!record);
    const withToilet = purokHouseholds.filter(
      (household) => household.toiletType === 'sanitary' || household.toiletType === 'shared',
    ).length;
    const sanitationIncidents = incidents.filter(
      (incident) => incident.purokId === purok.id && SANITATION_CATEGORIES.has(incident.category),
    );
    const lastSurveyDate = purokRecords.reduce<string | null>(
      (latestDate, record) =>
        !latestDate || record.surveyDate > latestDate ? record.surveyDate : latestDate,
      null,
    );

    return {
      purokId: purok.id,
      code: purok.code,
      purokName: purok.name,
      households: purokHouseholds.length,
      householdsWithToilet: withToilet,
      toiletCoveragePct: purokHouseholds.length
        ? Math.round((1000 * withToilet) / purokHouseholds.length) / 10
        : null,
      drainageIssues: purokRecords.filter((record) => record.drainageIssue).length,
      openDefecationSites: purokRecords.filter((record) => record.openDefecationObserved).length,
      desludgingOverdue: purokRecords.filter(
        (record) => record.septicStatus === 'overdue' || isDesludgeDue(record),
      ).length,
      pendingSanitationReports: sanitationIncidents.filter(
        (incident) => incident.status !== 'resolved' && incident.status !== 'closed',
      ).length,
      resolvedSanitationReports: sanitationIncidents.filter(
        (incident) => incident.status === 'resolved' || incident.status === 'closed',
      ).length,
      lastSurveyDate,
    };
  });
}
