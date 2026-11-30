import type { BadgeTone } from '@/components/ui/Badge';
import type {
  ComplianceBadge,
  IncidentStatus,
  NotificationType,
  OutageStatus,
  PermitStatus,
  RiskLevel,
  SepticStatus,
  SourceStatus,
  SyncStatus,
  UrgencyLevel,
} from '@/data/types';

export const URGENCY_TONE: Record<UrgencyLevel, BadgeTone> = {
  critical: 'danger',
  high: 'caution',
  medium: 'brand',
  low: 'nodata',
};

export const STATUS_TONE: Record<IncidentStatus, BadgeTone> = {
  submitted: 'caution',
  verified: 'brand',
  assigned: 'brand',
  in_progress: 'caution',
  resolved: 'safe',
  closed: 'nodata',
  reopened: 'danger',
};

export const SOURCE_STATUS_TONE: Record<SourceStatus, BadgeTone> = {
  safe: 'safe',
  caution: 'caution',
  unsafe: 'danger',
  unknown: 'nodata',
};

export const OUTAGE_STATUS_TONE: Record<OutageStatus, BadgeTone> = {
  upcoming: 'brand',
  ongoing: 'caution',
  restored: 'safe',
  cancelled: 'nodata',
};

export const COMPLIANCE_TONE: Record<ComplianceBadge, BadgeTone> = {
  compliant: 'safe',
  for_improvement: 'caution',
  non_compliant: 'danger',
};

export const PERMIT_TONE: Record<PermitStatus, BadgeTone> = {
  valid: 'safe',
  pending: 'caution',
  expired: 'danger',
  none: 'nodata',
};

export const SEPTIC_TONE: Record<SepticStatus, BadgeTone> = {
  ok: 'safe',
  due_soon: 'caution',
  overdue: 'danger',
  unknown: 'nodata',
  none: 'neutral',
};

export const RISK_TONE: Record<RiskLevel, BadgeTone> = {
  low: 'safe',
  moderate: 'caution',
  high: 'danger',
};

export const NOTIFICATION_TONE: Record<NotificationType, BadgeTone> = {
  incident_update: 'caution',
  advisory: 'brand',
  outage: 'caution',
  test_result: 'safe',
  assignment: 'brand',
  system: 'nodata',
};

export const SYNC_STATUS_TONE: Record<SyncStatus, BadgeTone> = {
  pending: 'caution',
  syncing: 'brand',
  synced: 'safe',
  failed: 'danger',
};
