import { data } from '@/data/adapters';
import type {
  AppNotification,
  Incident,
  IncidentCategory,
  IncidentStatus,
  IncidentUpdate,
  Purok,
  SessionUser,
  UrgencyLevel,
  User,
} from '@/data/types';
import { AppError } from '@/data/types';
import {
  canManageIncident,
  canTransitionIncident,
  canViewIncident,
  incidentActionForStatus,
  isOpenIncident,
} from '@/domain/incident';
import { newId, ticketNumber } from '@/lib/id';
import { incidentDetailPath } from '@/routes/paths';
import { notificationsRepo } from './notifications';
import { puroksRepo } from './puroks';
import { usersRepo } from './users';

export interface ProbableIncidentInput {
  purok: Purok;
  category: IncidentCategory;
  urgency: UrgencyLevel;
  description: string;
  autoKey: string;
}

export interface IncidentInput {
  category: IncidentCategory;
  description: string;
  urgency: UrgencyLevel;
  photoPaths?: string[];
  gpsLat?: number | null;
  gpsLng?: number | null;
}

export interface IncidentFilters {
  status?: 'all' | 'open' | IncidentStatus;
  category?: 'all' | IncidentCategory;
  urgency?: 'all' | UrgencyLevel;
  purokId?: 'all' | string;
  assignedToMe?: boolean;
  search?: string;
}

export interface IncidentTransitionOptions {
  remark?: string | null;
  resolutionNote?: string | null;
  resolutionPhotoPath?: string | null;
}

export interface IncidentDetailData {
  incident: Incident;
  updates: IncidentUpdate[];
  purok: Purok | null;
  reporter: User | null;
  assignee: User | null;
  /** Active BHWs available for assignment. */
  staff: User[];
  /** Staff-only directory used to name timeline actors. */
  users: User[];
  puroks: Purok[];
}

const SLA_HOURS: Record<UrgencyLevel, number> = {
  critical: 6,
  high: 24,
  medium: 48,
  low: 72,
};

const nowStamp = () => {
  const now = new Date().toISOString();
  return { createdAt: now, updatedAt: now, deletedAt: null };
};

const nowIso = () => new Date().toISOString();

const uniqueUsers = (users: User[]): User[] => {
  const seen = new Set<string>();
  return users.filter((user) => {
    if (seen.has(user.id)) return false;
    seen.add(user.id);
    return true;
  });
};

async function nextTicketNo(): Promise<string> {
  const incidents = await data.list<Incident>('incidents');
  const highest = incidents.reduce((max, incident) => {
    const sequence = Number(incident.ticketNo.split('-').pop());
    return Number.isFinite(sequence) ? Math.max(max, sequence) : max;
  }, 1000);
  return ticketNumber(highest + 1, new Date().getFullYear());
}

function notificationFor(
  user: User,
  incident: Incident,
  title: string,
  body: string,
  type: AppNotification['type'] = 'incident_update',
): AppNotification {
  return {
    id: newId(),
    userId: user.id,
    type,
    title,
    body,
    entityType: 'incident',
    entityId: incident.id,
    actionUrl: incidentDetailPath(user.roleId, incident.id),
    isRead: false,
    readAt: null,
    pushSentAt: nowIso(),
    smsSentAt: null,
    ...nowStamp(),
  };
}

async function notifyUsers(
  users: User[],
  incident: Incident,
  title: string,
  body: string,
  type: AppNotification['type'] = 'incident_update',
): Promise<void> {
  await Promise.all(
    uniqueUsers(users).map((user) =>
      data.insert<AppNotification>('notifications', notificationFor(user, incident, title, body, type)),
    ),
  );
}

async function recipientsForNewReport(incident: Incident): Promise<User[]> {
  const [admins, purokUsers] = await Promise.all([
    usersRepo.byRole('admin'),
    usersRepo.byPurok(incident.purokId),
  ]);

  const adminsActive = admins.filter((user) => user.status === 'active');
  if (incident.origin !== 'resident') return adminsActive;

  return [
    ...adminsActive,
    ...purokUsers.filter((user) => user.roleId === 'bhw' && user.status === 'active'),
  ].filter((user) => user.id !== incident.reporterId);
}

async function purokStaff(incident: Incident): Promise<User[]> {
  const [admins, purokUsers] = await Promise.all([
    usersRepo.byRole('admin'),
    usersRepo.byPurok(incident.purokId),
  ]);
  return uniqueUsers([
    ...admins.filter((user) => user.status === 'active'),
    ...purokUsers.filter((user) => user.roleId === 'bhw' && user.status === 'active'),
  ]).filter((user) => user.id !== incident.reporterId);
}

async function loadVisibleIncident(id: string, user: SessionUser): Promise<Incident | null> {
  const incident = await data.get<Incident>('incidents', id);
  if (!incident || !canViewIncident(user, incident)) return null;
  return incident;
}

function validateReport(input: IncidentInput): string {
  if (!input.category) {
    throw new AppError('incident_category_required', 'Choose a category.');
  }
  const description = input.description.trim();
  if (description.length < 5) {
    throw new AppError('incident_description_required', 'Describe the problem in at least 5 characters.');
  }
  if (description.length > 2000) {
    throw new AppError('incident_description_too_long', 'Keep the description under 2000 characters.');
  }
  if (!['low', 'medium', 'high', 'critical'].includes(input.urgency)) {
    throw new AppError('incident_invalid_urgency', 'Choose an urgency level.');
  }
  return description;
}

function defaultTransitionRemark(status: IncidentStatus, options: IncidentTransitionOptions): string {
  if (status === 'resolved') return options.resolutionNote?.trim() || 'Work completed.';
  if (status === 'verified') return 'Ticket verified by barangay staff.';
  if (status === 'in_progress') return 'Work started.';
  if (status === 'closed') return 'Ticket closed.';
  if (status === 'reopened') return 'Ticket reopened.';
  return 'Status updated by the barangay.';
}

/**
 * Demo mirror of the incident SQL in 0003_functions.sql.
 *
 * The repository owns the state machine, timeline and notification fan-out so
 * screens cannot invent ticket states. RLS still protects reads in live mode.
 */
export const incidentsRepo = {
  listFor(user: SessionUser, filters: IncidentFilters = {}): Promise<Incident[]> {
    const search = filters.search?.trim().toLowerCase() ?? '';

    return data.list<Incident>('incidents', {
      where: (incident) => {
        if (!canViewIncident(user, incident)) return false;
        if (filters.assignedToMe && incident.assignedTo !== user.id) return false;
        if (filters.status === 'open' && !isOpenIncident(incident)) return false;
        if (
          filters.status &&
          filters.status !== 'all' &&
          filters.status !== 'open' &&
          incident.status !== filters.status
        ) {
          return false;
        }
        if (filters.category && filters.category !== 'all' && incident.category !== filters.category) {
          return false;
        }
        if (filters.urgency && filters.urgency !== 'all' && incident.urgency !== filters.urgency) {
          return false;
        }
        if (filters.purokId && filters.purokId !== 'all' && incident.purokId !== filters.purokId) {
          return false;
        }
        if (search) {
          const haystack = [
            incident.ticketNo,
            incident.category,
            incident.description,
          ]
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(search)) return false;
        }
        return true;
      },
      sortBy: (a, b) => b.createdAt.localeCompare(a.createdAt),
    });
  },

  getVisible(id: string, user: SessionUser): Promise<Incident | null> {
    return loadVisibleIncident(id, user);
  },

  async detail(id: string, user: SessionUser): Promise<IncidentDetailData | null> {
    const incident = await loadVisibleIncident(id, user);
    if (!incident) return null;

    const [updates, purok, reporter, assignee, allUsers, puroks] = await Promise.all([
      data.list<IncidentUpdate>('incident_updates', {
        where: (update) =>
          update.incidentId === id && (user.role !== 'resident' || update.isPublic),
        sortBy: (a, b) => a.createdAt.localeCompare(b.createdAt),
      }),
      puroksRepo.get(incident.purokId),
      incident.reporterId ? usersRepo.get(incident.reporterId) : Promise.resolve(null),
      incident.assignedTo ? usersRepo.get(incident.assignedTo) : Promise.resolve(null),
      user.role === 'resident' ? Promise.resolve([]) : usersRepo.list(),
      puroksRepo.list(),
    ]);

    const staff = allUsers
      .filter((row) => row.roleId === 'bhw' && row.status === 'active')
      .sort((a, b) => a.fullName.localeCompare(b.fullName));

    return {
      incident,
      updates,
      purok,
      reporter,
      assignee,
      staff,
      users: allUsers,
      puroks,
    };
  },

  async create(user: SessionUser, input: IncidentInput): Promise<Incident> {
    if (user.role !== 'resident' && user.role !== 'bhw') {
      throw new AppError('incident_not_allowed', 'Only residents and BHWs can file a report.');
    }
    if (!user.purokId) {
      throw new AppError('incident_purok_missing', 'Your account is not linked to a purok.');
    }

    const description = validateReport(input);
    const purok = await puroksRepo.get(user.purokId);
    if (!purok) {
      throw new AppError('incident_purok_missing', 'Your account is not linked to a purok.');
    }

    const ticketNo = await nextTicketNo();
    const incident: Incident = {
      id: newId(),
      ticketNo,
      reporterId: user.id,
      householdId: user.householdId,
      purokId: purok.id,
      category: input.category,
      description,
      photoPaths: (input.photoPaths ?? []).filter(Boolean).slice(0, 3),
      gpsLat: input.gpsLat ?? null,
      gpsLng: input.gpsLng ?? null,
      urgency: input.urgency,
      status: 'submitted',
      origin: user.role === 'bhw' ? 'bhw' : 'resident',
      isProbable: false,
      sourceId: null,
      assignedTo: null,
      assignedAt: null,
      verifiedAt: null,
      resolvedAt: null,
      closedAt: null,
      resolutionNote: null,
      resolutionPhotoPath: null,
      reopenCount: 0,
      slaHours: SLA_HOURS[input.urgency],
      autoKey: null,
      ...nowStamp(),
    };

    const saved = await data.insert<Incident>('incidents', incident);

    const timeline: IncidentUpdate = {
      id: newId(),
      incidentId: saved.id,
      actorId: user.id,
      actorRole: user.role,
      fromStatus: null,
      toStatus: 'submitted',
      action: 'created',
      remark:
        user.role === 'bhw'
          ? 'Report filed by a barangay health worker.'
          : 'Report submitted.',
      photoPath: null,
      isPublic: true,
      ...nowStamp(),
    };
    await data.insert<IncidentUpdate>('incident_updates', timeline);

    const recipients = await recipientsForNewReport(saved);
    await notifyUsers(
      recipients,
      saved,
      `New report: ${saved.ticketNo}`,
      description.slice(0, 140),
    );

    return saved;
  },

  async transition(
    user: SessionUser,
    id: string,
    to: IncidentStatus,
    options: IncidentTransitionOptions = {},
  ): Promise<Incident> {
    const incident = await data.get<Incident>('incidents', id);
    if (!incident) throw new AppError('incident_missing', 'That ticket could not be found.');
    if (!canManageIncident(user, incident)) {
      throw new AppError('incident_not_allowed', 'You do not have permission to change this ticket.');
    }
    if (to === 'assigned') {
      throw new AppError('incident_invalid_action', 'Use the assignment action for this ticket.');
    }
    if (!canTransitionIncident(incident.status, to)) {
      throw new AppError(
        'incident_invalid_transition',
        'That status change is not allowed for this ticket.',
      );
    }
    if (to === 'resolved' && !options.resolutionNote?.trim()) {
      throw new AppError('incident_resolution_note', 'Add a short resolution note.');
    }

    const now = nowIso();
    const patch: Partial<Incident> = { status: to };

    if (to === 'verified') patch.verifiedAt = now;
    if (to === 'resolved') {
      patch.resolvedAt = now;
      patch.resolutionNote = options.resolutionNote?.trim() ?? null;
      patch.resolutionPhotoPath = options.resolutionPhotoPath ?? null;
    }
    if (to === 'closed') patch.closedAt = now;
    if (to === 'reopened') {
      patch.resolvedAt = null;
      patch.closedAt = null;
      patch.reopenCount = incident.reopenCount + 1;
    }

    const saved = await data.update<Incident>('incidents', id, patch);

    const remark = options.remark?.trim() || defaultTransitionRemark(to, options);
    const timeline: IncidentUpdate = {
      id: newId(),
      incidentId: saved.id,
      actorId: user.id,
      actorRole: user.role,
      fromStatus: incident.status,
      toStatus: to,
      action: incidentActionForStatus(to),
      remark,
      photoPath: to === 'resolved' ? options.resolutionPhotoPath ?? null : null,
      isPublic: true,
      ...nowStamp(),
    };
    await data.insert<IncidentUpdate>('incident_updates', timeline);

    if (saved.reporterId && saved.reporterId !== user.id) {
      const reporter = await usersRepo.get(saved.reporterId);
      if (reporter) {
        await notifyUsers(
          [reporter],
          saved,
          `Report ${saved.ticketNo}: ${to.replace(/_/g, ' ')}`,
          remark,
        );
      }
    }

    return saved;
  },

  async assign(
    user: SessionUser,
    id: string,
    assigneeId: string,
    remark?: string | null,
  ): Promise<Incident> {
    if (user.role !== 'admin') {
      throw new AppError('not_admin', 'Only a barangay admin can assign tickets.');
    }

    const incident = await data.get<Incident>('incidents', id);
    if (!incident) throw new AppError('incident_missing', 'That ticket could not be found.');

    const assignee = await usersRepo.get(assigneeId);
    if (!assignee || assignee.roleId !== 'bhw' || assignee.status !== 'active') {
      throw new AppError('incident_assignee_invalid', 'Choose an active BHW.');
    }
    if (assignee.purokId !== incident.purokId) {
      throw new AppError(
        'incident_assignee_purok',
        'Choose a BHW assigned to this ticket’s purok.',
      );
    }

    const now = nowIso();
    const nextStatus: IncidentStatus =
      incident.status === 'submitted' ||
      incident.status === 'verified' ||
      incident.status === 'reopened'
        ? 'assigned'
        : incident.status;

    const saved = await data.update<Incident>('incidents', id, {
      assignedTo: assignee.id,
      assignedAt: now,
      status: nextStatus,
    });

    const note = remark?.trim() || `Assigned to ${assignee.fullName}.`;
    const timeline: IncidentUpdate = {
      id: newId(),
      incidentId: saved.id,
      actorId: user.id,
      actorRole: user.role,
      fromStatus: incident.status,
      toStatus: nextStatus,
      action: 'assign',
      remark: note,
      photoPath: null,
      isPublic: true,
      ...nowStamp(),
    };
    await data.insert<IncidentUpdate>('incident_updates', timeline);

    await notifyUsers(
      [assignee],
      saved,
      `Ticket assigned: ${saved.ticketNo}`,
      note,
      'assignment',
    );

    if (saved.reporterId && saved.reporterId !== user.id) {
      const reporter = await usersRepo.get(saved.reporterId);
      if (reporter) {
        await notifyUsers(
          [reporter],
          saved,
          `Report ${saved.ticketNo}: assigned`,
          `${assignee.fullName} will handle your report.`,
        );
      }
    }

    return saved;
  },

  async addRemark(
    user: SessionUser,
    id: string,
    remark: string,
    isPublic = true,
  ): Promise<IncidentUpdate> {
    if (user.role !== 'admin' && user.role !== 'bhw') {
      throw new AppError('incident_not_allowed', 'Only barangay staff can add an update.');
    }

    const incident = await loadVisibleIncident(id, user);
    if (!incident) throw new AppError('incident_missing', 'That ticket could not be found.');
    if (!canManageIncident(user, incident)) {
      throw new AppError('incident_not_allowed', 'You do not have permission to update this ticket.');
    }

    const text = remark.trim();
    if (!text) throw new AppError('incident_remark_required', 'Write an update first.');
    if (text.length > 1000) {
      throw new AppError('incident_remark_too_long', 'Keep the update under 1000 characters.');
    }

    const update: IncidentUpdate = {
      id: newId(),
      incidentId: incident.id,
      actorId: user.id,
      actorRole: user.role,
      fromStatus: incident.status,
      toStatus: incident.status,
      action: 'remark',
      remark: text,
      photoPath: null,
      isPublic,
      ...nowStamp(),
    };
    const saved = await data.insert<IncidentUpdate>('incident_updates', update);

    if (isPublic && incident.reporterId && incident.reporterId !== user.id) {
      const reporter = await usersRepo.get(incident.reporterId);
      if (reporter) {
        await notifyUsers(
          [reporter],
          incident,
          `Update on ${incident.ticketNo}`,
          text.slice(0, 140),
        );
      }
    }

    return saved;
  },

  async confirmResolution(
    user: SessionUser,
    id: string,
    stillBroken: boolean,
    note?: string | null,
  ): Promise<Incident> {
    const incident = await loadVisibleIncident(id, user);
    if (!incident) throw new AppError('incident_missing', 'That ticket could not be found.');
    if (user.role !== 'resident' || incident.reporterId !== user.id) {
      throw new AppError(
        'incident_not_reporter',
        'Only the resident who filed this report can confirm it.',
      );
    }
    if (incident.status !== 'resolved') {
      throw new AppError(
        'incident_not_resolved',
        'This ticket is not waiting for confirmation.',
      );
    }

    const now = nowIso();
    const to: IncidentStatus = stillBroken ? 'reopened' : 'closed';
    const saved = await data.update<Incident>('incidents', id, {
      status: to,
      resolvedAt: stillBroken ? null : incident.resolvedAt,
      closedAt: stillBroken ? null : now,
      reopenCount: stillBroken ? incident.reopenCount + 1 : incident.reopenCount,
    });

    const remark =
      note?.trim() ||
      (stillBroken
        ? 'Resident reported the problem is still not fixed.'
        : 'Resident confirmed the problem is fixed.');
    const timeline: IncidentUpdate = {
      id: newId(),
      incidentId: saved.id,
      actorId: user.id,
      actorRole: 'resident',
      fromStatus: 'resolved',
      toStatus: to,
      action: stillBroken ? 'reopen' : 'status',
      remark,
      photoPath: null,
      isPublic: true,
      ...nowStamp(),
    };
    await data.insert<IncidentUpdate>('incident_updates', timeline);

    const staff = await purokStaff(saved);
    await notifyUsers(
      staff,
      saved,
      stillBroken
        ? `Ticket reopened: ${saved.ticketNo}`
        : `Ticket confirmed fixed: ${saved.ticketNo}`,
      remark,
    );

    return saved;
  },

  async unreadNotifications(userId: string): Promise<number> {
    return notificationsRepo.unreadCount(userId);
  },

  /**
   * Demo mirror of public.fn_rating_cluster().
   *
   * The SQL trigger is authoritative in Supabase mode. Here we apply the same
   * idempotency rule: one probable incident per purok/category/window, a public
   * "created" timeline entry, and notifications for admins plus the purok BHW.
   */
  async createProbable(input: ProbableIncidentInput): Promise<Incident | null> {
    const existing = await data.list<Incident>('incidents', {
      where: (incident) => incident.autoKey === input.autoKey,
      limit: 1,
    });
    if (existing.length > 0) return null;

    const ticketNo = await nextTicketNo();
    const slaHours = SLA_HOURS[input.urgency];

    const incident: Incident = {
      id: newId(),
      ticketNo,
      reporterId: null,
      householdId: null,
      purokId: input.purok.id,
      category: input.category,
      description: input.description,
      photoPaths: [],
      gpsLat: null,
      gpsLng: null,
      urgency: input.urgency,
      status: 'submitted',
      origin: 'auto_pulse',
      isProbable: true,
      sourceId: null,
      assignedTo: null,
      assignedAt: null,
      verifiedAt: null,
      resolvedAt: null,
      closedAt: null,
      resolutionNote: null,
      resolutionPhotoPath: null,
      reopenCount: 0,
      slaHours,
      autoKey: input.autoKey,
      ...nowStamp(),
    };

    const saved = await data.insert<Incident>('incidents', incident);

    const timeline: IncidentUpdate = {
      id: newId(),
      incidentId: saved.id,
      actorId: null,
      actorRole: 'system',
      fromStatus: null,
      toStatus: 'submitted',
      action: 'created',
      remark: 'Auto-detected from Community Water Pulse.',
      photoPath: null,
      isPublic: true,
      ...nowStamp(),
    };
    await data.insert<IncidentUpdate>('incident_updates', timeline);

    const [admins, purokUsers] = await Promise.all([
      usersRepo.byRole('admin'),
      usersRepo.byPurok(input.purok.id),
    ]);
    const recipients = uniqueUsers([
      ...admins.filter((user) => user.status === 'active'),
      ...purokUsers.filter((user) => user.roleId === 'bhw' && user.status === 'active'),
    ]);

    await notifyUsers(
      recipients,
      saved,
      `Probable incident in ${input.purok.name}`,
      input.description,
    );

    return saved;
  },
};
