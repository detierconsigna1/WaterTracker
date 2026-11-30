import { data } from '@/data/adapters';
import type {
  AppNotification,
  BacteriaResult,
  LabResult,
  SessionUser,
  SourceStatus,
  SourceType,
  WaterSource,
  WaterTest,
} from '@/data/types';
import { AppError } from '@/data/types';
import {
  parseSourceQrPayload,
  sourceStatusNote,
} from '@/domain/source';
import { evaluateTest } from '@/domain/thresholds';
import { formatDateTime, todayIso } from '@/lib/format';
import { newId } from '@/lib/id';
import { notificationsRepo } from './notifications';
import { puroksRepo } from './puroks';
import { settingsRepo } from './settings';
import { usersRepo } from './users';

export interface SourceInput {
  name: string;
  type: SourceType;
  purokId: string;
  locationDesc?: string | null;
  gpsLat: number;
  gpsLng: number;
  operatorName?: string | null;
  operatorContact?: string | null;
  isPublic: boolean;
  isActive: boolean;
}

export interface TestInput {
  ph?: number | null;
  turbidityNtu?: number | null;
  chlorineMgL?: number | null;
  temperatureC?: number | null;
  h2sResult?: LabResult | null;
  bacteriaResult?: BacteriaResult | null;
  remarks?: string | null;
}

export interface SubmitTestResult {
  test: WaterTest;
  source: WaterSource;
  notified: number;
}

const byCode = (a: WaterSource, b: WaterSource) => a.code.localeCompare(b.code);

const nullableText = (value: string | null | undefined): string | null => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

function validateSource(input: SourceInput): void {
  if (!input.name.trim()) {
    throw new AppError('source_name_required', 'Enter a name for this water source.');
  }
  if (!input.purokId) {
    throw new AppError('source_purok_required', 'Choose the purok for this water source.');
  }
  if (
    !Number.isFinite(input.gpsLat) ||
    !Number.isFinite(input.gpsLng) ||
    input.gpsLat < -90 ||
    input.gpsLat > 90 ||
    input.gpsLng < -180 ||
    input.gpsLng > 180
  ) {
    throw new AppError('source_coords_invalid', 'Enter a valid latitude and longitude.');
  }
}

function validateTest(input: TestInput): void {
  const measured = [
    input.ph,
    input.turbidityNtu,
    input.chlorineMgL,
    input.h2sResult,
    input.bacteriaResult,
  ].some((value) => value != null);

  if (!measured) {
    throw new AppError('test_required', 'Enter at least one measurement.');
  }
  if (input.ph != null && (!Number.isFinite(input.ph) || input.ph < 0 || input.ph > 14)) {
    throw new AppError('test_ph_invalid', 'pH must be between 0 and 14.');
  }
  if (input.turbidityNtu != null && (!Number.isFinite(input.turbidityNtu) || input.turbidityNtu < 0)) {
    throw new AppError('test_number_invalid', 'Enter a valid number.');
  }
  if (input.chlorineMgL != null && (!Number.isFinite(input.chlorineMgL) || input.chlorineMgL < 0)) {
    throw new AppError('test_number_invalid', 'Enter a valid number.');
  }
  if (input.temperatureC != null && !Number.isFinite(input.temperatureC)) {
    throw new AppError('test_number_invalid', 'Enter a valid number.');
  }
  if ((input.remarks ?? '').trim().length > 300) {
    throw new AppError('test_remarks_too_long', 'Keep the remarks under 300 characters.');
  }
}

export const sourcesRepo = {
  listFor(user: SessionUser): Promise<WaterSource[]> {
    return data.list<WaterSource>('water_sources', {
      where: (source) => {
        if (user.role === 'admin') return true;
        if (user.role === 'bhw') return source.isActive && source.purokId === user.purokId;
        return source.isActive && source.isPublic;
      },
      sortBy: byCode,
    });
  },

  get(id: string): Promise<WaterSource | null> {
    return data.get<WaterSource>('water_sources', id);
  },

  async getVisible(id: string, user: SessionUser): Promise<WaterSource | null> {
    const source = await data.get<WaterSource>('water_sources', id);
    if (!source) return null;
    if (user.role === 'admin') return source;
    if (user.role === 'bhw') {
      return source.isActive && source.purokId === user.purokId ? source : null;
    }
    return source.isActive && source.isPublic ? source : null;
  },

  async byQr(raw: string): Promise<WaterSource | null> {
    const token = parseSourceQrPayload(raw).toLowerCase();
    if (!token) return null;
    const rows = await data.list<WaterSource>('water_sources');
    return (
      rows.find(
        (source) =>
          source.qrToken.toLowerCase() === token ||
          source.code.toLowerCase() === token ||
          source.id.toLowerCase() === token,
      ) ?? null
    );
  },

  tests(sourceId: string, limit = 12): Promise<WaterTest[]> {
    return data.list<WaterTest>('water_tests', {
      where: (test) => test.sourceId === sourceId,
      sortBy: (a, b) => b.testedAt.localeCompare(a.testedAt),
      limit,
    });
  },

  testsForSources(sourceIds: string[]): Promise<WaterTest[]> {
    if (sourceIds.length === 0) return Promise.resolve([]);
    const ids = new Set(sourceIds);
    return data.list<WaterTest>('water_tests', {
      where: (test) => ids.has(test.sourceId),
      sortBy: (a, b) => b.testedAt.localeCompare(a.testedAt),
    });
  },

  async create(user: SessionUser, input: SourceInput): Promise<WaterSource> {
    if (user.role !== 'admin') {
      throw new AppError('not_admin', 'Only a barangay admin can add water sources.');
    }
    validateSource(input);

    const purok = await puroksRepo.get(input.purokId);
    if (!purok) {
      throw new AppError('source_purok_required', 'Choose the purok for this water source.');
    }

    const existing = await data.list<WaterSource>('water_sources', {
      where: (source) => source.purokId === purok.id,
    });
    const used = new Set(existing.map((source) => source.code));
    let sequence = existing.length + 1;
    let code = `WS-${purok.code}-${String(sequence).padStart(2, '0')}`;
    while (used.has(code)) {
      sequence += 1;
      code = `WS-${purok.code}-${String(sequence).padStart(2, '0')}`;
    }

    const now = new Date().toISOString();
    const source: WaterSource = {
      id: newId(),
      code,
      qrToken: newId().replace(/-/g, ''),
      name: input.name.trim(),
      type: input.type,
      purokId: purok.id,
      locationDesc: nullableText(input.locationDesc),
      gpsLat: input.gpsLat,
      gpsLng: input.gpsLng,
      operatorName: nullableText(input.operatorName),
      operatorContact: nullableText(input.operatorContact),
      photoPath: null,
      status: 'unknown',
      statusNote: 'No test recorded yet.',
      lastTestDate: null,
      isPublic: input.isPublic,
      isActive: input.isActive,
      createdBy: user.id,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };

    return data.insert<WaterSource>('water_sources', source);
  },

  async update(id: string, user: SessionUser, input: SourceInput): Promise<WaterSource> {
    if (user.role !== 'admin') {
      throw new AppError('not_admin', 'Only a barangay admin can edit water sources.');
    }
    validateSource(input);
    const existing = await data.get<WaterSource>('water_sources', id);
    if (!existing) {
      throw new AppError('source_missing', 'That water source could not be found.');
    }

    return data.update<WaterSource>('water_sources', id, {
      name: input.name.trim(),
      type: input.type,
      locationDesc: nullableText(input.locationDesc),
      gpsLat: input.gpsLat,
      gpsLng: input.gpsLng,
      operatorName: nullableText(input.operatorName),
      operatorContact: nullableText(input.operatorContact),
      isPublic: input.isPublic,
      isActive: input.isActive,
    });
  },

  /**
   * Mirrors public.fn_evaluate_test() + the after-write trigger: compute the
   * status, cache it on the source, and notify residents only when unsafe.
   */
  async submitTest(user: SessionUser, sourceId: string, input: TestInput): Promise<SubmitTestResult> {
    if (user.role !== 'bhw' && user.role !== 'admin') {
      throw new AppError('not_staff', 'Only barangay staff can log a water test.');
    }

    const source = await data.get<WaterSource>('water_sources', sourceId);
    if (!source) {
      throw new AppError('source_missing', 'That water source could not be found.');
    }
    if (user.role === 'bhw' && (!source.isActive || source.purokId !== user.purokId)) {
      throw new AppError('source_outside_purok', 'You can only test sources in your assigned purok.');
    }

    validateTest(input);

    const thresholds = await settingsRepo.thresholds();
    const evaluation = evaluateTest(
      {
        ph: input.ph ?? null,
        turbidityNtu: input.turbidityNtu ?? null,
        chlorineMgL: input.chlorineMgL ?? null,
        h2sResult: input.h2sResult ?? null,
        bacteriaResult: input.bacteriaResult ?? null,
      },
      thresholds,
    );

    const now = new Date().toISOString();
    const test: WaterTest = {
      id: newId(),
      sourceId: source.id,
      purokId: source.purokId,
      testedBy: user.id,
      testedAt: now,
      ph: input.ph ?? null,
      turbidityNtu: input.turbidityNtu ?? null,
      chlorineMgL: input.chlorineMgL ?? null,
      temperatureC: input.temperatureC ?? null,
      h2sResult: input.h2sResult ?? null,
      bacteriaResult: input.bacteriaResult ?? null,
      status: evaluation.status,
      failedCriteria: evaluation.failed,
      remarks: nullableText(input.remarks),
      photoPath: null,
      gpsLat: source.gpsLat,
      gpsLng: source.gpsLng,
      clientId: newId(),
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    await data.insert<WaterTest>('water_tests', test);

    const updatedSource = await data.update<WaterSource>('water_sources', source.id, {
      status: evaluation.status,
      lastTestDate: todayIso(new Date(now)),
      statusNote: sourceStatusNote(evaluation.status, evaluation.failed),
    });

    let notified = 0;
    if (evaluation.status === 'unsafe') {
      const purokUsers = await usersRepo.byPurok(source.purokId);
      const residents = purokUsers.filter(
        (candidate) => candidate.roleId === 'resident' && candidate.status === 'active',
      );
      const title = `Unsafe water: ${source.name}`;
      const body =
        `Latest test on ${formatDateTime(now)} failed: ${evaluation.failed.join(', ')}. ` +
        'Please use boiled or bottled water until further notice.';
      await Promise.all(
        residents.map((resident) =>
          notificationsRepo.create({
            userId: resident.id,
            type: 'test_result',
            title,
            body,
            entityType: 'source',
            entityId: source.id,
            actionUrl: `/resident/water/${source.id}`,
            isRead: false,
            readAt: null,
            pushSentAt: now,
            smsSentAt: null,
          } satisfies Omit<AppNotification, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>),
        ),
      );
      notified = residents.length;
    }

    return { test, source: updatedSource, notified };
  },
};
