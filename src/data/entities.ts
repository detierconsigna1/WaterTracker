/**
 * The 19 tables of WaterTrack, as the data layer sees them.
 *
 * Names match supabase/migrations/0001_schema.sql exactly so a row can travel
 * from IndexedDB to Postgres without a translation table in between.
 */
export const ENTITIES = [
  'roles',
  'puroks',
  'households',
  'users',
  'water_sources',
  'water_tests',
  'water_ratings',
  'incidents',
  'incident_updates',
  'outages',
  'outage_confirmations',
  'refilling_stations',
  'station_inspections',
  'sanitation_records',
  'illness_cases',
  'advisories',
  'notifications',
  'audit_logs',
  'settings',
] as const;

export type EntityName = (typeof ENTITIES)[number];

/** Tables the offline outbox knows how to replay. */
export const SYNCABLE_ENTITIES = [
  'water_ratings',
  'incidents',
  'incident_updates',
  'water_tests',
  'sanitation_records',
  'illness_cases',
  'outage_confirmations',
  'station_inspections',
] as const;

export type SyncableEntity = (typeof SYNCABLE_ENTITIES)[number];

export function isSyncable(entity: EntityName): entity is SyncableEntity {
  return (SYNCABLE_ENTITIES as readonly string[]).includes(entity);
}

/** Human label used by dev tools and empty states. */
export const ENTITY_LABEL: Record<EntityName, string> = {
  roles: 'Roles',
  puroks: 'Puroks',
  households: 'Households',
  users: 'Users',
  water_sources: 'Water sources',
  water_tests: 'Water tests',
  water_ratings: 'Water ratings',
  incidents: 'Incidents',
  incident_updates: 'Incident updates',
  outages: 'Outages',
  outage_confirmations: 'Outage confirmations',
  refilling_stations: 'Refilling stations',
  station_inspections: 'Station inspections',
  sanitation_records: 'Sanitation records',
  illness_cases: 'Illness cases',
  advisories: 'Advisories',
  notifications: 'Notifications',
  audit_logs: 'Audit logs',
  settings: 'Settings',
};
