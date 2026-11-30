/**
 * Deterministic demo dataset — the TypeScript mirror of supabase/seed/seed.sql.
 *
 * Loaded into IndexedDB the first time the app boots (and after SEED_VERSION
 * changes). Everything is relative to "now" so the dashboard always has fresh
 * activity: today's pulse, open tickets, an ongoing outage, advisories.
 *
 * Accounts (password WaterTrack123!):
 *   admin@watertrack.ph        Maria Santos        admin
 *   bhw1..5@watertrack.ph      one BHW per purok   bhw
 *   bhw6@watertrack.ph         Liza Mercado        bhw (pending approval)
 *   resident1..13@watertrack.ph 13 households      resident
 */
import type {
  Advisory,
  AdvisorySeverity,
  AdvisoryType,
  AppNotification,
  ChecklistItem,
  Household,
  Incident,
  IncidentCategory,
  IncidentStatus,
  IncidentUpdate,
  IncidentUpdateAction,
  Outage,
  OutageConfirmation,
  Purok,
  RatingLevel,
  RefillingStation,
  Role,
  SanitationRecord,
  Setting,
  SourceType,
  StationInspection,
  ToiletType,
  User,
  UserRole,
  UserStatus,
  WaterRating,
  WaterSource,
  WaterTest,
} from '@/data/types';
import { DEFAULT_THRESHOLDS, checklistScore, evaluateTest, stationBadge } from '@/domain/thresholds';
import { APP, DEMO_PASSWORD } from '@/lib/env';
import { householdCode, ticketNumber } from '@/lib/id';
import { todayIso } from '@/lib/format';
import type { EntityName } from './entities';
import type { RowRecord } from './db';

export const SEED_VERSION = 6;
export { DEMO_PASSWORD };

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
const NOW = new Date();

const uid = (prefix: string, n: number) =>
  `${prefix}000000-0000-4000-8000-${String(n).padStart(12, '0')}`;

/** Stable user id for a demo account number (1 admin, 2–6 BHW, 7–19 residents). */
export function demoUserId(n: number): string {
  return uid('a3', n);
}

/** Stable household id for a household code (HH-P3-02). */
export function demoHouseholdId(purokCode: string, sequence: number): string {
  const purokIndex = PUROK_DEFS.findIndex((p) => p.code === purokCode);
  return uid('a2', purokIndex * 5 + sequence);
}

const ago = (hours: number) => new Date(NOW.getTime() - hours * 3_600_000).toISOString();
const ahead = (hours: number) => new Date(NOW.getTime() + hours * 3_600_000).toISOString();
const daysAgo = (days: number) => ago(days * 24);
const daysAhead = (days: number) => ahead(days * 24);
const dateOnly = (iso: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Manila' }).format(new Date(iso));

const stamp = (createdAt: string, updatedAt = createdAt) => ({
  createdAt,
  updatedAt,
  deletedAt: null,
});

/** Deterministic 32-bit hash, so a purok always gets the same demo variation. */
function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const rows: RowRecord[] = [];
function push<T extends { id: string }>(entity: EntityName, data: T): void {
  rows.push({ entity, id: data.id, data: data as unknown as RowRecord['data'] });
}

// ---------------------------------------------------------------------------
// Accounts
// ---------------------------------------------------------------------------
export interface DemoAccount {
  n: number;
  email: string;
  mobile: string;
  fullName: string;
  role: UserRole;
  purokCode: string;
  householdCode: string | null;
  status?: UserStatus;
}

export const DEMO_ACCOUNTS: DemoAccount[] = [
  { n: 1, email: 'admin@watertrack.ph', mobile: '09170000001', fullName: 'Maria Santos', role: 'admin', purokCode: 'P1', householdCode: null },
  { n: 2, email: 'bhw1@watertrack.ph', mobile: '09170000002', fullName: 'Ana Reyes', role: 'bhw', purokCode: 'P1', householdCode: null },
  { n: 3, email: 'bhw2@watertrack.ph', mobile: '09170000003', fullName: 'Ben Cruz', role: 'bhw', purokCode: 'P2', householdCode: null },
  { n: 4, email: 'bhw3@watertrack.ph', mobile: '09170000004', fullName: 'Cita Lim', role: 'bhw', purokCode: 'P3', householdCode: null },
  { n: 5, email: 'bhw4@watertrack.ph', mobile: '09170000005', fullName: 'Dario Gomez', role: 'bhw', purokCode: 'P4', householdCode: null },
  { n: 6, email: 'bhw5@watertrack.ph', mobile: '09170000006', fullName: 'Elena Padilla', role: 'bhw', purokCode: 'P5', householdCode: null },
  { n: 7, email: 'resident1@watertrack.ph', mobile: '09170000101', fullName: 'Juan dela Cruz', role: 'resident', purokCode: 'P1', householdCode: 'HH-P1-01' },
  { n: 8, email: 'resident2@watertrack.ph', mobile: '09170000102', fullName: 'Rosa Mendoza', role: 'resident', purokCode: 'P1', householdCode: 'HH-P1-02' },
  { n: 9, email: 'resident3@watertrack.ph', mobile: '09170000103', fullName: 'Pedro Bautista', role: 'resident', purokCode: 'P2', householdCode: 'HH-P2-01' },
  { n: 10, email: 'resident4@watertrack.ph', mobile: '09170000104', fullName: 'Liza Ramos', role: 'resident', purokCode: 'P2', householdCode: 'HH-P2-02' },
  { n: 11, email: 'resident5@watertrack.ph', mobile: '09170000105', fullName: 'Mark Villanueva', role: 'resident', purokCode: 'P3', householdCode: 'HH-P3-01' },
  { n: 12, email: 'resident6@watertrack.ph', mobile: '09170000106', fullName: 'Grace Aquino', role: 'resident', purokCode: 'P3', householdCode: 'HH-P3-02' },
  { n: 13, email: 'resident7@watertrack.ph', mobile: '09170000107', fullName: 'Nestor Garcia', role: 'resident', purokCode: 'P4', householdCode: 'HH-P4-01' },
  { n: 14, email: 'resident8@watertrack.ph', mobile: '09170000108', fullName: 'Celia Torres', role: 'resident', purokCode: 'P4', householdCode: 'HH-P4-02' },
  { n: 15, email: 'resident9@watertrack.ph', mobile: '09170000109', fullName: 'Ramon Flores', role: 'resident', purokCode: 'P5', householdCode: 'HH-P5-01' },
  { n: 16, email: 'resident10@watertrack.ph', mobile: '09170000110', fullName: 'Divina Navarro', role: 'resident', purokCode: 'P5', householdCode: 'HH-P5-02' },
  { n: 17, email: 'resident11@watertrack.ph', mobile: '09170000111', fullName: 'Arturo Salazar', role: 'resident', purokCode: 'P1', householdCode: 'HH-P1-03' },
  { n: 18, email: 'resident12@watertrack.ph', mobile: '09170000112', fullName: 'Fely Domingo', role: 'resident', purokCode: 'P3', householdCode: 'HH-P3-03' },
  { n: 19, email: 'resident13@watertrack.ph', mobile: '09170000113', fullName: 'Isko Pascual', role: 'resident', purokCode: 'P5', householdCode: 'HH-P5-03' },
  { n: 20, email: 'bhw6@watertrack.ph', mobile: '09170000007', fullName: 'Liza Mercado', role: 'bhw', purokCode: 'P2', householdCode: null, status: 'pending' },
  // Two Purok 1 households that have not rated today, so the rating flow and
  // the 3-in-6-hours auto-incident trigger can be demonstrated end to end.
  { n: 21, email: 'resident14@watertrack.ph', mobile: '09170000114', fullName: 'Nena Castillo', role: 'resident', purokCode: 'P1', householdCode: 'HH-P1-04' },
  { n: 22, email: 'resident15@watertrack.ph', mobile: '09170000115', fullName: 'Rico Alonzo', role: 'resident', purokCode: 'P1', householdCode: 'HH-P1-05' },
];

// ---------------------------------------------------------------------------
// Reference data
// ---------------------------------------------------------------------------
const PUROK_DEFS = [
  { code: 'P1', name: 'Purok 1 – Mabini', lat: 14.1702, lng: 121.2402, population: 312, description: 'Along Mabini Street, near the barangay hall.' },
  { code: 'P2', name: 'Purok 2 – Rizal', lat: 14.1687, lng: 121.2421, population: 268, description: 'Rizal Street and the riverside houses.' },
  { code: 'P3', name: 'Purok 3 – Bonifacio', lat: 14.1672, lng: 121.2396, population: 345, description: 'Bonifacio Street, around the elementary school.' },
  { code: 'P4', name: 'Purok 4 – Del Pilar', lat: 14.1698, lng: 121.2432, population: 221, description: 'Del Pilar extension and the upper ridge.' },
  { code: 'P5', name: 'Purok 5 – Malinis', lat: 14.1661, lng: 121.2415, population: 289, description: 'Malinis Road, near the pumping station.' },
];

const PUROK_ID = new Map(PUROK_DEFS.map((p, i) => [p.code, uid('a1', i + 1)]));
const HOUSEHOLD_ID = new Map<string, string>();
const USER_ID = new Map<number, string>();
const SOURCE_ID = new Map<string, string>();
const STATION_ID = new Map<string, string>();

const HOUSEHOLD_HEADS = [
  'Juan dela Cruz', 'Rosa Mendoza', 'Arturo Salazar', 'Teresa Ocampo', 'Benigno Uy',
  'Pedro Bautista', 'Liza Ramos', 'Carmen Silva', 'Rogelio Diaz', 'Mila Enriquez',
  'Mark Villanueva', 'Grace Aquino', 'Fely Domingo', 'Danilo Abad', 'Nora Castillo',
  'Nestor Garcia', 'Celia Torres', 'Ernesto Bautista', 'Josefa Rivera', 'Paolo Manalo',
  'Ramon Flores', 'Divina Navarro', 'Isko Pascual', 'Lourdes Medina', 'Alvin Soriano',
];

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------
export function buildSeed(): RowRecord[] {
  rows.length = 0;
  HOUSEHOLD_ID.clear();
  USER_ID.clear();
  SOURCE_ID.clear();
  STATION_ID.clear();

  const adminId = uid('a3', 1);

  // -- Roles ---------------------------------------------------------------
  const roles: Role[] = [
    {
      id: 'resident',
      label: 'Resident',
      description: 'Reports water quality, files incidents and reads advisories.',
      capabilities: ['rate_water', 'report_incident', 'read_advisories', 'confirm_outage'],
      ...stamp(daysAgo(180)),
    },
    {
      id: 'bhw',
      label: 'BHW / Inspector',
      description: 'Tests sources, inspects stations and surveys households in one purok.',
      capabilities: ['log_test', 'inspect_station', 'survey_sanitation', 'log_illness', 'update_incident'],
      ...stamp(daysAgo(180)),
    },
    {
      id: 'admin',
      label: 'Barangay Admin',
      description: 'Manages users, advisories, incidents and barangay-wide reporting.',
      capabilities: ['manage_users', 'publish_advisory', 'assign_incident', 'export_reports', 'configure_thresholds'],
      ...stamp(daysAgo(180)),
    },
  ];
  roles.forEach((role) => push('roles', role));

  // -- Puroks --------------------------------------------------------------
  const puroks: Purok[] = PUROK_DEFS.map((p, i) => ({
    id: PUROK_ID.get(p.code)!,
    code: p.code,
    name: p.name,
    barangayName: 'Barangay San Isidro',
    description: p.description,
    centroidLat: p.lat,
    centroidLng: p.lng,
    boundaryGeoJson: null,
    householdTarget: 5,
    population: p.population,
    sortOrder: i + 1,
    ...stamp(daysAgo(180)),
  }));
  puroks.forEach((purok) => push('puroks', purok));

  // -- Households (5 per purok) -------------------------------------------
  const households: Household[] = [];
  PUROK_DEFS.forEach((p, pi) => {
    for (let h = 1; h <= 5; h += 1) {
      const code = householdCode(p.code, h);
      const id = uid('a2', pi * 5 + h);
      HOUSEHOLD_ID.set(code, id);
      const seed = hash(code);
      const desludgeYears = seed % 7;
      households.push({
        id,
        code,
        purokId: PUROK_ID.get(p.code)!,
        addressLine: `${10 + h * 7} ${p.name.split('– ')[1] ?? 'Street'}`,
        headName: HOUSEHOLD_HEADS[pi * 5 + h - 1],
        memberCount: 3 + (seed % 5),
        gpsLat: p.lat + ((seed % 11) - 5) / 9000,
        gpsLng: p.lng + ((seed % 13) - 6) / 9000,
        toiletType: (seed % 17 === 0 ? 'shared' : seed % 29 === 0 ? 'unsanitary' : 'sanitary') as ToiletType,
        septicInstalledOn: dateOnly(daysAgo(365 * (4 + desludgeYears))),
        lastDesludgeOn: desludgeYears > 0 ? dateOnly(daysAgo(365 * desludgeYears + (seed % 90))) : null,
        desludgeIntervalYears: 5,
        notes: null,
        createdBy: adminId,
        ...stamp(daysAgo(150 - h)),
      });
    }
  });
  households.forEach((household) => push('households', household));

  // -- Users ---------------------------------------------------------------
  const users: User[] = DEMO_ACCOUNTS.map((account) => {
    const id = uid('a3', account.n);
    USER_ID.set(account.n, id);
    const isStaff = account.role !== 'resident';
    const isPending = account.status === 'pending';
    return {
      id,
      roleId: account.role,
      fullName: account.fullName,
      mobileNumber: account.mobile,
      purokId: PUROK_ID.get(account.purokCode)!,
      householdId: account.householdCode ? HOUSEHOLD_ID.get(account.householdCode)! : null,
      addressLine: account.householdCode
        ? households.find((h) => h.id === HOUSEHOLD_ID.get(account.householdCode!))?.addressLine ?? null
        : 'Barangay Hall, San Isidro',
      avatarPath: null,
      language: account.n % 3 === 0 ? 'fil' : account.n % 7 === 0 ? 'ceb' : 'en',
      status: account.status ?? 'active',
      pushSubscription: null,
      privacyConsentAt: daysAgo(120 - account.n),
      termsVersion: '2026-01',
      otpVerifiedAt: isPending ? null : daysAgo(120 - account.n),
      approvedBy: isPending ? null : isStaff ? adminId : null,
      approvedAt: isPending ? null : isStaff ? daysAgo(110 - account.n) : null,
      lastSeenAt: isPending ? null : ago(account.n),
      ...stamp(daysAgo(120 - account.n), ago(account.n)),
    };
  });
  users.forEach((user) => push('users', user));

  const userByAccount = (n: number) => users.find((u) => u.id === USER_ID.get(n))!;
  const bhwOfPurok = (code: string) => {
    const account = DEMO_ACCOUNTS.find((a) => a.role === 'bhw' && a.purokCode === code)!;
    return userByAccount(account.n).id;
  };
  const residentOfHousehold = (code: string) => {
    const account = DEMO_ACCOUNTS.find((a) => a.householdCode === code);
    return account ? userByAccount(account.n).id : null;
  };

  // -- Water sources -------------------------------------------------------
  const sourceDefs: Array<{
    code: string;
    name: string;
    type: SourceType;
    purok: string;
    lat: number;
    lng: number;
    operator: string;
    contact: string;
    location: string;
  }> = [
    { code: 'WS-P1-01', name: 'Mabini Deep Well', type: 'deep_well', purok: 'P1', lat: 14.17045, lng: 121.24011, operator: 'Barangay San Isidro', contact: '0917 000 0000', location: 'Beside the barangay hall' },
    { code: 'WS-P1-02', name: 'Purok 1 Communal Faucet', type: 'communal_faucet', purok: 'P1', lat: 14.16991, lng: 121.24062, operator: 'Barangay San Isidro', contact: '0917 000 0000', location: 'Mabini St. corner Luna St.' },
    { code: 'WS-P2-01', name: 'Rizal Spring', type: 'spring', purok: 'P2', lat: 14.16851, lng: 121.24231, operator: 'Barangay San Isidro', contact: '0917 000 0000', location: 'Riverside, below Rizal St.' },
    { code: 'WS-P2-02', name: 'Rizal Deep Well', type: 'deep_well', purok: 'P2', lat: 14.16894, lng: 121.24187, operator: 'Barangay San Isidro', contact: '0917 000 0000', location: 'Rizal St. basketball court' },
    { code: 'WS-P3-01', name: 'Bonifacio Deep Well', type: 'deep_well', purok: 'P3', lat: 14.16701, lng: 121.23942, operator: 'Barangay San Isidro', contact: '0917 000 0000', location: 'Bonifacio St., near the school' },
    { code: 'WS-P3-02', name: 'Bonifacio Refilling Hub', type: 'refilling_station', purok: 'P3', lat: 14.16738, lng: 121.23988, operator: 'Bonifacio Aqua Station', contact: '0918 555 0142', location: 'Bonifacio St. commercial strip' },
    { code: 'WS-P4-01', name: 'Del Pilar Communal Faucet', type: 'communal_faucet', purok: 'P4', lat: 14.16962, lng: 121.24301, operator: 'Barangay San Isidro', contact: '0917 000 0000', location: 'Del Pilar extension' },
    { code: 'WS-P4-02', name: 'Del Pilar Water Tank', type: 'water_tank', purok: 'P4', lat: 14.17011, lng: 121.24347, operator: 'Barangay San Isidro', contact: '0917 000 0000', location: 'Upper ridge, Del Pilar' },
    { code: 'WS-P5-01', name: 'Malinis Spring', type: 'spring', purok: 'P5', lat: 14.16601, lng: 121.24131, operator: 'Barangay San Isidro', contact: '0917 000 0000', location: 'Malinis Road, near the creek' },
    { code: 'WS-P5-02', name: 'Malinis Deep Well', type: 'deep_well', purok: 'P5', lat: 14.16642, lng: 121.24176, operator: 'Barangay San Isidro', contact: '0917 000 0000', location: 'Beside the pumping station' },
  ];

  const sources: WaterSource[] = sourceDefs.map((source, i) => {
    const id = uid('a4', i + 1);
    SOURCE_ID.set(source.code, id);
    return {
      id,
      code: source.code,
      qrToken: `demo-${source.code.toLowerCase()}`,
      name: source.name,
      type: source.type,
      purokId: PUROK_ID.get(source.purok)!,
      locationDesc: source.location,
      gpsLat: source.lat,
      gpsLng: source.lng,
      operatorName: source.operator,
      operatorContact: source.contact,
      photoPath: null,
      status: 'unknown',
      statusNote: 'No test recorded yet.',
      lastTestDate: null,
      isPublic: true,
      isActive: true,
      createdBy: adminId,
      ...stamp(daysAgo(160 - i)),
    };
  });

  // -- Water tests ---------------------------------------------------------
  const testDefs: Array<{
    source: string;
    hoursAgo: number;
    ph: number;
    turb: number;
    chlorine: number;
    h2s: 'pass' | 'fail';
    bacteria: 'negative' | 'positive';
    by: number;
    remarks?: string;
  }> = [
    { source: 'WS-P1-01', hoursAgo: 120, ph: 7.1, turb: 1.2, chlorine: 0.5, h2s: 'pass', bacteria: 'negative', by: 2, remarks: 'Routine quarterly monitoring.' },
    { source: 'WS-P1-02', hoursAgo: 960, ph: 7.0, turb: 7.4, chlorine: 0.3, h2s: 'pass', bacteria: 'negative', by: 2, remarks: 'Slightly turbid after heavy rain.' },
    { source: 'WS-P1-02', hoursAgo: 1320, ph: 7.2, turb: 2.1, chlorine: 0.4, h2s: 'pass', bacteria: 'negative', by: 2 },
    { source: 'WS-P2-01', hoursAgo: 72, ph: 7.0, turb: 2.0, chlorine: 0.3, h2s: 'pass', bacteria: 'positive', by: 3, remarks: 'Boil-water advisory issued for Purok 2.' },
    { source: 'WS-P2-01', hoursAgo: 600, ph: 7.1, turb: 1.8, chlorine: 0.4, h2s: 'pass', bacteria: 'negative', by: 3 },
    { source: 'WS-P2-02', hoursAgo: 288, ph: 7.3, turb: 1.1, chlorine: 0.6, h2s: 'pass', bacteria: 'negative', by: 3 },
    { source: 'WS-P3-01', hoursAgo: 480, ph: 7.2, turb: 2.4, chlorine: 0.05, h2s: 'pass', bacteria: 'negative', by: 4, remarks: 'Low residual chlorine — recheck next week.' },
    { source: 'WS-P3-02', hoursAgo: 48, ph: 7.0, turb: 0.8, chlorine: 0.5, h2s: 'pass', bacteria: 'negative', by: 4 },
    { source: 'WS-P4-01', hoursAgo: 1440, ph: 5.9, turb: 14.2, chlorine: 0.1, h2s: 'fail', bacteria: 'positive', by: 5, remarks: 'Unsafe — do not drink. Tank cleaning scheduled.' },
    { source: 'WS-P4-02', hoursAgo: 192, ph: 7.1, turb: 1.5, chlorine: 0.4, h2s: 'pass', bacteria: 'negative', by: 5 },
    { source: 'WS-P5-01', hoursAgo: 24, ph: 7.4, turb: 0.9, chlorine: 0.5, h2s: 'pass', bacteria: 'negative', by: 6 },
    { source: 'WS-P5-02', hoursAgo: 840, ph: 7.2, turb: 6.2, chlorine: 0.3, h2s: 'pass', bacteria: 'negative', by: 6, remarks: 'Turbidity above limit.' },
  ];

  const tests: WaterTest[] = testDefs.map((def, i) => {
    const source = sources.find((s) => s.code === def.source)!;
    const evaluation = evaluateTest(
      {
        ph: def.ph,
        turbidityNtu: def.turb,
        chlorineMgL: def.chlorine,
        h2sResult: def.h2s,
        bacteriaResult: def.bacteria,
      },
      DEFAULT_THRESHOLDS,
    );
    return {
      id: uid('a5', i + 1),
      sourceId: source.id,
      purokId: source.purokId,
      testedBy: userByAccount(def.by).id,
      testedAt: ago(def.hoursAgo),
      ph: def.ph,
      turbidityNtu: def.turb,
      chlorineMgL: def.chlorine,
      temperatureC: 27 + (hash(def.source) % 5),
      h2sResult: def.h2s,
      bacteriaResult: def.bacteria,
      status: evaluation.status,
      failedCriteria: evaluation.failed,
      remarks: def.remarks ?? null,
      photoPath: null,
      gpsLat: source.gpsLat,
      gpsLng: source.gpsLng,
      clientId: null,
      ...stamp(ago(def.hoursAgo)),
    };
  });
  tests.forEach((test) => push('water_tests', test));

  // Latest test decides the source's public status.
  sources.forEach((source) => {
    const latest = tests
      .filter((t) => t.sourceId === source.id)
      .sort((a, b) => b.testedAt.localeCompare(a.testedAt))[0];
    if (!latest) return;
    source.status = latest.status;
    source.lastTestDate = latest.testedAt;
    source.statusNote =
      latest.status === 'safe'
        ? 'Latest test passed all criteria.'
        : latest.status === 'caution'
          ? `Follow-up needed: ${latest.failedCriteria.join(', ')}.`
          : `Unsafe for drinking: ${latest.failedCriteria.join(', ')}.`;
  });
  sources.forEach((source) => push('water_sources', source));

  // -- Water ratings -------------------------------------------------------
  const ratings: WaterRating[] = [];
  let ratingSeq = 0;
  const historyPattern: RatingLevel[] = [
    'clear', 'clear', 'clear', 'cloudy', 'clear', 'clear', 'bad_taste_smell',
    'clear', 'clear', 'no_supply', 'clear', 'clear', 'cloudy', 'clear',
  ];

  // Two weeks of history from the two "reporting" households of each purok.
  PUROK_DEFS.forEach((p, pi) => {
    for (let h = 1; h <= 2; h += 1) {
      const hhCode = householdCode(p.code, h);
      const household = households.find((x) => x.code === hhCode)!;
      const userId = residentOfHousehold(hhCode);
      if (!userId) continue;
      for (let d = 14; d >= 1; d -= 1) {
        const seed = hash(`${hhCode}:${d}`);
        if (seed % 7 === 0) continue; // some days a household does not report
        const level = historyPattern[(seed + d + pi) % historyPattern.length];
        ratingSeq += 1;
        ratings.push({
          id: uid('a6', ratingSeq),
          householdId: household.id,
          userId,
          purokId: household.purokId,
          ratingDate: dateOnly(daysAgo(d)),
          level,
          note: null,
          photoPath: null,
          gpsLat: household.gpsLat,
          gpsLng: household.gpsLng,
          createdVia: 'app',
          smsRaw: null,
          clientId: null,
          ...stamp(ago(d * 24 + (seed % 6))),
        });
      }
    }
  });

  // Today's pulse — hand-written so every purok has a meaningful heat level.
  const todayDefs: Array<{ hh: string; level: RatingLevel; minutesAgo: number; note?: string }> = [
    { hh: 'HH-P1-01', level: 'clear', minutesAgo: 200 },
    { hh: 'HH-P1-02', level: 'clear', minutesAgo: 175 },
    { hh: 'HH-P1-03', level: 'cloudy', minutesAgo: 150, note: 'Slightly cloudy this morning.' },
    { hh: 'HH-P2-01', level: 'no_supply', minutesAgo: 260, note: 'No water since 5 AM.' },
    { hh: 'HH-P2-02', level: 'cloudy', minutesAgo: 230 },
    { hh: 'HH-P3-01', level: 'clear', minutesAgo: 240 },
    { hh: 'HH-P3-02', level: 'clear', minutesAgo: 210 },
    { hh: 'HH-P3-03', level: 'bad_taste_smell', minutesAgo: 120, note: 'Smells like metal.' },
    { hh: 'HH-P4-01', level: 'cloudy', minutesAgo: 190 },
    { hh: 'HH-P4-02', level: 'clear', minutesAgo: 160 },
    { hh: 'HH-P5-01', level: 'clear', minutesAgo: 280 },
    { hh: 'HH-P5-02', level: 'clear', minutesAgo: 220 },
    { hh: 'HH-P5-03', level: 'clear', minutesAgo: 205 },
  ];
  todayDefs.forEach((def) => {
    const household = households.find((x) => x.code === def.hh)!;
    const userId = residentOfHousehold(def.hh);
    if (!userId) return;
    ratingSeq += 1;
    ratings.push({
      id: uid('a6', ratingSeq),
      householdId: household.id,
      userId,
      purokId: household.purokId,
      ratingDate: todayIso(),
      level: def.level,
      note: def.note ?? null,
      photoPath: null,
      gpsLat: household.gpsLat,
      gpsLng: household.gpsLng,
      createdVia: 'app',
      smsRaw: null,
      clientId: null,
      ...stamp(ago(def.minutesAgo / 60)),
    });
  });
  ratings.forEach((rating) => push('water_ratings', rating));

  // -- Incidents -----------------------------------------------------------
  const incidentDefs: Array<{
    purok: string;
    category: IncidentCategory;
    description: string;
    urgency: 'low' | 'medium' | 'high' | 'critical';
    status: IncidentStatus;
    hoursAgo: number;
    resolvedHoursAgo?: number;
    reporter?: number;
    origin?: 'resident' | 'auto_pulse' | 'bhw' | 'sms' | 'admin';
    isProbable?: boolean;
    note?: string;
    reopenCount?: number;
    source?: string;
  }> = [
    { purok: 'P3', category: 'broken_pipe', description: 'Pipe along Bonifacio St. burst before dawn; water spraying onto the road.', urgency: 'high', status: 'resolved', hoursAgo: 52, resolvedHoursAgo: 30, reporter: 11, note: 'Pipe section replaced and pressure restored.' },
    { purok: 'P2', category: 'contaminated_source', description: 'Spring water smells like rust since yesterday. Residents are afraid to drink it.', urgency: 'critical', status: 'in_progress', hoursAgo: 20, reporter: 9, note: 'Water sample collected; awaiting laboratory confirmation.' },
    { purok: 'P1', category: 'leak', description: 'Slow leak at the meter of HH-P1-04, wasting water all day.', urgency: 'medium', status: 'verified', hoursAgo: 8, reporter: 8, note: 'Verified by BHW Ana Reyes.' },
    { purok: 'P4', category: 'no_water', description: 'No water since 5 AM in the whole upper part of Del Pilar.', urgency: 'high', status: 'assigned', hoursAgo: 10, reporter: 13, note: 'Assigned to BHW Dario Gomez.' },
    { purok: 'P5', category: 'overflowing_septic', description: 'Septic tank overflowing near the barangay hall. Strong smell.', urgency: 'critical', status: 'assigned', hoursAgo: 6, reporter: 15, note: 'Desludging contractor contacted.' },
    { purok: 'P3', category: 'clogged_drainage', description: 'Drainage clogged in front of the elementary school; water pools after rain.', urgency: 'medium', status: 'submitted', hoursAgo: 3, reporter: 12 },
    { purok: 'P1', category: 'dirty_water', description: 'Water from the communal faucet is brown this morning.', urgency: 'high', status: 'submitted', hoursAgo: 2, reporter: 7 },
    { purok: 'P2', category: 'open_defecation', description: 'Open defecation observed near the creek behind Rizal St.', urgency: 'high', status: 'verified', hoursAgo: 30, reporter: 10, note: 'Site visited; household referred to sanitation program.' },
    { purok: 'P4', category: 'leak', description: 'Leak at the Del Pilar water tank valve.', urgency: 'low', status: 'resolved', hoursAgo: 100, resolvedHoursAgo: 90, reporter: 14, note: 'Valve gasket replaced.' },
    { purok: 'P5', category: 'dirty_water', description: 'Deep well water has a strange smell.', urgency: 'medium', status: 'closed', hoursAgo: 200, resolvedHoursAgo: 170, reporter: 16, note: 'Shock chlorination done; retest passed.' },
    { purok: 'P1', category: 'no_water', description: 'Scheduled interruption lasted longer than announced.', urgency: 'medium', status: 'closed', hoursAgo: 150, resolvedHoursAgo: 140, reporter: 17, note: 'Supply restored at 4 PM.' },
    { purok: 'P2', category: 'leak', description: 'Leak near Rizal corner Mabini.', urgency: 'low', status: 'closed', hoursAgo: 300, resolvedHoursAgo: 290, reporter: 9, note: 'Repaired by the barangay maintenance team.' },
    { purok: 'P3', category: 'broken_pipe', description: 'Broken pipe after the road repair.', urgency: 'medium', status: 'resolved', hoursAgo: 80, resolvedHoursAgo: 72, reporter: 18, note: 'Contractor replaced the damaged section.' },
    { purok: 'P4', category: 'clogged_drainage', description: 'Drainage overflow after heavy rain.', urgency: 'high', status: 'resolved', hoursAgo: 120, resolvedHoursAgo: 96, reporter: 13, note: 'Desilting completed.' },
    { purok: 'P5', category: 'open_defecation', description: 'Open defecation near the pumping station.', urgency: 'high', status: 'closed', hoursAgo: 260, resolvedHoursAgo: 230, reporter: 15, note: 'Community toilet opened; IEC session held.' },
    { purok: 'P1', category: 'other', description: 'Stray animals around the well.', urgency: 'low', status: 'closed', hoursAgo: 400, resolvedHoursAgo: 380, reporter: 8, note: 'Fencing repaired.' },
    { purok: 'P2', category: 'dirty_water', description: '3 households reported cloudy water within 6 hours (auto-detected).', urgency: 'high', status: 'submitted', hoursAgo: 1, origin: 'auto_pulse', isProbable: true, note: 'Automatic pulse alert — awaiting BHW confirmation.' },
    { purok: 'P3', category: 'dirty_water', description: 'Water appears gray after repair works.', urgency: 'medium', status: 'reopened', hoursAgo: 40, reporter: 11, reopenCount: 1, note: 'Resident says the water is still gray after flushing.' },
    { purok: 'P4', category: 'no_water', description: 'Low pressure in the upper part of Del Pilar.', urgency: 'low', status: 'submitted', hoursAgo: 5, reporter: 14 },
    { purok: 'P5', category: 'leak', description: 'Leak at the refilling station connection.', urgency: 'medium', status: 'in_progress', hoursAgo: 14, reporter: 19, note: 'Plumber scheduled this afternoon.' },
  ];

  const incidents: Incident[] = [];
  const updates: IncidentUpdate[] = [];
  let updateSeq = 0;

  const statusFlow: Array<{ to: IncidentStatus; action: IncidentUpdateAction; by: 'bhw' | 'admin' }> = [
    { to: 'verified', action: 'status', by: 'admin' },
    { to: 'assigned', action: 'assign', by: 'admin' },
    { to: 'in_progress', action: 'status', by: 'bhw' },
    { to: 'resolved', action: 'resolved', by: 'bhw' },
    { to: 'closed', action: 'status', by: 'admin' },
  ];

  incidentDefs.forEach((def, i) => {
    const createdAt = ago(def.hoursAgo);
    const resolvedAt = def.resolvedHoursAgo != null ? ago(def.resolvedHoursAgo) : null;
    const purokId = PUROK_ID.get(def.purok)!;
    const bhwId = bhwOfPurok(def.purok);
    const reporterId = def.reporter ? userByAccount(def.reporter).id : null;
    const householdId = def.reporter
      ? DEMO_ACCOUNTS.find((a) => a.n === def.reporter)?.householdCode
        ? HOUSEHOLD_ID.get(DEMO_ACCOUNTS.find((a) => a.n === def.reporter)!.householdCode!)!
        : null
      : null;

    const incident: Incident = {
      id: uid('a7', i + 1),
      ticketNo: ticketNumber(1001 + i, NOW.getFullYear()),
      reporterId,
      householdId,
      purokId,
      category: def.category,
      description: def.description,
      photoPaths: [],
      gpsLat: null,
      gpsLng: null,
      urgency: def.urgency,
      status: def.status,
      origin: def.origin ?? 'resident',
      isProbable: def.isProbable ?? false,
      sourceId: def.source ? SOURCE_ID.get(def.source) ?? null : null,
      assignedTo: def.status === 'submitted' ? null : bhwId,
      assignedAt: def.status === 'submitted' ? null : ago(def.hoursAgo - 1),
      verifiedAt: def.status === 'submitted' ? null : ago(def.hoursAgo - 1),
      resolvedAt,
      closedAt: def.status === 'closed' && resolvedAt ? ago(Math.max(0, (def.resolvedHoursAgo ?? 0) - 2)) : null,
      resolutionNote: resolvedAt ? def.note ?? 'Resolved by the barangay team.' : null,
      resolutionPhotoPath: null,
      reopenCount: def.reopenCount ?? 0,
      slaHours: def.urgency === 'critical' ? 8 : def.urgency === 'high' ? 24 : def.urgency === 'medium' ? 48 : 72,
      autoKey: def.origin === 'auto_pulse' ? `pulse:${def.purok}:${todayIso()}` : null,
      ...stamp(createdAt, resolvedAt ?? ago(Math.max(0, def.hoursAgo - 4))),
    };
    incidents.push(incident);

    // Timeline: created, then each step the ticket has already passed.
    updateSeq += 1;
    updates.push({
      id: uid('a8', updateSeq),
      incidentId: incident.id,
      actorId: reporterId,
      actorRole: def.origin === 'auto_pulse' ? 'system' : 'resident',
      fromStatus: null,
      toStatus: 'submitted',
      action: 'created',
      remark: def.origin === 'auto_pulse' ? 'Auto-detected from Community Water Pulse.' : 'Report submitted.',
      photoPath: null,
      isPublic: true,
      ...stamp(createdAt),
    });

    if (def.status === 'submitted') return;

    const steps = def.status === 'reopened'
      ? [...statusFlow.slice(0, 4), { to: 'reopened' as IncidentStatus, action: 'reopen' as IncidentUpdateAction, by: 'resident' as const }]
      : statusFlow.slice(0, Math.max(1, statusFlow.findIndex((s) => s.to === def.status) + 1));

    let previous: IncidentStatus = 'submitted';
    steps.forEach((step, si) => {
      const actor =
        step.by === 'admin' ? adminId : step.by === 'resident' ? reporterId : bhwId;
      const at = ago(Math.max(0.2, def.hoursAgo - (si + 1) * Math.max(1, def.hoursAgo / (steps.length + 2))));
      updateSeq += 1;
      updates.push({
        id: uid('a8', updateSeq),
        incidentId: incident.id,
        actorId: actor,
        actorRole: step.by,
        fromStatus: previous,
        toStatus: step.to,
        action: step.action,
        remark:
          step.to === 'resolved'
            ? def.note ?? 'Work completed.'
            : step.to === 'reopened'
              ? 'Resident reopened the ticket: problem came back.'
              : step.to === 'assigned'
                ? 'Assigned to the purok BHW.'
                : null,
        photoPath: null,
        isPublic: true,
        ...stamp(at),
      });
      previous = step.to;
    });
  });

  incidents.forEach((incident) => push('incidents', incident));
  updates.forEach((update) => push('incident_updates', update));

  // -- Outages -------------------------------------------------------------
  const outages: Outage[] = [
    {
      id: uid('a9', 1),
      refNo: 'OUT-2026-0042',
      type: 'unscheduled',
      status: 'ongoing',
      title: 'Main line break along National Road',
      reason: 'A contractor hit the 6-inch main while excavating.',
      affectedPurokIds: [PUROK_ID.get('P1')!, PUROK_ID.get('P2')!, PUROK_ID.get('P3')!],
      affectedAreas: 'Puroks 1, 2 and 3 — Mabini, Rizal and Bonifacio streets',
      startsAt: ago(6),
      etaAt: ahead(3),
      restoredAt: null,
      etaRevisions: 1,
      createdBy: adminId,
      ...stamp(ago(6)),
    },
    {
      id: uid('a9', 2),
      refNo: 'OUT-2026-0043',
      type: 'scheduled',
      status: 'upcoming',
      title: 'Barangay-wide flushing and tank cleaning',
      reason: 'Quarterly preventive maintenance.',
      affectedPurokIds: [],
      affectedAreas: 'Whole barangay',
      startsAt: ahead(30),
      etaAt: ahead(34),
      restoredAt: null,
      etaRevisions: 0,
      createdBy: adminId,
      ...stamp(ago(30)),
    },
    {
      id: uid('a9', 3),
      refNo: 'OUT-2026-0041',
      type: 'unscheduled',
      status: 'restored',
      title: 'Low pressure in Del Pilar',
      reason: 'Booster pump failure.',
      affectedPurokIds: [PUROK_ID.get('P4')!],
      affectedAreas: 'Purok 4 — upper Del Pilar',
      startsAt: ago(30),
      etaAt: ago(22),
      restoredAt: ago(20),
      etaRevisions: 2,
      createdBy: adminId,
      ...stamp(ago(30)),
    },
  ];
  outages.forEach((outage) => push('outages', outage));

  const confirmations: OutageConfirmation[] = [
    { id: uid('aa', 1), outageId: outages[0].id, userId: userByAccount(7).id, householdId: HOUSEHOLD_ID.get('HH-P1-01')!, purokId: PUROK_ID.get('P1')!, choice: 'still_no_water', note: null, ...stamp(ago(4)) },
    { id: uid('aa', 2), outageId: outages[0].id, userId: userByAccount(8).id, householdId: HOUSEHOLD_ID.get('HH-P1-02')!, purokId: PUROK_ID.get('P1')!, choice: 'still_no_water', note: null, ...stamp(ago(3.5)) },
    { id: uid('aa', 3), outageId: outages[0].id, userId: userByAccount(9).id, householdId: HOUSEHOLD_ID.get('HH-P2-01')!, purokId: PUROK_ID.get('P2')!, choice: 'water_back', note: 'Water is back but brown.', ...stamp(ago(2.5)) },
    { id: uid('aa', 4), outageId: outages[0].id, userId: userByAccount(10).id, householdId: HOUSEHOLD_ID.get('HH-P2-02')!, purokId: PUROK_ID.get('P2')!, choice: 'still_no_water', note: null, ...stamp(ago(2)) },
    { id: uid('aa', 5), outageId: outages[0].id, userId: userByAccount(11).id, householdId: HOUSEHOLD_ID.get('HH-P3-01')!, purokId: PUROK_ID.get('P3')!, choice: 'water_back', note: null, ...stamp(ago(1.5)) },
  ];
  confirmations.forEach((confirmation) => push('outage_confirmations', confirmation));

  // -- Refilling stations --------------------------------------------------
  const stationDefs: Array<{
    code: string;
    name: string;
    purok: string;
    owner: string;
    contact: string;
    address: string;
    permit: string;
    permitStatus: RefillingStation['permitStatus'];
    permitExpiresInDays: number;
    rating: number;
    ratingCount: number;
    source?: string;
    passed: boolean[];
  }> = [
    { code: 'ST-P1-01', name: 'Mabini Water Refilling', purok: 'P1', owner: 'Lourdes Tan', contact: '0918 555 0101', address: 'Mabini St., beside the barangay hall', permit: 'RP-2026-0141', permitStatus: 'valid', permitExpiresInDays: 120, rating: 4.6, ratingCount: 38, source: 'WS-P1-01', passed: [true, true, true, true, true, true, true, true] },
    { code: 'ST-P2-01', name: 'Rizal Pure Water', purok: 'P2', owner: 'Rogelio Diaz', contact: '0918 555 0122', address: 'Rizal St. corner Mabini', permit: 'RP-2025-0917', permitStatus: 'valid', permitExpiresInDays: 18, rating: 4.1, ratingCount: 24, source: 'WS-P2-02', passed: [true, true, true, false, true, true, false, true] },
    { code: 'ST-P3-01', name: 'Bonifacio Aqua Station', purok: 'P3', owner: 'Cita Lim', contact: '0918 555 0142', address: 'Bonifacio St. commercial strip', permit: 'RP-2026-0188', permitStatus: 'valid', permitExpiresInDays: 210, rating: 4.8, ratingCount: 57, source: 'WS-P3-02', passed: [true, true, true, true, true, true, true, true] },
    { code: 'ST-P4-01', name: 'Del Pilar Refilling', purok: 'P4', owner: 'Ernesto Bautista', contact: '0918 555 0166', address: 'Del Pilar extension', permit: 'RP-2024-0455', permitStatus: 'expired', permitExpiresInDays: -45, rating: 3.2, ratingCount: 11, source: 'WS-P4-02', passed: [true, false, false, true, true, false, false, true] },
    { code: 'ST-P5-01', name: 'Malinis Refill Hub', purok: 'P5', owner: 'Divina Navarro', contact: '0918 555 0177', address: 'Malinis Road, near the pumping station', permit: 'RP-2025-0771', permitStatus: 'pending', permitExpiresInDays: 30, rating: 4.3, ratingCount: 19, source: 'WS-P5-01', passed: [true, true, true, true, true, true, false, false] },
  ];

  const checklistTemplate: Array<{ key: string; label: string; weight: number }> = [
    { key: 'business_permit', label: 'Business permit displayed', weight: 2 },
    { key: 'sanitary_permit', label: 'Sanitary permit valid', weight: 2 },
    { key: 'water_test_cert', label: 'Latest water test certificate posted', weight: 2 },
    { key: 'filtration', label: 'Filtration and UV units working', weight: 1 },
    { key: 'storage_clean', label: 'Storage tanks clean and covered', weight: 1 },
    { key: 'staff_health', label: 'Staff health certificates complete', weight: 1 },
    { key: 'source_protection', label: 'Source protected from contamination', weight: 1 },
    { key: 'records', label: 'Sales and cleaning records updated', weight: 1 },
  ];

  const stations: RefillingStation[] = stationDefs.map((def, i) => {
    const id = uid('ab', i + 1);
    STATION_ID.set(def.code, id);
    const inspectionAt = daysAgo(5 + i * 9);
    const items: ChecklistItem[] = checklistTemplate.map((item, idx) => ({
      ...item,
      passed: def.passed[idx],
      photoPath: null,
      note: null,
    }));
    const score = checklistScore(items);
    return {
      id,
      code: def.code,
      name: def.name,
      ownerName: def.owner,
      contactNumber: def.contact,
      purokId: PUROK_ID.get(def.purok)!,
      addressLine: def.address,
      gpsLat: PUROK_DEFS.find((p) => p.code === def.purok)!.lat + i / 1000,
      gpsLng: PUROK_DEFS.find((p) => p.code === def.purok)!.lng + i / 1000,
      permitNo: def.permit,
      permitStatus: def.permitStatus,
      permitExpiresOn: dateOnly(daysAhead(def.permitExpiresInDays)),
      lastInspectionAt: inspectionAt,
      checklistScore: score,
      badge: stationBadge(score),
      communityRating: def.rating,
      ratingCount: def.ratingCount,
      sourceId: def.source ? SOURCE_ID.get(def.source) ?? null : null,
      photoPath: null,
      isActive: true,
      ...stamp(daysAgo(140 - i), inspectionAt),
    };
  });
  stations.forEach((station) => push('refilling_stations', station));

  const inspections: StationInspection[] = stationDefs.map((def, i) => {
    const station = stations[i];
    const items: ChecklistItem[] = checklistTemplate.map((item, idx) => ({
      ...item,
      passed: def.passed[idx],
      photoPath: null,
      note: null,
    }));
    return {
      id: uid('ac', i + 1),
      stationId: station.id,
      inspectorId: bhwOfPurok(def.purok),
      inspectedAt: station.lastInspectionAt!,
      checklist: items,
      score: station.checklistScore,
      badge: station.badge,
      waterTestId: tests.find((t) => t.sourceId === station.sourceId)?.id ?? null,
      photoPaths: [],
      remarks: def.passed.every(Boolean)
        ? 'All checklist items passed.'
        : 'Follow-up required on failed items.',
      ...stamp(station.lastInspectionAt!),
    };
  });
  inspections.forEach((inspection) => push('station_inspections', inspection));

  // -- Sanitation records --------------------------------------------------
  const sanitation: SanitationRecord[] = households.map((household, i) => {
    const seed = hash(`san-${household.code}`);
    const yearsSince = seed % 7;
    const lastDesludge = yearsSince > 0 ? daysAgo(365 * yearsSince + (seed % 120)) : null;
    const nextDue = lastDesludge
      ? new Date(new Date(lastDesludge).getTime() + household.desludgeIntervalYears * 365 * 86_400_000).toISOString()
      : null;
    const septicStatus =
      household.toiletType === 'none'
        ? 'none'
        : !nextDue
          ? 'unknown'
          : new Date(nextDue).getTime() < NOW.getTime()
            ? 'overdue'
            : new Date(nextDue).getTime() < NOW.getTime() + 180 * 86_400_000
              ? 'due_soon'
              : 'ok';
    return {
      id: uid('ad', i + 1),
      householdId: household.id,
      purokId: household.purokId,
      surveyedBy: bhwOfPurok(PUROK_DEFS.find((p) => PUROK_ID.get(p.code) === household.purokId)!.code),
      surveyDate: dateOnly(daysAgo(20 + (seed % 60))),
      toiletType: household.toiletType,
      toiletShared: household.toiletType === 'shared',
      drainageIssue: seed % 9 === 0,
      openDefecationObserved: seed % 23 === 0,
      septicStatus,
      lastDesludgeOn: lastDesludge ? dateOnly(lastDesludge) : null,
      nextDesludgeDue: nextDue ? dateOnly(nextDue) : null,
      notes: septicStatus === 'overdue' ? 'Desludging overdue — coordinate with the city sanitary inspector.' : null,
      photoPath: null,
      ...stamp(daysAgo(20 + (seed % 60))),
    };
  });
  sanitation.forEach((record) => push('sanitation_records', record));

  // -- Illness cases (anonymised, weekly counts) ---------------------------
  const illnessDefs: Array<{ purok: string; illness: 'diarrhea' | 'typhoid' | 'cholera' | 'skin_infection' | 'hepatitis_a'; age: 'under_5' | '5_17' | '18_59' | '60_plus'; sex: 'female' | 'male' | 'unknown'; weekOffset: number; count: number }> = [
    { purok: 'P1', illness: 'diarrhea', age: 'under_5', sex: 'female', weekOffset: 0, count: 2 },
    { purok: 'P1', illness: 'skin_infection', age: '5_17', sex: 'male', weekOffset: 1, count: 1 },
    { purok: 'P2', illness: 'diarrhea', age: '18_59', sex: 'female', weekOffset: 0, count: 4 },
    { purok: 'P2', illness: 'diarrhea', age: 'under_5', sex: 'male', weekOffset: 1, count: 3 },
    { purok: 'P2', illness: 'typhoid', age: '18_59', sex: 'male', weekOffset: 2, count: 1 },
    { purok: 'P3', illness: 'diarrhea', age: '5_17', sex: 'female', weekOffset: 1, count: 2 },
    { purok: 'P3', illness: 'skin_infection', age: 'under_5', sex: 'female', weekOffset: 3, count: 2 },
    { purok: 'P4', illness: 'diarrhea', age: '60_plus', sex: 'male', weekOffset: 2, count: 1 },
    { purok: 'P4', illness: 'hepatitis_a', age: '18_59', sex: 'female', weekOffset: 3, count: 1 },
    { purok: 'P5', illness: 'diarrhea', age: 'under_5', sex: 'male', weekOffset: 0, count: 1 },
    { purok: 'P5', illness: 'skin_infection', age: '18_59', sex: 'male', weekOffset: 2, count: 2 },
    { purok: 'P2', illness: 'cholera', age: '18_59', sex: 'female', weekOffset: 3, count: 1 },
  ];

  const mondayOf = (date: Date) => {
    const d = new Date(date);
    const day = (d.getUTCDay() + 6) % 7;
    d.setUTCDate(d.getUTCDate() - day);
    return d.toISOString().slice(0, 10);
  };

  const illnesses = illnessDefs.map((def, i) => ({
    id: uid('ae', i + 1),
    purokId: PUROK_ID.get(def.purok)!,
    illness: def.illness,
    ageGroup: def.age,
    sex: def.sex,
    onsetWeek: mondayOf(new Date(NOW.getTime() - def.weekOffset * 7 * 86_400_000)),
    caseCount: def.count,
    reportedBy: bhwOfPurok(def.purok),
    source: 'bhw' as const,
    isConfirmed: def.illness !== 'cholera',
    notes: def.illness === 'cholera' ? 'Pending laboratory confirmation.' : null,
    ...stamp(daysAgo(def.weekOffset * 7 + 2)),
  }));
  illnesses.forEach((illness) => push('illness_cases', illness));

  // -- Advisories ----------------------------------------------------------
  const advisories: Advisory[] = [
    {
      id: uid('af', 1),
      title: 'Boil water before drinking — Purok 2',
      body:
        'The Rizal Spring tested positive for bacteria. Boil water for at least 1 minute or use bottled water until the next test clears. Free testing is available at the barangay health center.',
      type: 'contamination' as AdvisoryType,
      severity: 'warning' as AdvisorySeverity,
      purokIds: [PUROK_ID.get('P2')!],
      isEmergency: false,
      attachmentPath: null,
      publishAt: ago(26),
      expiresAt: daysAhead(3),
      pushSentAt: ago(26),
      smsSentAt: ago(25),
      createdBy: adminId,
      ...stamp(ago(26)),
    },
    {
      id: uid('af', 2),
      title: 'Scheduled water interruption on Saturday',
      body:
        'Water will be off from 8:00 AM to 12:00 NN for quarterly flushing and tank cleaning. Please store enough water for your household.',
      type: 'interruption' as AdvisoryType,
      severity: 'info' as AdvisorySeverity,
      purokIds: [],
      isEmergency: false,
      attachmentPath: null,
      publishAt: ago(48),
      expiresAt: daysAhead(2),
      pushSentAt: ago(48),
      smsSentAt: null,
      createdBy: adminId,
      ...stamp(ago(48)),
    },
    {
      id: uid('af', 3),
      title: 'Flood advisory: store safe water now',
      body:
        'Heavy rain is expected tonight. Fill clean containers, move them above flood level, and avoid wading in flood water. The barangay hall is open as an evacuation point.',
      type: 'emergency' as AdvisoryType,
      severity: 'critical' as AdvisorySeverity,
      purokIds: [],
      isEmergency: true,
      attachmentPath: null,
      publishAt: ago(4),
      expiresAt: daysAhead(2),
      pushSentAt: ago(4),
      smsSentAt: ago(4),
      createdBy: adminId,
      ...stamp(ago(4)),
    },
  ];
  advisories.forEach((advisory) => push('advisories', advisory));

  // -- Notifications -------------------------------------------------------
  const notifications: AppNotification[] = [];
  let notificationSeq = 0;
  const notify = (userId: string, type: AppNotification['type'], title: string, body: string | null, hoursAgo: number, actionUrl: string | null = null, isRead = false) => {
    notificationSeq += 1;
    notifications.push({
      id: uid('b0', notificationSeq),
      userId,
      type,
      title,
      body,
      entityType: null,
      entityId: null,
      actionUrl,
      isRead,
      readAt: isRead ? ago(Math.max(0, hoursAgo - 1)) : null,
      pushSentAt: ago(hoursAgo),
      smsSentAt: null,
      ...stamp(ago(hoursAgo)),
    });
  };

  const notificationsUrl = (role: UserRole) =>
    role === 'admin'
      ? '/admin/notifications'
      : role === 'bhw'
        ? '/bhw/notifications'
        : '/resident/notifications';

  DEMO_ACCOUNTS.forEach((account) => {
    const userId = userByAccount(account.n).id;
    notify(
      userId,
      'system',
      'Welcome to WaterTrack',
      'Your account is ready. Tap the water drop to rate your water today.',
      30,
      notificationsUrl(account.role),
      account.n > 6,
    );
  });
  DEMO_ACCOUNTS.filter((a) => a.role !== 'admin').forEach((account) => {
    notify(
      userByAccount(account.n).id,
      'advisory',
      'Flood advisory: store safe water now',
      'Heavy rain is expected tonight. Fill clean containers and move them above flood level.',
      4,
      notificationsUrl(account.role),
    );
  });
  notify(adminId, 'incident_update', 'Auto-detected pulse alert in Purok 2', '3 households reported cloudy water within 6 hours.', 1, '/admin/incidents');
  notify(adminId, 'incident_update', 'New critical report: overflowing septic tank', 'Purok 5 — near the barangay hall.', 6, '/admin/incidents');
  notify(userByAccount(3).id, 'assignment', 'New incident assigned to you', 'Contaminated source in Purok 2 — Rizal Spring.', 20, '/bhw/incidents');
  notify(userByAccount(6).id, 'assignment', 'New incident assigned to you', 'Overflowing septic tank in Purok 5.', 6, '/bhw/incidents');
  notify(userByAccount(4).id, 'test_result', 'Water test result: unsafe', 'Del Pilar Communal Faucet failed bacteria and pH checks.', 60, '/bhw/sources', true);
  [7, 8, 9].forEach((n) => {
    notify(
      userByAccount(n).id,
      'outage',
      'Water interruption in your purok',
      'A repair is ongoing. Check the outage board for the latest ETA.',
      2,
      '/resident/outages',
    );
  });
  [10, 11].forEach((n) => {
    notify(
      userByAccount(n).id,
      'test_result',
      'Source status: caution',
      'A nearby water point needs a follow-up test. Check Find water before drinking.',
      8,
      '/resident/water',
    );
  });
  notify(
    adminId,
    'system',
    'SMS fallback is ready',
    'Critical advisories can now fall back to SMS when push delivery fails.',
    12,
    '/admin/settings',
    true,
  );
  notifications.forEach((notification) => push('notifications', notification));

  // -- Settings ------------------------------------------------------------
  const settings: Setting[] = [
    { key: 'thresholds.ph_min', value: 6.5, category: 'water_quality', label: 'Minimum pH', description: 'Below this the source is unsafe.' },
    { key: 'thresholds.ph_max', value: 8.5, category: 'water_quality', label: 'Maximum pH', description: 'Above this the source is unsafe.' },
    { key: 'thresholds.turbidity_max_ntu', value: 5, category: 'water_quality', label: 'Turbidity limit (NTU)', description: 'Above 2× the limit is automatically unsafe.' },
    { key: 'thresholds.chlorine_min_mg_l', value: 0.2, category: 'water_quality', label: 'Minimum chlorine (mg/L)', description: 'Residual chlorine should stay above this.' },
    { key: 'thresholds.chlorine_max_mg_l', value: 1.5, category: 'water_quality', label: 'Maximum chlorine (mg/L)', description: 'Too much chlorine is a caution.' },
    { key: 'pulse.cluster_window_hours', value: 6, category: 'water_quality', label: 'Pulse cluster window (hours)', description: 'Window used to detect a probable incident.' },
    { key: 'pulse.cluster_threshold', value: 3, category: 'water_quality', label: 'Pulse cluster threshold', description: 'Number of problem ratings that triggers an auto alert.' },
    { key: 'tests.due_days', value: 30, category: 'operations', label: 'Test interval (days)', description: 'How often each source should be tested.' },
    { key: 'inspections.due_days', value: 30, category: 'operations', label: 'Station inspection interval (days)', description: 'How often refilling stations are inspected.' },
    { key: 'stations.compliant_min', value: 90, category: 'operations', label: 'Compliant score', description: 'Checklist score needed for a compliant badge.' },
    { key: 'stations.improvement_min', value: 75, category: 'operations', label: 'For improvement score', description: 'Below this a station is non-compliant.' },
    { key: 'sanitation.desludge_interval_years', value: 5, category: 'sanitation', label: 'Desludging interval (years)', description: 'Default desludging cycle for households.' },
    { key: 'outage.eta_bump_confirmations', value: 3, category: 'operations', label: 'ETA bump threshold', description: 'Still-no-water confirmations before the ETA moves.' },
    { key: 'incidents.auto_resolve_days', value: 7, category: 'operations', label: 'Auto-close after (days)', description: 'Resolved tickets close automatically.' },
    { key: 'advisories.sms_fallback', value: true, category: 'notifications', label: 'SMS fallback', description: 'Send critical advisories by SMS when push fails.' },
    { key: 'notifications.sms_number', value: APP.smsNumber, category: 'notifications', label: 'Barangay SMS hotline', description: 'Number shown in SMS fallback links.' },
    { key: 'privacy.retention_days', value: 365, category: 'privacy', label: 'Data retention (days)', description: 'Audit and illness data retention under RA 10173.' },
  ].map((s) => ({
    id: s.key,
    ...s,
    updatedBy: adminId,
    ...stamp(daysAgo(90), daysAgo(10)),
  })) as Setting[];
  settings.forEach((setting) => push('settings', setting));

  return rows;
}

/** Rows are rebuilt on every boot, but IDs stay stable for the same seed version. */
export const SEED_COUNTS = {
  puroks: 5,
  households: 25,
  users: DEMO_ACCOUNTS.length,
  sources: 10,
  incidents: 20,
};
