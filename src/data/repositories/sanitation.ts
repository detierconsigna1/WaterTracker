import { data } from '@/data/adapters';
import type {
  Household,
  Incident,
  Purok,
  SanitationRecord,
  SanitationScorecard,
  SessionUser,
  SepticStatus,
  ToiletType,
} from '@/data/types';
import { AppError } from '@/data/types';
import {
  isDesludgeDue,
  latestSanitationByHousehold,
  nextDesludgeDue,
  scorecardsFor,
  septicStatusFor,
} from '@/domain/sanitation';
import { newId } from '@/lib/id';
import { todayIso } from '@/lib/format';

export interface SurveyInput {
  surveyDate: string;
  toiletType: ToiletType;
  toiletShared: boolean;
  drainageIssue: boolean;
  openDefecationObserved: boolean;
  lastDesludgeOn?: string | null;
  notes?: string | null;
  photoPath?: string | null;
}

export interface SanitationHouseholdRow {
  household: Household;
  latest: SanitationRecord | null;
  status: SepticStatus;
}

export interface SanitationDetail {
  household: Household;
  purok: Purok | null;
  records: SanitationRecord[];
  latest: SanitationRecord | null;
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

function validateSurvey(input: SurveyInput): void {
  if (!input.surveyDate) {
    throw new AppError('sanitation_date_required', 'Choose the survey date.');
  }
  if (!['sanitary', 'shared', 'unsanitary', 'none', 'unknown'].includes(input.toiletType)) {
    throw new AppError('sanitation_toilet_required', 'Choose a toilet type.');
  }
  if (input.lastDesludgeOn && input.lastDesludgeOn > todayIso()) {
    throw new AppError('sanitation_desludge_future', 'The last desludging date cannot be in the future.');
  }
  if (input.notes && input.notes.trim().length > 500) {
    throw new AppError('sanitation_notes_too_long', 'Keep the notes under 500 characters.');
  }
}

async function loadRecordsForHousehold(householdId: string): Promise<SanitationRecord[]> {
  return data.list<SanitationRecord>('sanitation_records', {
    where: (record) => record.householdId === householdId && !record.deletedAt,
    sortBy: (a, b) => b.surveyDate.localeCompare(a.surveyDate),
  });
}

export const sanitationRepo = {
  async listFor(user: SessionUser): Promise<SanitationRecord[]> {
    const rows = await data.list<SanitationRecord>('sanitation_records', {
      where: (record) => {
        if (user.role === 'admin') return true;
        if (user.role === 'bhw') return record.purokId === user.purokId;
        return record.householdId === user.householdId;
      },
      sortBy: (a, b) => b.surveyDate.localeCompare(a.surveyDate),
    });
    return rows;
  },

  async scorecards(): Promise<SanitationScorecard[]> {
    const [puroks, households, records, incidents] = await Promise.all([
      data.list<Purok>('puroks', { sortBy: (a, b) => a.sortOrder - b.sortOrder }),
      data.list<Household>('households'),
      data.list<SanitationRecord>('sanitation_records'),
      data.list<Incident>('incidents'),
    ]);
    return scorecardsFor(puroks, households, records, incidents);
  },

  async householdsFor(user: SessionUser): Promise<SanitationHouseholdRow[]> {
    const [households, records] = await Promise.all([
      data.list<Household>('households', {
        where: (household) => {
          if (user.role === 'admin') return true;
          if (user.role === 'bhw') return household.purokId === user.purokId;
          return household.id === user.householdId;
        },
        sortBy: (a, b) => a.code.localeCompare(b.code),
      }),
      this.listFor(user),
    ]);
    const latest = latestSanitationByHousehold(records);
    return households.map((household) => {
      const record = latest.get(household.id) ?? null;
      return {
        household,
        latest: record,
        status: record?.septicStatus ?? (household.toiletType === 'none' ? 'none' : 'unknown'),
      };
    });
  },

  async detailForHousehold(householdId: string, user: SessionUser): Promise<SanitationDetail | null> {
    const household = await data.get<Household>('households', householdId);
    if (!household) return null;
    if (user.role === 'bhw' && household.purokId !== user.purokId) return null;
    if (user.role === 'resident' && household.id !== user.householdId) return null;
    const [records, puroks] = await Promise.all([
      loadRecordsForHousehold(householdId),
      data.list<Purok>('puroks'),
    ]);
    return {
      household,
      purok: puroks.find((purok) => purok.id === household.purokId) ?? null,
      records,
      latest: records[0] ?? null,
    };
  },

  async dueHouseholds(user: SessionUser): Promise<SanitationHouseholdRow[]> {
    const rows = await this.householdsFor(user);
    return rows
      .filter((row) => (row.latest ? isDesludgeDue(row.latest) : false))
      .sort((a, b) => (a.latest?.nextDesludgeDue ?? '').localeCompare(b.latest?.nextDesludgeDue ?? ''));
  },

  async saveSurvey(
    user: SessionUser,
    householdId: string,
    input: SurveyInput,
  ): Promise<{ record: SanitationRecord; household: Household }> {
    if (user.role !== 'bhw' && user.role !== 'admin') {
      throw new AppError('sanitation_staff_only', 'Only barangay staff can record a survey.');
    }
    validateSurvey(input);
    const household = await data.get<Household>('households', householdId);
    if (!household) {
      throw new AppError('sanitation_household_missing', 'That household could not be found.');
    }
    if (user.role === 'bhw' && household.purokId !== user.purokId) {
      throw new AppError('sanitation_outside_purok', 'You can only survey households in your assigned purok.');
    }

    const existing = await data.list<SanitationRecord>('sanitation_records', {
      where: (record) =>
        record.householdId === householdId &&
        record.surveyDate === input.surveyDate &&
        !record.deletedAt,
      limit: 1,
    });
    const previous = existing[0] ?? null;
    const lastDesludgeOn =
      input.lastDesludgeOn || previous?.lastDesludgeOn || household.lastDesludgeOn || null;
    const due = nextDesludgeDue(
      lastDesludgeOn,
      input.surveyDate,
      household.desludgeIntervalYears,
    );
    const septicStatus = septicStatusFor(input.toiletType, due, input.surveyDate);
    const now = nowIso();

    const patch = {
      surveyedBy: user.id,
      surveyDate: input.surveyDate,
      toiletType: input.toiletType,
      toiletShared: input.toiletShared,
      drainageIssue: input.drainageIssue,
      openDefecationObserved: input.openDefecationObserved,
      septicStatus,
      lastDesludgeOn,
      nextDesludgeDue: due,
      notes: nullableText(input.notes),
      photoPath: input.photoPath ?? null,
      updatedAt: now,
    };

    const record = previous
      ? await data.update<SanitationRecord>('sanitation_records', previous.id, patch)
      : await data.insert<SanitationRecord>('sanitation_records', {
          id: newId(),
          householdId,
          purokId: household.purokId,
          ...patch,
          ...nowStamp(),
        });

    const updatedHousehold = await data.update<Household>('households', householdId, {
      toiletType: input.toiletType,
      lastDesludgeOn: lastDesludgeOn ?? household.lastDesludgeOn,
      updatedAt: now,
    });

    return { record, household: updatedHousehold };
  },
};
