import { data } from '@/data/adapters';
import type {
  AppNotification,
  ChecklistItem,
  Purok,
  RefillingStation,
  SessionUser,
  StationInspection,
  User,
  WaterSource,
} from '@/data/types';
import { AppError } from '@/data/types';
import { blankChecklist, displayBadge, isInspectionDue, stationScoreRank } from '@/domain/station';
import { checklistScore, stationBadge } from '@/domain/thresholds';
import { newId } from '@/lib/id';
import { notificationsRepo } from './notifications';
import { puroksRepo } from './puroks';
import { settingsRepo } from './settings';
import { usersRepo } from './users';

export interface StationInput {
  code?: string;
  name: string;
  ownerName?: string | null;
  contactNumber?: string | null;
  purokId: string;
  addressLine?: string | null;
  gpsLat?: number | null;
  gpsLng?: number | null;
  permitNo?: string | null;
  permitStatus: RefillingStation['permitStatus'];
  permitExpiresOn?: string | null;
  sourceId?: string | null;
  isActive: boolean;
}

export interface InspectionInput {
  checklist: ChecklistItem[];
  remarks?: string | null;
  photoPaths?: string[];
}

export interface StationDetail {
  station: RefillingStation;
  purok: Purok | null;
  inspections: StationInspection[];
  inspectors: User[];
  puroks: Purok[];
  source: WaterSource | null;
}

const nowIso = () => new Date().toISOString();
const nowStamp = () => {
  const now = nowIso();
  return { createdAt: now, updatedAt: now, deletedAt: null };
};

const nullableText = (value?: string | null): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

function validateStation(input: StationInput): void {
  if (!input.name.trim()) {
    throw new AppError('station_name_required', 'Add the station name.');
  }
  if (!input.purokId) {
    throw new AppError('station_purok_required', 'Choose a purok.');
  }
  if (!['valid', 'pending', 'expired', 'none'].includes(input.permitStatus)) {
    throw new AppError('station_permit_invalid', 'Choose a valid permit status.');
  }
  if (input.gpsLat != null && (input.gpsLat < -90 || input.gpsLat > 90)) {
    throw new AppError('station_coords_invalid', 'Enter a valid latitude.');
  }
  if (input.gpsLng != null && (input.gpsLng < -180 || input.gpsLng > 180)) {
    throw new AppError('station_coords_invalid', 'Enter a valid longitude.');
  }
}

async function nextStationCode(purok: Purok): Promise<string> {
  const rows = await data.list<RefillingStation>('refilling_stations', {
    where: (station) => station.purokId === purok.id,
  });
  const next = rows.length + 1;
  return `ST-${purok.code}-${String(next).padStart(2, '0')}`;
}

async function loadInspections(stationId: string): Promise<StationInspection[]> {
  return data.list<StationInspection>('station_inspections', {
    where: (inspection) => inspection.stationId === stationId && !inspection.deletedAt,
    sortBy: (a, b) => b.inspectedAt.localeCompare(a.inspectedAt),
  });
}

async function loadDetail(stationId: string, user: SessionUser): Promise<StationDetail | null> {
  const station = await data.get<RefillingStation>('refilling_stations', stationId);
  if (!station) return null;
  if (user.role === 'bhw' && station.purokId !== user.purokId) return null;
  if (user.role === 'resident' && !station.isActive) return null;

  const [puroks, inspections, staff] = await Promise.all([
    puroksRepo.list(),
    loadInspections(station.id),
    usersRepo.staff(),
  ]);
  const source = station.sourceId
    ? await data.get<WaterSource>('water_sources', station.sourceId)
    : null;

  return {
    station,
    purok: puroks.find((purok) => purok.id === station.purokId) ?? null,
    inspections,
    inspectors: staff,
    puroks,
    source,
  };
}

async function notifyBadInspection(station: RefillingStation, inspection: StationInspection): Promise<void> {
  if (inspection.badge !== 'non_compliant') return;
  const admins = (await usersRepo.byRole('admin')).filter((user) => user.status === 'active');
  await Promise.all(
    admins.map((admin) =>
      notificationsRepo.create({
        userId: admin.id,
        type: 'system',
        title: `Station needs follow-up: ${station.name}`,
        body: `Checklist score ${inspection.score ?? 0}% — ${inspection.remarks ?? 'Non-compliant station inspection.'}`,
        entityType: 'station',
        entityId: station.id,
        actionUrl: `/admin/stations/${station.id}`,
        isRead: false,
        readAt: null,
        pushSentAt: nowIso(),
        smsSentAt: null,
      } satisfies Omit<AppNotification, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>),
    ),
  );
}

export const stationsRepo = {
  async listFor(user: SessionUser): Promise<RefillingStation[]> {
    const rows = await data.list<RefillingStation>('refilling_stations');
    const scoped =
      user.role === 'admin'
        ? rows
        : user.role === 'bhw'
          ? rows.filter((station) => station.isActive && station.purokId === user.purokId)
          : rows.filter((station) => station.isActive);
    return [...scoped].sort(
      (a, b) =>
        stationScoreRank(displayBadge(a)) - stationScoreRank(displayBadge(b)) ||
        a.code.localeCompare(b.code),
    );
  },

  async getVisible(stationId: string, user: SessionUser): Promise<RefillingStation | null> {
    const station = await data.get<RefillingStation>('refilling_stations', stationId);
    if (!station) return null;
    if (user.role === 'bhw' && (!station.isActive || station.purokId !== user.purokId)) return null;
    if (user.role === 'resident' && !station.isActive) return null;
    return station;
  },

  detail(stationId: string, user: SessionUser): Promise<StationDetail | null> {
    return loadDetail(stationId, user);
  },

  inspections(stationId: string): Promise<StationInspection[]> {
    return loadInspections(stationId);
  },

  checklistTemplate(): ChecklistItem[] {
    return blankChecklist();
  },

  async create(user: SessionUser, input: StationInput): Promise<RefillingStation> {
    if (user.role !== 'admin') {
      throw new AppError('station_admin_only', 'Only a barangay admin can add a station.');
    }
    validateStation(input);
    const purok = await puroksRepo.get(input.purokId);
    if (!purok) throw new AppError('station_purok_required', 'Choose a purok.');
    const code = input.code?.trim() || (await nextStationCode(purok));
    const duplicate = await data.list<RefillingStation>('refilling_stations', {
      where: (station) => station.code.toLowerCase() === code.toLowerCase(),
      limit: 1,
    });
    if (duplicate.length) {
      throw new AppError('station_code_taken', 'That station code is already in use.');
    }

    const latitude = input.gpsLat ?? purok.centroidLat;
    const longitude = input.gpsLng ?? purok.centroidLng;
    return data.insert<RefillingStation>('refilling_stations', {
      id: newId(),
      code,
      name: input.name.trim(),
      ownerName: nullableText(input.ownerName),
      contactNumber: nullableText(input.contactNumber),
      purokId: input.purokId,
      addressLine: nullableText(input.addressLine),
      gpsLat: latitude,
      gpsLng: longitude,
      permitNo: nullableText(input.permitNo),
      permitStatus: input.permitStatus,
      permitExpiresOn: input.permitExpiresOn || null,
      lastInspectionAt: null,
      checklistScore: null,
      badge: 'for_improvement',
      communityRating: 0,
      ratingCount: 0,
      sourceId: input.sourceId || null,
      photoPath: null,
      isActive: input.isActive,
      ...nowStamp(),
    });
  },

  async update(user: SessionUser, stationId: string, input: StationInput): Promise<RefillingStation> {
    if (user.role !== 'admin') {
      throw new AppError('station_admin_only', 'Only a barangay admin can edit a station.');
    }
    validateStation(input);
    const station = await data.get<RefillingStation>('refilling_stations', stationId);
    if (!station) throw new AppError('station_missing', 'That station could not be found.');
    return data.update<RefillingStation>('refilling_stations', stationId, {
      name: input.name.trim(),
      ownerName: nullableText(input.ownerName),
      contactNumber: nullableText(input.contactNumber),
      purokId: input.purokId,
      addressLine: nullableText(input.addressLine),
      gpsLat: input.gpsLat ?? station.gpsLat,
      gpsLng: input.gpsLng ?? station.gpsLng,
      permitNo: nullableText(input.permitNo),
      permitStatus: input.permitStatus,
      permitExpiresOn: input.permitExpiresOn || null,
      sourceId: input.sourceId || null,
      isActive: input.isActive,
      updatedAt: nowIso(),
    });
  },

  async saveInspection(
    user: SessionUser,
    stationId: string,
    input: InspectionInput,
  ): Promise<{ station: RefillingStation; inspection: StationInspection }> {
    if (user.role !== 'bhw' && user.role !== 'admin') {
      throw new AppError('station_staff_only', 'Only barangay staff can inspect a station.');
    }
    const station = await data.get<RefillingStation>('refilling_stations', stationId);
    if (!station) throw new AppError('station_missing', 'That station could not be found.');
    if (user.role === 'bhw' && (!station.isActive || station.purokId !== user.purokId)) {
      throw new AppError('station_outside_purok', 'You can only inspect stations in your assigned purok.');
    }
    if (!input.checklist.length) {
      throw new AppError('station_checklist_required', 'Complete the checklist before saving.');
    }

    const compliantMin = await settingsRepo.number('stations.compliant_min', 90);
    const improvementMin = await settingsRepo.number('stations.improvement_min', 75);
    const score = checklistScore(input.checklist);
    const badge = stationBadge(score, compliantMin, improvementMin);
    const now = nowIso();
    const inspection = await data.insert<StationInspection>('station_inspections', {
      id: newId(),
      stationId,
      inspectorId: user.id,
      inspectedAt: now,
      checklist: input.checklist,
      score,
      badge,
      waterTestId: null,
      photoPaths: input.photoPaths ?? [],
      remarks: nullableText(input.remarks),
      ...nowStamp(),
    });
    const updated = await data.update<RefillingStation>('refilling_stations', stationId, {
      checklistScore: score,
      badge,
      lastInspectionAt: now,
      updatedAt: now,
    });
    await notifyBadInspection(updated, inspection);
    return { station: updated, inspection };
  },

  async dueForPurok(purokId: string | null): Promise<RefillingStation[]> {
    const rows = await data.list<RefillingStation>('refilling_stations', {
      where: (station) =>
        station.isActive && (!purokId || station.purokId === purokId) && isInspectionDue(station),
      sortBy: (a, b) => (a.lastInspectionAt ?? '').localeCompare(b.lastInspectionAt ?? ''),
    });
    return rows;
  },
};
