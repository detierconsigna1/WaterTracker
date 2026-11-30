import type {
  Incident,
  IncidentStatus,
  IncidentUpdateAction,
  SessionUser,
} from '@/data/types';

/**
 * Demo mirror of public.fn_incident_transition_allowed().
 *
 * Keep this table in sync with supabase/migrations/0003_functions.sql. The SQL
 * function is authoritative in live mode; the demo uses the same matrix so a
 * ticket cannot skip a state or be closed by the wrong role.
 */
const TRANSITIONS: Record<IncidentStatus, IncidentStatus[]> = {
  submitted: ['verified', 'assigned', 'in_progress', 'closed'],
  verified: ['assigned', 'in_progress', 'resolved', 'closed'],
  assigned: ['in_progress', 'resolved', 'closed'],
  in_progress: ['resolved', 'closed'],
  resolved: ['closed', 'reopened'],
  closed: ['reopened'],
  reopened: ['assigned', 'in_progress', 'resolved', 'closed'],
};

export function isOpenIncident(incident: Pick<Incident, 'status'>): boolean {
  return incident.status !== 'resolved' && incident.status !== 'closed';
}

export function canTransitionIncident(from: IncidentStatus, to: IncidentStatus): boolean {
  return from === to || TRANSITIONS[from].includes(to);
}

/** Statuses a staff member may move this ticket to, based on role and assignment. */
export function nextStatusesFor(
  user: Pick<SessionUser, 'id' | 'role'>,
  incident: Pick<Incident, 'status' | 'assignedTo'>,
): IncidentStatus[] {
  if (user.role === 'admin') return TRANSITIONS[incident.status];
  if (user.role !== 'bhw' || incident.assignedTo !== user.id) return [];

  // BHWs cannot assign tickets or reopen a closed ticket. Reopening is a
  // resident confirmation action; staff can still resolve work they own.
  return TRANSITIONS[incident.status].filter(
    (status) => status !== 'assigned' && status !== 'reopened',
  );
}

export function canViewIncident(
  user: Pick<SessionUser, 'id' | 'role' | 'purokId'>,
  incident: Pick<Incident, 'reporterId' | 'assignedTo' | 'purokId'>,
): boolean {
  if (user.role === 'admin') return true;
  if (incident.reporterId === user.id) return true;
  if (incident.assignedTo === user.id) return true;
  return user.role === 'bhw' && incident.purokId === user.purokId;
}

export function canManageIncident(
  user: Pick<SessionUser, 'id' | 'role'>,
  incident: Pick<Incident, 'assignedTo'>,
): boolean {
  if (user.role === 'admin') return true;
  return user.role === 'bhw' && incident.assignedTo === user.id;
}

export function canConfirmResolution(
  user: Pick<SessionUser, 'id' | 'role'>,
  incident: Pick<Incident, 'reporterId' | 'status'>,
): boolean {
  return (
    user.role === 'resident' &&
    incident.reporterId === user.id &&
    incident.status === 'resolved'
  );
}

export function incidentActionForStatus(status: IncidentStatus): IncidentUpdateAction {
  if (status === 'assigned') return 'assign';
  if (status === 'resolved') return 'resolved';
  if (status === 'reopened') return 'reopen';
  return 'status';
}

export function slaDueAt(incident: Pick<Incident, 'createdAt' | 'slaHours'>): Date | null {
  if (!incident.slaHours) return null;
  return new Date(new Date(incident.createdAt).getTime() + incident.slaHours * 3_600_000);
}

export function isSlaOverdue(
  incident: Pick<Incident, 'createdAt' | 'slaHours' | 'status'>,
  now = Date.now(),
): boolean {
  if (!isOpenIncident(incident)) return false;
  const due = slaDueAt(incident);
  return due != null && due.getTime() < now;
}
