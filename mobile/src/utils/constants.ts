import type {
  AdvisorySeverity,
  AdvisoryType,
  Compliance,
  HealthCase,
  IncidentCategory,
  PermitStatus,
  RatingLevel,
  SourceStatus,
  Urgency,
} from '../data/types';
import type { ChecklistItem } from '../components/ui/Checklist';

export const INCIDENT_CATEGORIES: { value: IncidentCategory; label: string; icon: string }[] = [
  { value: 'leak', label: 'Leak', icon: 'water-outline' },
  { value: 'no_water', label: 'No water', icon: 'close-circle-outline' },
  { value: 'dirty_water', label: 'Dirty water', icon: 'warning-outline' },
  { value: 'broken_pipe', label: 'Broken pipe', icon: 'construct-outline' },
  { value: 'contaminated_source', label: 'Contaminated source', icon: 'flask-outline' },
  { value: 'clogged_drainage', label: 'Clogged drainage', icon: 'rainy-outline' },
  { value: 'open_defecation', label: 'Open defecation', icon: 'alert-circle-outline' },
  { value: 'overflowing_septic', label: 'Overflowing septic', icon: 'trash-outline' },
  { value: 'other', label: 'Other', icon: 'ellipsis-horizontal-circle-outline' },
];

export const URGENCY_OPTIONS: { value: Urgency; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'critical', label: 'Critical' },
];

export const RATING_OPTIONS: {
  value: RatingLevel;
  label: string;
  icon: string;
  tone: 'safe' | 'caution' | 'danger' | 'water';
  help: string;
}[] = [
  { value: 'clear', label: 'Clear', icon: 'checkmark-circle-outline', tone: 'safe', help: 'Looks and tastes normal' },
  { value: 'cloudy', label: 'Cloudy', icon: 'water-outline', tone: 'caution', help: 'Murky or discolored' },
  { value: 'bad_taste_smell', label: 'Bad taste / smell', icon: 'alert-circle-outline', tone: 'danger', help: 'Odd taste or odor' },
  { value: 'no_supply', label: 'No supply', icon: 'close-circle-outline', tone: 'danger', help: 'No water from the tap' },
];

export const STATION_CHECKLIST: ChecklistItem[] = [
  { key: 'permit', label: 'Valid business and water permit', critical: true },
  { key: 'sourceSafe', label: 'Water source is verified safe', critical: true },
  { key: 'storageClean', label: 'Storage tanks are clean and covered', critical: true },
  { key: 'testCurrent', label: 'Latest water test is current', critical: true },
  { key: 'sanitary', label: 'Dispensing area is sanitary' },
  { key: 'labeled', label: 'Containers are labeled and sealed' },
  { key: 'staffHealthy', label: 'Staff practice safe handling' },
  { key: 'records', label: 'Sales and test records are available' },
];

export const SANITATION_CHECKLIST: ChecklistItem[] = [
  { key: 'toilet', label: 'Household has a functional toilet', critical: true },
  { key: 'septic', label: 'Septic tank is not overflowing', critical: true },
  { key: 'handwash', label: 'Handwashing station with soap and water' },
  { key: 'drainage', label: 'Drainage is clear and not stagnant' },
  { key: 'waste', label: 'Solid waste is properly segregated' },
  { key: 'animals', label: 'Animals are kept away from water storage' },
];

export const HEALTH_ILLNESSES: { value: HealthCase['illness']; label: string }[] = [
  { value: 'diarrhea', label: 'Diarrhea' },
  { value: 'typhoid', label: 'Typhoid' },
  { value: 'cholera', label: 'Cholera' },
  { value: 'skin_infection', label: 'Skin infection' },
  { value: 'hepatitis_a', label: 'Hepatitis A' },
];

export const AGE_GROUPS: { value: HealthCase['ageGroup']; label: string }[] = [
  { value: 'under_5', label: 'Under 5' },
  { value: '5_17', label: '5–17' },
  { value: '18_59', label: '18–59' },
  { value: '60_plus', label: '60+' },
];

export const SEX_OPTIONS: { value: HealthCase['sex']; label: string }[] = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
  { value: 'unknown', label: 'Prefer not to say' },
];

export const ADVISORY_TYPES: { value: AdvisoryType; label: string }[] = [
  { value: 'boil_water', label: 'Boil water' },
  { value: 'interruption', label: 'Interruption' },
  { value: 'contamination', label: 'Contamination' },
  { value: 'health_tip', label: 'Health tip' },
  { value: 'emergency', label: 'Emergency' },
  { value: 'general', label: 'General' },
];

export const SEVERITIES: { value: AdvisorySeverity; label: string }[] = [
  { value: 'info', label: 'Info' },
  { value: 'warning', label: 'Warning' },
  { value: 'critical', label: 'Critical' },
];

export const SOURCE_TYPES: { value: string; label: string }[] = [
  { value: 'deep_well', label: 'Deep well' },
  { value: 'communal_faucet', label: 'Communal faucet' },
  { value: 'spring', label: 'Spring' },
  { value: 'refilling_station', label: 'Refilling station' },
  { value: 'water_tank', label: 'Water tank' },
];

export const PERMIT_OPTIONS: { value: PermitStatus; label: string }[] = [
  { value: 'valid', label: 'Valid' },
  { value: 'expired', label: 'Expired' },
  { value: 'pending', label: 'Pending' },
  { value: 'none', label: 'None' },
];

export const COMPLIANCE_OPTIONS: { value: Compliance; label: string }[] = [
  { value: 'compliant', label: 'Compliant' },
  { value: 'for_improvement', label: 'For improvement' },
  { value: 'non_compliant', label: 'Non-compliant' },
];

export const SOURCE_STATUS_OPTIONS: { value: SourceStatus; label: string }[] = [
  { value: 'safe', label: 'Safe' },
  { value: 'caution', label: 'Caution' },
  { value: 'unsafe', label: 'Unsafe' },
  { value: 'unknown', label: 'No data' },
];

export function emptyChecklist(items: ChecklistItem[]): Record<string, boolean> {
  return items.reduce<Record<string, boolean>>((values, item) => {
    values[item.key] = false;
    return values;
  }, {});
}

export function fullChecklist(items: ChecklistItem[]): Record<string, boolean> {
  return items.reduce<Record<string, boolean>>((values, item) => {
    values[item.key] = true;
    return values;
  }, {});
}
