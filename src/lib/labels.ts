import type {
  AdvisorySeverity,
  AdvisoryType,
  AgeGroup,
  BacteriaResult,
  ComplianceBadge,
  IllnessCase,
  IllnessType,
  IncidentCategory,
  IncidentOrigin,
  IncidentStatus,
  IncidentUpdateAction,
  LabResult,
  NotificationType,
  OutageChoice,
  OutageStatus,
  OutageType,
  PermitStatus,
  RatingLevel,
  RiskLevel,
  SepticStatus,
  SexAtBirth,
  SourceStatus,
  SourceType,
  SyncEntity,
  SyncOperation,
  SyncStatus,
  ToiletType,
  UrgencyLevel,
} from '@/data/types';
import type { HeatLevel } from '@/domain/pulse';
import type { TranslationKey } from '@/i18n';

/** Type-safe bridges from database enums to translation keys. */
export const RATING_LABEL_KEY: Record<RatingLevel, TranslationKey> = {
  clear: 'rating.clear',
  cloudy: 'rating.cloudy',
  bad_taste_smell: 'rating.bad',
  no_supply: 'rating.none',
};

export const HEAT_LABEL_KEY: Record<HeatLevel, TranslationKey> = {
  good: 'heat.good',
  caution: 'heat.caution',
  problem: 'heat.problem',
  nodata: 'heat.nodata',
};

export const ADVISORY_TYPE_LABEL_KEY: Record<AdvisoryType, TranslationKey> = {
  boil_water: 'advisoryType.boil_water',
  interruption: 'advisoryType.interruption',
  contamination: 'advisoryType.contamination',
  health_tip: 'advisoryType.health_tip',
  emergency: 'advisoryType.emergency',
  general: 'advisoryType.general',
};

export const SEVERITY_LABEL_KEY: Record<AdvisorySeverity, TranslationKey> = {
  critical: 'severity.critical',
  warning: 'severity.warning',
  info: 'severity.info',
};

export const URGENCY_LABEL_KEY: Record<UrgencyLevel, TranslationKey> = {
  critical: 'urgency.critical',
  high: 'urgency.high',
  medium: 'urgency.medium',
  low: 'urgency.low',
};

export const STATUS_LABEL_KEY: Record<IncidentStatus, TranslationKey> = {
  submitted: 'status.submitted',
  verified: 'status.verified',
  assigned: 'status.assigned',
  in_progress: 'status.in_progress',
  resolved: 'status.resolved',
  closed: 'status.closed',
  reopened: 'status.reopened',
};

export const INCIDENT_CATEGORY_LABEL_KEY: Record<IncidentCategory, TranslationKey> = {
  leak: 'category.leak',
  no_water: 'category.no_water',
  dirty_water: 'category.dirty_water',
  broken_pipe: 'category.broken_pipe',
  contaminated_source: 'category.contaminated_source',
  clogged_drainage: 'category.clogged_drainage',
  open_defecation: 'category.open_defecation',
  overflowing_septic: 'category.overflowing_septic',
  other: 'category.other',
};

export const INCIDENT_ACTION_LABEL_KEY: Record<IncidentUpdateAction, TranslationKey> = {
  created: 'incidentAction.created',
  status: 'incidentAction.status',
  assign: 'incidentAction.assign',
  remark: 'incidentAction.remark',
  proof: 'incidentAction.proof',
  reopen: 'incidentAction.reopen',
  resolved: 'incidentAction.resolved',
};

export const INCIDENT_ORIGIN_LABEL_KEY: Record<IncidentOrigin, TranslationKey> = {
  resident: 'incidentOrigin.resident',
  auto_pulse: 'incidentOrigin.auto_pulse',
  bhw: 'incidentOrigin.bhw',
  sms: 'incidentOrigin.sms',
  admin: 'incidentOrigin.admin',
};

export const OUTAGE_LABEL_KEY: Record<OutageStatus, TranslationKey> = {
  upcoming: 'outage.upcoming',
  ongoing: 'outage.ongoing',
  restored: 'outage.restored',
  cancelled: 'outage.cancelled',
};

export const OUTAGE_TYPE_LABEL_KEY: Record<OutageType, TranslationKey> = {
  scheduled: 'outageType.scheduled',
  unscheduled: 'outageType.unscheduled',
};

export const OUTAGE_CHOICE_LABEL_KEY: Record<OutageChoice, TranslationKey> = {
  water_back: 'outage.waterBack',
  still_no_water: 'outage.stillNoWater',
};

export const COMPLIANCE_LABEL_KEY: Record<ComplianceBadge, TranslationKey> = {
  compliant: 'compliance.compliant',
  for_improvement: 'compliance.for_improvement',
  non_compliant: 'compliance.non_compliant',
};

export const PERMIT_STATUS_LABEL_KEY: Record<PermitStatus, TranslationKey> = {
  valid: 'permit.valid',
  expired: 'permit.expired',
  pending: 'permit.pending',
  none: 'permit.none',
};

export const TOILET_LABEL_KEY: Record<ToiletType, TranslationKey> = {
  sanitary: 'toilet.sanitary',
  shared: 'toilet.shared',
  unsanitary: 'toilet.unsanitary',
  none: 'toilet.none',
  unknown: 'toilet.unknown',
};

export const SEPTIC_LABEL_KEY: Record<SepticStatus, TranslationKey> = {
  ok: 'septic.ok',
  due_soon: 'septic.due_soon',
  overdue: 'septic.overdue',
  unknown: 'septic.unknown',
  none: 'septic.none',
};

/** Checklist keys stored in station_inspections.checklist. */
export const STATION_CHECKLIST_LABEL_KEY: Record<string, TranslationKey> = {
  business_permit: 'checklist.business_permit',
  sanitary_permit: 'checklist.sanitary_permit',
  water_test_cert: 'checklist.water_test_cert',
  filtration: 'checklist.filtration',
  storage_clean: 'checklist.storage_clean',
  staff_health: 'checklist.staff_health',
  source_protection: 'checklist.source_protection',
  records: 'checklist.records',
};

export const SOURCE_TYPE_LABEL_KEY: Record<SourceType, TranslationKey> = {
  deep_well: 'sourceType.deep_well',
  communal_faucet: 'sourceType.communal_faucet',
  spring: 'sourceType.spring',
  refilling_station: 'sourceType.refilling_station',
  water_tank: 'sourceType.water_tank',
};

export const SOURCE_STATUS_LABEL_KEY: Record<SourceStatus, TranslationKey> = {
  safe: 'sourceStatus.safe',
  caution: 'sourceStatus.caution',
  unsafe: 'sourceStatus.unsafe',
  unknown: 'sourceStatus.unknown',
};

export const LAB_RESULT_LABEL_KEY: Record<LabResult, TranslationKey> = {
  pass: 'test.pass',
  fail: 'test.fail',
  pending: 'test.pending',
};

export const BACTERIA_LABEL_KEY: Record<BacteriaResult, TranslationKey> = {
  negative: 'test.negative',
  positive: 'test.positive',
  inconclusive: 'test.inconclusive',
};

/** Criteria keys produced by fn_evaluate_test / evaluateTest. */
export const FAILED_CRITERIA_LABEL_KEY: Partial<Record<string, TranslationKey>> = {
  ph: 'test.ph',
  turbidity: 'test.turbidity',
  chlorine: 'test.chlorine',
  h2s: 'test.h2s',
  bacteria: 'test.bacteria',
};

export const RISK_LABEL_KEY: Record<RiskLevel, TranslationKey> = {
  low: 'health.riskLow',
  moderate: 'health.riskModerate',
  high: 'health.riskHigh',
};

export const ILLNESS_LABEL_KEY: Record<IllnessType, TranslationKey> = {
  diarrhea: 'health.illnessDiarrhea',
  typhoid: 'health.illnessTyphoid',
  cholera: 'health.illnessCholera',
  skin_infection: 'health.illnessSkin',
  hepatitis_a: 'health.illnessHepatitisA',
};

export const AGE_GROUP_LABEL_KEY: Record<AgeGroup, TranslationKey> = {
  under_5: 'health.ageUnder5',
  '5_17': 'health.age5to17',
  '18_59': 'health.age18to59',
  '60_plus': 'health.age60plus',
};

export const SEX_LABEL_KEY: Record<SexAtBirth, TranslationKey> = {
  female: 'health.sexFemale',
  male: 'health.sexMale',
  unknown: 'health.sexUnknown',
};

export const ILLNESS_SOURCE_LABEL_KEY: Record<IllnessCase['source'], TranslationKey> = {
  bhw: 'health.sourceBhw',
  health_center: 'health.sourceHealthCenter',
  self_report: 'health.sourceSelfReport',
};

export const NOTIFICATION_LABEL_KEY: Record<NotificationType, TranslationKey> = {
  incident_update: 'notifications.type.incident_update',
  advisory: 'notifications.type.advisory',
  outage: 'notifications.type.outage',
  test_result: 'notifications.type.test_result',
  assignment: 'notifications.type.assignment',
  system: 'notifications.type.system',
};

export const SYNC_ENTITY_LABEL_KEY: Record<SyncEntity, TranslationKey> = {
  water_rating: 'sync.entity.water_rating',
  incident: 'sync.entity.incident',
  incident_update: 'sync.entity.incident_update',
  water_test: 'sync.entity.water_test',
  sanitation_record: 'sync.entity.sanitation_record',
  illness_case: 'sync.entity.illness_case',
  outage_confirmation: 'sync.entity.outage_confirmation',
  station_inspection: 'sync.entity.station_inspection',
};

export const SYNC_OPERATION_LABEL_KEY: Record<SyncOperation, TranslationKey> = {
  create: 'sync.operation.create',
  update: 'sync.operation.update',
  delete: 'sync.operation.delete',
};

export const SYNC_STATUS_LABEL_KEY: Record<SyncStatus, TranslationKey> = {
  pending: 'sync.status.pending',
  syncing: 'sync.status.syncing',
  synced: 'sync.status.synced',
  failed: 'sync.status.failed',
};
