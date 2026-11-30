import type {
  AdvisorySeverity,
  AdvisoryType,
  CancellationRequestStatus,
  Compliance,
  IncidentCategory,
  IncidentStatus,
  NotificationType,
  OutageStatus,
  OutageType,
  PermitStatus,
  RatingLevel,
  Role,
  SourceStatus,
  Urgency,
  UserStatus,
} from '../data/types';

export const roleLabel: Record<Role, string> = {
  resident: 'Resident',
  bhw: 'BHW / Inspector',
  admin: 'Barangay Admin',
};

export const userStatusLabel: Record<UserStatus, string> = {
  pending: 'Pending',
  active: 'Active',
  suspended: 'Suspended',
};

export const sourceStatusLabel: Record<SourceStatus, string> = {
  safe: 'Safe',
  caution: 'Caution',
  unsafe: 'Unsafe',
  unknown: 'No data',
};

export const ratingLabel: Record<RatingLevel, string> = {
  clear: 'Clear',
  cloudy: 'Cloudy',
  bad_taste_smell: 'Bad taste / smell',
  no_supply: 'No supply',
};

export const incidentStatusLabel: Record<IncidentStatus, string> = {
  submitted: 'Submitted',
  verified: 'Verified',
  assigned: 'Assigned',
  in_progress: 'In progress',
  resolved: 'Resolved',
  closed: 'Closed',
  reopened: 'Reopened',
  cancelled: 'Cancelled',
};

export const cancellationRequestLabel: Record<CancellationRequestStatus, string> = {
  pending: 'Pending approval',
  approved: 'Approved',
  rejected: 'Declined',
};

export const incidentCategoryLabel: Record<IncidentCategory, string> = {
  leak: 'Leak',
  no_water: 'No water',
  dirty_water: 'Dirty water',
  broken_pipe: 'Broken pipe',
  contaminated_source: 'Contaminated source',
  clogged_drainage: 'Clogged drainage',
  open_defecation: 'Open defecation',
  overflowing_septic: 'Overflowing septic',
  other: 'Other',
};

export const urgencyLabel: Record<Urgency, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export const outageStatusLabel: Record<OutageStatus, string> = {
  upcoming: 'Upcoming',
  ongoing: 'Ongoing',
  restored: 'Restored',
  cancelled: 'Cancelled',
};

export const outageTypeLabel: Record<OutageType, string> = {
  scheduled: 'Scheduled',
  unscheduled: 'Unscheduled',
};

export const advisorySeverityLabel: Record<AdvisorySeverity, string> = {
  info: 'Info',
  warning: 'Warning',
  critical: 'Critical',
};

export const advisoryTypeLabel: Record<AdvisoryType, string> = {
  boil_water: 'Boil water',
  interruption: 'Interruption',
  contamination: 'Contamination',
  health_tip: 'Health tip',
  emergency: 'Emergency',
  general: 'General',
};

export const complianceLabel: Record<Compliance, string> = {
  compliant: 'Compliant',
  for_improvement: 'For improvement',
  non_compliant: 'Non-compliant',
};

export const permitLabel: Record<PermitStatus, string> = {
  valid: 'Valid',
  expired: 'Expired',
  pending: 'Pending',
  none: 'None',
};

export const notificationTypeLabel: Record<NotificationType, string> = {
  incident_update: 'Incident',
  advisory: 'Advisory',
  outage: 'Outage',
  test_result: 'Water test',
  assignment: 'Task',
  system: 'System',
};

export const sourceTypeLabel: Record<string, string> = {
  deep_well: 'Deep well',
  communal_faucet: 'Communal faucet',
  spring: 'Spring',
  refilling_station: 'Refilling station',
  water_tank: 'Water tank',
};

export function titleCase(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function roleHome(role: Role): string {
  if (role === 'admin') return 'AdminTabs';
  if (role === 'bhw') return 'BhwTabs';
  return 'ResidentTabs';
}
