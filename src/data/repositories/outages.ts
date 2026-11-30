import { data } from '@/data/adapters';
import type {
  AppNotification,
  Outage,
  OutageChoice,
  OutageConfirmation,
  OutageStatus,
  OutageType,
  Purok,
  SessionUser,
  User,
} from '@/data/types';
import { AppError } from '@/data/types';
import { outageCounts, recalcOutage, sortOutages, type OutageCounts } from '@/domain/outage';
import { newId } from '@/lib/id';
import { formatDateTime } from '@/lib/format';
import { notificationsRepo } from './notifications';
import { puroksRepo } from './puroks';
import { usersRepo } from './users';

export interface OutageInput {
  type: OutageType;
  status: OutageStatus;
  title: string;
  reason?: string | null;
  affectedPurokIds: string[];
  affectedAreas?: string | null;
  startsAt: string;
  etaAt?: string | null;
}

export interface OutageDetail {
  outage: Outage;
  puroks: Purok[];
  confirmations: OutageConfirmation[];
  myConfirmation: OutageConfirmation | null;
  counts: OutageCounts;
}

export interface ConfirmOutageResult {
  outage: Outage;
  confirmation: OutageConfirmation;
  counts: OutageCounts;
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

function validateOutage(input: OutageInput): void {
  if (!input.title.trim()) {
    throw new AppError('outage_title_required', 'Add a title for the interruption.');
  }
  if (input.title.trim().length > 160) {
    throw new AppError('outage_title_too_long', 'Keep the title under 160 characters.');
  }
  const start = new Date(input.startsAt);
  if (Number.isNaN(start.getTime())) {
    throw new AppError('outage_start_invalid', 'Choose a valid start time.');
  }
  if (input.etaAt) {
    const eta = new Date(input.etaAt);
    if (Number.isNaN(eta.getTime()) || eta.getTime() < start.getTime()) {
      throw new AppError('outage_eta_invalid', 'The ETA must be after the start time.');
    }
  }
  if (input.reason && input.reason.trim().length > 500) {
    throw new AppError('outage_reason_too_long', 'Keep the reason under 500 characters.');
  }
}

async function nextRefNo(): Promise<string> {
  const rows = await data.list<Outage>('outages');
  const year = new Date().getFullYear();
  const highest = rows.reduce((max, row) => {
    const match = row.refNo.match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `OUT-${year}-${String(highest + 1).padStart(4, '0')}`;
}

async function notifyOutage(outage: Outage): Promise<void> {
  const users = await usersRepo.list();
  const recipients = users.filter(
    (user) =>
      user.status === 'active' &&
      (outage.affectedPurokIds.length === 0 ||
        (!!user.purokId && outage.affectedPurokIds.includes(user.purokId))),
  );
  const title = outage.title;
  const body =
    outage.reason?.trim() ||
    (outage.affectedPurokIds.length === 0
      ? 'Water service interruption for the whole barangay.'
      : 'Water service interruption in your area.');
  await Promise.all(
    recipients.map((user) =>
      notificationsRepo.create({
        userId: user.id,
        type: 'outage',
        title,
        body,
        entityType: 'outage',
        entityId: outage.id,
        actionUrl: user.roleId === 'admin' ? '/admin/outages' : '/resident/outages',
        isRead: false,
        readAt: null,
        pushSentAt: nowIso(),
        smsSentAt: null,
      } satisfies Omit<AppNotification, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>),
    ),
  );
}

async function loadDetail(outageId: string, user: SessionUser): Promise<OutageDetail | null> {
  const outage = await data.get<Outage>('outages', outageId);
  if (!outage) return null;
  const [puroks, confirmations] = await Promise.all([
    puroksRepo.list(),
    data.list<OutageConfirmation>('outage_confirmations', {
      where: (row) => row.outageId === outageId && !row.deletedAt,
      sortBy: (a, b) => b.createdAt.localeCompare(a.createdAt),
    }),
  ]);
  return {
    outage,
    puroks,
    confirmations,
    myConfirmation: confirmations.find((row) => row.userId === user.id) ?? null,
    counts: outageCounts(confirmations),
  };
}

export const outagesRepo = {
  async listFor(_user: SessionUser): Promise<Outage[]> {
    const rows = await data.list<Outage>('outages');
    return [...rows].sort(sortOutages);
  },

  get(id: string): Promise<Outage | null> {
    return data.get<Outage>('outages', id);
  },

  detail(outageId: string, user: SessionUser): Promise<OutageDetail | null> {
    return loadDetail(outageId, user);
  },

  async detailAll(user: SessionUser): Promise<OutageDetail[]> {
    const outages = await this.listFor(user);
    const details = await Promise.all(outages.map((outage) => loadDetail(outage.id, user)));
    return details.filter((detail): detail is OutageDetail => !!detail);
  },

  async create(user: SessionUser, input: OutageInput): Promise<Outage> {
    if (user.role !== 'admin') {
      throw new AppError('outage_admin_only', 'Only a barangay admin can post an interruption.');
    }
    validateOutage(input);
    const now = nowIso();
    const outage: Outage = {
      id: newId(),
      refNo: await nextRefNo(),
      type: input.type,
      status: input.status,
      title: input.title.trim(),
      reason: nullableText(input.reason),
      affectedPurokIds: input.affectedPurokIds,
      affectedAreas: nullableText(input.affectedAreas),
      startsAt: input.startsAt,
      etaAt: input.etaAt ?? null,
      restoredAt: input.status === 'restored' ? now : null,
      etaRevisions: 0,
      createdBy: user.id,
      ...nowStamp(),
    };
    const saved = await data.insert<Outage>('outages', outage);
    if (saved.status !== 'cancelled') await notifyOutage(saved);
    return saved;
  },

  async update(
    user: SessionUser,
    outageId: string,
    input: OutageInput,
  ): Promise<Outage> {
    if (user.role !== 'admin') {
      throw new AppError('outage_admin_only', 'Only a barangay admin can update an interruption.');
    }
    validateOutage(input);
    const existing = await data.get<Outage>('outages', outageId);
    if (!existing) {
      throw new AppError('outage_missing', 'That interruption could not be found.');
    }
    const etaChanged = (existing.etaAt ?? '') !== (input.etaAt ?? '');
    const now = nowIso();
    return data.update<Outage>('outages', outageId, {
      type: input.type,
      status: input.status,
      title: input.title.trim(),
      reason: nullableText(input.reason),
      affectedPurokIds: input.affectedPurokIds,
      affectedAreas: nullableText(input.affectedAreas),
      startsAt: input.startsAt,
      etaAt: input.etaAt ?? null,
      restoredAt:
        input.status === 'restored'
          ? existing.restoredAt ?? now
          : input.status === 'cancelled'
            ? existing.restoredAt
            : null,
      etaRevisions: etaChanged ? existing.etaRevisions + 1 : existing.etaRevisions,
      updatedAt: now,
    });
  },

  async confirm(
    user: SessionUser,
    outageId: string,
    choice: OutageChoice,
    note?: string | null,
  ): Promise<ConfirmOutageResult> {
    const outage = await data.get<Outage>('outages', outageId);
    if (!outage) {
      throw new AppError('outage_missing', 'That interruption could not be found.');
    }
    if (outage.status === 'cancelled') {
      throw new AppError('outage_closed', 'This interruption was cancelled.');
    }
    const trimmedNote = nullableText(note);
    if (trimmedNote && trimmedNote.length > 240) {
      throw new AppError('outage_note_too_long', 'Keep your note under 240 characters.');
    }

    const existing = await data.list<OutageConfirmation>('outage_confirmations', {
      where: (row) => row.outageId === outageId && row.userId === user.id && !row.deletedAt,
      limit: 1,
    });

    let confirmation: OutageConfirmation;
    if (existing[0]) {
      confirmation = await data.update<OutageConfirmation>('outage_confirmations', existing[0].id, {
        choice,
        note: trimmedNote,
        purokId: user.purokId,
        householdId: user.householdId,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });
    } else {
      confirmation = await data.insert<OutageConfirmation>('outage_confirmations', {
        id: newId(),
        outageId,
        userId: user.id,
        householdId: user.householdId,
        purokId: user.purokId,
        choice,
        note: trimmedNote,
        ...nowStamp(),
      });
    }

    const confirmations = await data.list<OutageConfirmation>('outage_confirmations', {
      where: (row) => row.outageId === outageId && !row.deletedAt,
    });
    const patch = recalcOutage(outage, confirmations);
    const updated = patch
      ? await data.update<Outage>('outages', outageId, { ...patch, updatedAt: nowIso() })
      : outage;

    return {
      outage: updated,
      confirmation,
      counts: outageCounts(confirmations),
    };
  },

  async activeForPurok(purokId: string | null): Promise<Outage[]> {
    const rows = await data.list<Outage>('outages');
    return rows
      .filter(
        (outage) =>
          (outage.status === 'ongoing' || outage.status === 'upcoming') &&
          (outage.affectedPurokIds.length === 0 ||
            (!!purokId && outage.affectedPurokIds.includes(purokId))),
      )
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  },
};
