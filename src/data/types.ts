/**
 * WaterTrack · entity contracts
 *
 * Mirror of supabase/migrations/0001_schema.sql. These types are the contract
 * between the repositories, the domain logic and every screen. If you change a
 * column there, change it here — the seed, the IndexedDB adapter and the
 * Supabase adapter all compile against this file.
 *
 * Conventions
 *   • every row has createdAt / updatedAt, and a nullable deletedAt (soft delete)
 *   • timestamps are ISO-8601 strings at the boundary (DB → app → UI)
 *   • 1:1 mirror of the SQL enums, so no string drift
 */

// ---------------------------------------------------------------------------
// Enums
// ---------------------------------------------------------------------------
export type UserRole = 'resident' | 'bhw' | 'admin';
export type UserStatus = 'pending' | 'active' | 'suspended';
export type AppLanguage = 'en' | 'fil' | 'ceb';

export type RatingLevel = 'clear' | 'cloudy' | 'bad_taste_smell' | 'no_supply';
export type RatingChannel = 'app' | 'sms' | 'admin';

export type SourceType =
  | 'deep_well'
  | 'communal_faucet'
  | 'spring'
  | 'refilling_station'
  | 'water_tank';
export type SourceStatus = 'safe' | 'caution' | 'unsafe' | 'unknown';
export type LabResult = 'pass' | 'fail' | 'pending';
export type BacteriaResult = 'negative' | 'positive' | 'inconclusive';

export type IncidentCategory =
  | 'leak'
  | 'no_water'
  | 'dirty_water'
  | 'broken_pipe'
  | 'contaminated_source'
  | 'clogged_drainage'
  | 'open_defecation'
  | 'overflowing_septic'
  | 'other';
export type IncidentStatus =
  | 'submitted'
  | 'verified'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'closed'
  | 'reopened';
export type UrgencyLevel = 'low' | 'medium' | 'high' | 'critical';
export type IncidentOrigin = 'resident' | 'auto_pulse' | 'bhw' | 'sms' | 'admin';

export type OutageType = 'scheduled' | 'unscheduled';
export type OutageStatus = 'upcoming' | 'ongoing' | 'restored' | 'cancelled';
export type OutageChoice = 'water_back' | 'still_no_water';

export type PermitStatus = 'valid' | 'expired' | 'pending' | 'none';
export type ComplianceBadge = 'compliant' | 'for_improvement' | 'non_compliant';

export type ToiletType = 'sanitary' | 'shared' | 'unsanitary' | 'none' | 'unknown';
export type SepticStatus = 'ok' | 'due_soon' | 'overdue' | 'unknown' | 'none';

export type IllnessType =
  | 'diarrhea'
  | 'typhoid'
  | 'cholera'
  | 'skin_infection'
  | 'hepatitis_a';
export type AgeGroup = 'under_5' | '5_17' | '18_59' | '60_plus';
export type SexAtBirth = 'female' | 'male' | 'unknown';

export type AdvisoryType =
  | 'boil_water'
  | 'interruption'
  | 'contamination'
  | 'health_tip'
  | 'emergency'
  | 'general';
export type AdvisorySeverity = 'info' | 'warning' | 'critical';
export type NotificationType =
  | 'incident_update'
  | 'advisory'
  | 'outage'
  | 'test_result'
  | 'assignment'
  | 'system';

/** Dashboard-only classification produced by v_purok_pulse_today.heat */
export type HeatLevel = 'good' | 'caution' | 'problem' | 'nodata';
export type RiskLevel = 'low' | 'moderate' | 'high';

// ---------------------------------------------------------------------------
// Base
// ---------------------------------------------------------------------------
export interface BaseRow {
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export type ID = string;

// ---------------------------------------------------------------------------
// 1. Roles
// ---------------------------------------------------------------------------
export interface Role {
  id: UserRole;
  label: string;
  description: string | null;
  capabilities: string[];
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

// ---------------------------------------------------------------------------
// 2. Puroks
// ---------------------------------------------------------------------------
export interface Purok extends BaseRow {
  id: ID;
  code: string;              // P1 … P5
  name: string;
  barangayName: string;
  description: string | null;
  centroidLat: number;
  centroidLng: number;
  boundaryGeoJson: unknown | null;
  householdTarget: number;
  population: number | null;
  sortOrder: number;
}

// ---------------------------------------------------------------------------
// 3. Households
// ---------------------------------------------------------------------------
export interface Household extends BaseRow {
  id: ID;
  code: string;              // HH-P3-014
  purokId: ID;
  addressLine: string | null;
  headName: string | null;
  memberCount: number;
  gpsLat: number | null;
  gpsLng: number | null;
  toiletType: ToiletType;
  septicInstalledOn: string | null;
  lastDesludgeOn: string | null;
  desludgeIntervalYears: number;
  notes: string | null;
  createdBy: ID | null;
}

// ---------------------------------------------------------------------------
// 4. Users
// ---------------------------------------------------------------------------
export interface User extends BaseRow {
  id: ID;
  roleId: UserRole;
  fullName: string;
  mobileNumber: string | null;
  purokId: ID | null;
  householdId: ID | null;
  addressLine: string | null;
  avatarPath: string | null;
  language: AppLanguage;
  status: UserStatus;
  pushSubscription: unknown | null;
  privacyConsentAt: string | null;
  termsVersion: string | null;
  otpVerifiedAt: string | null;
  approvedBy: ID | null;
  approvedAt: string | null;
  lastSeenAt: string | null;
}

/** Minimal shape returned by the auth provider to the rest of the app. */
export interface SessionUser {
  id: ID;
  email: string | null;
  mobileNumber: string | null;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  purokId: ID | null;
  householdId: ID | null;
  language: AppLanguage;
}

// ---------------------------------------------------------------------------
// 5. Water sources
// ---------------------------------------------------------------------------
export interface WaterSource extends BaseRow {
  id: ID;
  code: string;              // WS-P3-01
  qrToken: string;           // payload: WT1:<qrToken>
  name: string;
  type: SourceType;
  purokId: ID;
  locationDesc: string | null;
  gpsLat: number;
  gpsLng: number;
  operatorName: string | null;
  operatorContact: string | null;
  photoPath: string | null;
  status: SourceStatus;
  statusNote: string | null;
  lastTestDate: string | null;
  isPublic: boolean;
  isActive: boolean;
  createdBy: ID | null;
}

// ---------------------------------------------------------------------------
// 6. Water tests
// ---------------------------------------------------------------------------
export interface WaterTest extends BaseRow {
  id: ID;
  sourceId: ID;
  purokId: ID | null;
  testedBy: ID | null;
  testedAt: string;
  ph: number | null;
  turbidityNtu: number | null;
  chlorineMgL: number | null;
  temperatureC: number | null;
  h2sResult: LabResult | null;
  bacteriaResult: BacteriaResult | null;
  status: SourceStatus;
  failedCriteria: string[];
  remarks: string | null;
  photoPath: string | null;
  gpsLat: number | null;
  gpsLng: number | null;
  clientId: string | null;
}

// ---------------------------------------------------------------------------
// 7. Water ratings
// ---------------------------------------------------------------------------
export interface WaterRating extends BaseRow {
  id: ID;
  householdId: ID;
  userId: ID;
  purokId: ID;
  ratingDate: string;        // YYYY-MM-DD (Asia/Manila)
  level: RatingLevel;
  note: string | null;
  photoPath: string | null;
  gpsLat: number | null;
  gpsLng: number | null;
  createdVia: RatingChannel;
  smsRaw: string | null;
  clientId: string | null;
}

// ---------------------------------------------------------------------------
// 8. Incidents
// ---------------------------------------------------------------------------
export interface Incident extends BaseRow {
  id: ID;
  ticketNo: string;          // WT-2026-001001
  reporterId: ID | null;
  householdId: ID | null;
  purokId: ID;
  category: IncidentCategory;
  description: string;
  photoPaths: string[];
  gpsLat: number | null;
  gpsLng: number | null;
  urgency: UrgencyLevel;
  status: IncidentStatus;
  origin: IncidentOrigin;
  isProbable: boolean;
  sourceId: ID | null;
  assignedTo: ID | null;
  assignedAt: string | null;
  verifiedAt: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
  resolutionNote: string | null;
  resolutionPhotoPath: string | null;
  reopenCount: number;
  slaHours: number | null;
  autoKey: string | null;
}

// ---------------------------------------------------------------------------
// 9. Incident updates
// ---------------------------------------------------------------------------
export type IncidentUpdateAction =
  | 'created'
  | 'status'
  | 'assign'
  | 'remark'
  | 'proof'
  | 'reopen'
  | 'resolved';

export interface IncidentUpdate extends BaseRow {
  id: ID;
  incidentId: ID;
  actorId: ID | null;
  actorRole: string | null;
  fromStatus: IncidentStatus | null;
  toStatus: IncidentStatus | null;
  action: IncidentUpdateAction;
  remark: string | null;
  photoPath: string | null;
  isPublic: boolean;
}

// ---------------------------------------------------------------------------
// 10. Outages
// ---------------------------------------------------------------------------
export interface Outage extends BaseRow {
  id: ID;
  refNo: string;
  type: OutageType;
  status: OutageStatus;
  title: string;
  reason: string | null;
  affectedPurokIds: ID[];
  affectedAreas: string | null;
  startsAt: string;
  etaAt: string | null;
  restoredAt: string | null;
  etaRevisions: number;
  createdBy: ID | null;
}

// ---------------------------------------------------------------------------
// 11. Outage confirmations
// ---------------------------------------------------------------------------
export interface OutageConfirmation extends BaseRow {
  id: ID;
  outageId: ID;
  userId: ID;
  householdId: ID | null;
  purokId: ID | null;
  choice: OutageChoice;
  note: string | null;
}

// ---------------------------------------------------------------------------
// 12. Refilling stations
// ---------------------------------------------------------------------------
export interface RefillingStation extends BaseRow {
  id: ID;
  code: string;
  name: string;
  ownerName: string | null;
  contactNumber: string | null;
  purokId: ID;
  addressLine: string | null;
  gpsLat: number | null;
  gpsLng: number | null;
  permitNo: string | null;
  permitStatus: PermitStatus;
  permitExpiresOn: string | null;
  lastInspectionAt: string | null;
  checklistScore: number | null;
  badge: ComplianceBadge;
  communityRating: number;
  ratingCount: number;
  sourceId: ID | null;
  photoPath: string | null;
  isActive: boolean;
}

// ---------------------------------------------------------------------------
// 13. Station inspections
// ---------------------------------------------------------------------------
export interface ChecklistItem {
  key: string;
  label: string;
  weight: number;
  passed: boolean;
  photoPath?: string | null;
  note?: string | null;
}

export interface StationInspection extends BaseRow {
  id: ID;
  stationId: ID;
  inspectorId: ID | null;
  inspectedAt: string;
  checklist: ChecklistItem[];
  score: number | null;
  badge: ComplianceBadge;
  waterTestId: ID | null;
  photoPaths: string[];
  remarks: string | null;
}

// ---------------------------------------------------------------------------
// 14. Sanitation records
// ---------------------------------------------------------------------------
export interface SanitationRecord extends BaseRow {
  id: ID;
  householdId: ID;
  purokId: ID;
  surveyedBy: ID | null;
  surveyDate: string;
  toiletType: ToiletType;
  toiletShared: boolean;
  drainageIssue: boolean;
  openDefecationObserved: boolean;
  septicStatus: SepticStatus;
  lastDesludgeOn: string | null;
  nextDesludgeDue: string | null;
  notes: string | null;
  photoPath: string | null;
}

// ---------------------------------------------------------------------------
// 15. Illness cases (no identifiers, by design)
// ---------------------------------------------------------------------------
export interface IllnessCase extends BaseRow {
  id: ID;
  purokId: ID;
  illness: IllnessType;
  ageGroup: AgeGroup;
  sex: SexAtBirth;
  onsetWeek: string;         // Monday of the ISO week
  caseCount: number;
  reportedBy: ID | null;
  source: 'bhw' | 'health_center' | 'self_report';
  isConfirmed: boolean;
  notes: string | null;
}

// ---------------------------------------------------------------------------
// 16. Advisories
// ---------------------------------------------------------------------------
export interface Advisory extends BaseRow {
  id: ID;
  title: string;
  body: string;
  type: AdvisoryType;
  severity: AdvisorySeverity;
  purokIds: ID[];            // empty = whole barangay
  isEmergency: boolean;
  attachmentPath: string | null;
  publishAt: string;
  expiresAt: string | null;
  pushSentAt: string | null;
  smsSentAt: string | null;
  createdBy: ID | null;
}

// ---------------------------------------------------------------------------
// 17. Notifications
// ---------------------------------------------------------------------------
export interface AppNotification extends BaseRow {
  id: ID;
  userId: ID;
  type: NotificationType;
  title: string;
  body: string | null;
  entityType: string | null;
  entityId: ID | null;
  actionUrl: string | null;
  isRead: boolean;
  readAt: string | null;
  pushSentAt: string | null;
  smsSentAt: string | null;
}

// ---------------------------------------------------------------------------
// 18. Audit logs (append-only, no updatedAt / deletedAt)
// ---------------------------------------------------------------------------
export interface AuditLog {
  id: number;
  actorId: ID | null;
  actorRole: string | null;
  action: string;
  entityType: string;
  entityId: ID | null;
  before: Record<string, unknown> | null;
  after: Record<string, unknown> | null;
  ip: string | null;
  userAgent: string | null;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// 19. Settings
// ---------------------------------------------------------------------------
export interface Setting extends BaseRow {
  /** Client row id — equals `key` (the SQL primary key). */
  id: ID;
  key: string;
  value: unknown;
  category: string;
  label: string | null;
  description: string | null;
  updatedBy: ID | null;
}

// ---------------------------------------------------------------------------
// View / aggregate contracts
// ---------------------------------------------------------------------------
export interface PurokPulse {
  purokId: ID;
  code: string;
  name: string;
  lat: number;
  lng: number;
  totalRatings: number;
  householdsReporting: number;
  clearCount: number;
  cloudyCount: number;
  badCount: number;
  noSupplyCount: number;
  lastRatingAt: string | null;
  householdsTotal: number;
  heat: HeatLevel;
}

export interface PurokRatingTrendRow {
  purokId: ID;
  purokName: string;
  ratingDate: string;
  totalRatings: number;
  clearCount: number;
  cloudyCount: number;
  badCount: number;
  noSupplyCount: number;
}

export interface SanitationScorecard {
  purokId: ID;
  code: string;
  purokName: string;
  households: number;
  householdsWithToilet: number;
  toiletCoveragePct: number | null;
  drainageIssues: number;
  openDefecationSites: number;
  desludgingOverdue: number;
  pendingSanitationReports: number;
  resolvedSanitationReports: number;
  lastSurveyDate: string | null;
}

export interface StationDirectoryRow extends RefillingStation {
  purokName: string;
  lat: number | null;
  lng: number | null;
  displayBadge: ComplianceBadge;
  permitDaysLeft: number | null;
}

export interface RiskRow {
  purokId: ID;
  code: string;
  purokName: string;
  illnessCases4w: number;
  waterComplaints4w: number;
  unsafeTests30d: number;
  ratingsToday: number;
  heat: HeatLevel;
  riskScore: number;
  riskLevel: RiskLevel;
}

export interface DashboardKpis {
  activeIncidents: number;
  pendingReports: number;
  unsafeSources: number;
  ratingsToday: number;
  avgResolutionHours: number | null;
  activeAdvisories: number;
  nonCompliantStations: number;
  illnessCases4w: number;
}

export interface IncidentSlaRow {
  month: string;
  purokId: ID;
  purokName: string;
  category: IncidentCategory;
  total: number;
  resolved: number;
  open: number;
  avgResolutionHours: number | null;
  avgCloseHours: number | null;
}

export interface StaffResidentRow {
  id: ID;
  fullName: string;
  mobileNumber: string | null;
  addressLine: string | null;
  purokId: ID | null;
  purokName: string | null;
  householdId: ID | null;
  householdCode: string | null;
  status: UserStatus;
  language: AppLanguage;
  createdAt: string;
  lastSeenAt: string | null;
}

// ---------------------------------------------------------------------------
// Configurable thresholds (mirrors settings keys)
// ---------------------------------------------------------------------------
export interface Thresholds {
  phMin: number;
  phMax: number;
  turbidityMaxNtu: number;
  chlorineMinMgL: number;
  chlorineMaxMgL: number;
}

export interface PulseRules {
  clusterWindowHours: number;
  clusterThreshold: number;
}

export interface ThresholdEvaluation {
  status: SourceStatus;
  failed: string[];
  thresholds: Thresholds;
}

// ---------------------------------------------------------------------------
// Offline / sync
// ---------------------------------------------------------------------------
export type SyncOperation = 'create' | 'update' | 'delete';
export type SyncEntity =
  | 'water_rating'
  | 'incident'
  | 'incident_update'
  | 'water_test'
  | 'sanitation_record'
  | 'illness_case'
  | 'outage_confirmation'
  | 'station_inspection';

export type SyncStatus = 'pending' | 'syncing' | 'synced' | 'failed';

export interface OutboxItem {
  id: string;
  entity: SyncEntity;
  operation: SyncOperation;
  payload: Record<string, unknown>;
  status: SyncStatus;
  attempts: number;
  lastError: string | null;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Result helpers
// ---------------------------------------------------------------------------
export type Result<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code?: string; hint?: string };

export class AppError extends Error {
  code: string;
  hint?: string;
  constructor(code: string, message: string, hint?: string) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.hint = hint;
  }
}
