import type {
  Advisory,
  AppNotification,
  AppState,
  Credential,
  HealthCase,
  Incident,
  Outage,
  Purok,
  RefillingStation,
  SanitationRecord,
  Settings,
  StationInspection,
  User,
  WaterRating,
  WaterSource,
  WaterTest,
} from './types';
import { buildBillingSeed } from './billingSeed';

export const SEED_VERSION = 1;
export const DEMO_PASSWORD = 'WaterTrack123!';
export const DEMO_OTP = '123456';

const now = new Date();
const iso = (hoursAgo: number) => new Date(now.getTime() - hoursAgo * 3_600_000).toISOString();
const ahead = (hours: number) => new Date(now.getTime() + hours * 3_600_000).toISOString();

export const PUROKS: Purok[] = [
  {
    id: 'p1',
    code: 'P1',
    name: 'Purok 1 — Mabini',
    description: 'Along Mabini Street, near the barangay hall.',
    population: 312,
    householdTarget: 78,
    lat: 14.1702,
    lng: 121.2402,
  },
  {
    id: 'p2',
    code: 'P2',
    name: 'Purok 2 — Rizal',
    description: 'Rizal Street and the riverside houses.',
    population: 268,
    householdTarget: 67,
    lat: 14.1687,
    lng: 121.2421,
  },
  {
    id: 'p3',
    code: 'P3',
    name: 'Purok 3 — Bonifacio',
    description: 'Bonifacio Street, around the elementary school.',
    population: 345,
    householdTarget: 86,
    lat: 14.1672,
    lng: 121.2396,
  },
  {
    id: 'p4',
    code: 'P4',
    name: 'Purok 4 — Del Pilar',
    description: 'Del Pilar extension and the upper ridge.',
    population: 221,
    householdTarget: 55,
    lat: 14.1698,
    lng: 121.2432,
  },
  {
    id: 'p5',
    code: 'P5',
    name: 'Purok 5 — Malinis',
    description: 'Malinis Road, near the pumping station.',
    population: 289,
    householdTarget: 72,
    lat: 14.1661,
    lng: 121.2415,
  },
];

const residentNames = [
  'Juan dela Cruz',
  'Rosa Mendoza',
  'Pedro Bautista',
  'Liza Ramos',
  'Mark Villanueva',
  'Grace Aquino',
  'Nestor Garcia',
  'Celia Torres',
  'Ramon Flores',
  'Divina Navarro',
  'Arturo Salazar',
  'Fely Domingo',
  'Isko Pascual',
  'Nena Castillo',
  'Rico Alonzo',
];

const residentPuroks = ['p1', 'p1', 'p2', 'p2', 'p3', 'p3', 'p4', 'p4', 'p5', 'p5', 'p1', 'p3', 'p5', 'p1', 'p1'];

export const USERS: User[] = [
  {
    id: 'u-admin',
    email: 'admin@watertrack.ph',
    mobile: '09170000001',
    fullName: 'Maria Santos',
    role: 'admin',
    status: 'active',
    purokId: 'p1',
    householdId: null,
    address: 'Barangay Hall, Mabini Street',
    language: 'en',
    createdAt: iso(24 * 120),
  },
  ...Array.from({ length: 5 }, (_, index) => {
    const purok = PUROKS[index];
    return {
      id: `u-bhw-${index + 1}`,
      email: `bhw${index + 1}@watertrack.ph`,
      mobile: `0917000000${index + 2}`,
      fullName: ['Ana Reyes', 'Ben Cruz', 'Cita Lim', 'Dario Gomez', 'Elena Padilla'][index],
      role: 'bhw' as const,
      status: 'active' as const,
      purokId: purok.id,
      householdId: null,
      address: `${purok.name}, Barangay San Isidro`,
      language: 'en' as const,
      createdAt: iso(24 * 90),
    };
  }),
  {
    id: 'u-bhw-6',
    email: 'bhw6@watertrack.ph',
    mobile: '09170000007',
    fullName: 'Liza Mercado',
    role: 'bhw',
    status: 'pending',
    purokId: 'p2',
    householdId: null,
    address: 'Purok 2 — Rizal',
    language: 'en',
    createdAt: iso(8),
  },
  ...residentNames.map((name, index) => ({
    id: `u-res-${index + 1}`,
    email: `resident${index + 1}@watertrack.ph`,
    mobile: `091700001${String(index + 1).padStart(2, '0')}`,
    fullName: name,
    role: 'resident' as const,
    status: 'active' as const,
    purokId: residentPuroks[index],
    householdId: `HH-${PUROKS.find((p) => p.id === residentPuroks[index])?.code}-${String((index % 3) + 1).padStart(2, '0')}`,
    address: `${PUROKS.find((p) => p.id === residentPuroks[index])?.name}, Barangay San Isidro`,
    language: 'en' as const,
    createdAt: iso(24 * 60),
  })),
];

export const CREDENTIALS: Credential[] = USERS.map((user) => ({
  userId: user.id,
  email: user.email,
  mobile: user.mobile,
  password: DEMO_PASSWORD,
}));

const sourceDefs = [
  ['WS-P1-01', 'Mabini Deep Well', 'deep_well', 'p1', 'safe', 'Mabini Street, near the barangay hall', 14.1704, 121.2401, 'Barangay San Isidro', 'Chlorine residual is within range.'],
  ['WS-P1-02', 'Mabini Communal Faucet', 'communal_faucet', 'p1', 'caution', 'Mabini Street corner Rizal Street', 14.1709, 121.2397, 'Barangay San Isidro', 'Slightly cloudy after heavy rain.'],
  ['WS-P2-01', 'Rizal Spring', 'spring', 'p2', 'unsafe', 'Riverside path, Purok 2', 14.1682, 121.2425, 'Rizal Spring Association', 'Boil-water advisory is active.'],
  ['WS-P2-02', 'Rizal Deep Well', 'deep_well', 'p2', 'safe', 'Rizal Street, near the covered court', 14.1691, 121.2418, 'Barangay San Isidro', 'Latest bacteriological test is negative.'],
  ['WS-P3-01', 'Bonifacio Elementary Tank', 'water_tank', 'p3', 'caution', 'Bonifacio Street, beside the elementary school', 14.1674, 121.2399, 'Barangay San Isidro', 'Turbidity is near the limit.'],
  ['WS-P3-02', 'Bonifacio Communal Faucet', 'communal_faucet', 'p3', 'safe', 'Bonifacio Street, near the health center', 14.1668, 121.2392, 'Barangay San Isidro', 'Free chlorine is within range.'],
  ['WS-P4-01', 'Del Pilar Deep Well', 'deep_well', 'p4', 'safe', 'Del Pilar extension, upper ridge', 14.1699, 121.2436, 'Barangay San Isidro', 'No failed criteria in the last test.'],
  ['WS-P4-02', 'Del Pilar Spring', 'spring', 'p4', 'unknown', 'Del Pilar upper path', 14.1703, 121.2441, 'Del Pilar Spring Users', 'No test in the last 30 days.'],
  ['WS-P5-01', 'Malinis Pump Station', 'deep_well', 'p5', 'safe', 'Malinis Road, near the pumping station', 14.1663, 121.2412, 'Barangay San Isidro', 'Pressure and chlorine are stable.'],
  ['WS-P5-02', 'Malinis Refilling Point', 'refilling_station', 'p5', 'caution', 'Malinis Road, beside the sari-sari store', 14.1658, 121.2419, 'Malinis Refill Express', 'Permit renewal is pending.'],
] as const;

export const SOURCES: WaterSource[] = sourceDefs.map((row, index) => ({
  id: `src-${index + 1}`,
  code: row[0],
  qrToken: `WT1:${row[0]}-${String(1000 + index)}`,
  name: row[1],
  type: row[2],
  purokId: row[3],
  status: row[4],
  location: row[5],
  lat: row[6],
  lng: row[7],
  operator: row[8],
  note: row[9],
  lastTestDate: index === 7 ? iso(24 * 34) : iso(index + 2),
  active: true,
}));

export const TESTS: WaterTest[] = SOURCES.flatMap((source, index) => {
  const safe = source.status === 'safe';
  const caution = source.status === 'caution';
  return [
    {
      id: `test-${index + 1}-a`,
      sourceId: source.id,
      purokId: source.purokId,
      testedBy: `u-bhw-${(index % 5) + 1}`,
      testedAt: source.lastTestDate ?? iso(24 * 34),
      ph: safe ? 7.2 : caution ? 6.6 : 6.1,
      turbidity: safe ? 2.1 : caution ? 4.8 : 9.4,
      chlorine: safe ? 0.55 : caution ? 0.31 : 0.08,
      temperature: 27.4,
      bacteria: safe ? 'negative' : caution ? 'inconclusive' : 'positive',
      status: source.status,
      remarks: safe
        ? 'All parameters passed.'
        : caution
          ? 'Monitor turbidity; retest within 7 days.'
          : 'Do not drink without boiling. Follow the advisory.',
    },
    {
      id: `test-${index + 1}-b`,
      sourceId: source.id,
      purokId: source.purokId,
      testedBy: `u-bhw-${(index % 5) + 1}`,
      testedAt: iso(24 * 14 + index),
      ph: 7.1,
      turbidity: 2.8,
      chlorine: 0.48,
      temperature: 27.1,
      bacteria: 'negative',
      status: 'safe',
      remarks: 'Routine monitoring result.',
    },
  ];
});

export const RATINGS: WaterRating[] = [
  ...Array.from({ length: 8 }, (_, index) => ({
    id: `rating-p1-${index + 1}`,
    userId: `u-res-${[2, 11, 14, 15][index % 4]}`,
    purokId: 'p1',
    level: (['clear', 'clear', 'cloudy', 'clear', 'bad_taste_smell', 'clear', 'cloudy', 'clear'] as const)[index],
    note: '',
    photoUri: null,
    createdAt: iso(index + 1),
  })),
  ...Array.from({ length: 6 }, (_, index) => ({
    id: `rating-p2-${index + 1}`,
    userId: `u-res-${[3, 4][index % 2]}`,
    purokId: 'p2',
    level: (['cloudy', 'bad_taste_smell', 'cloudy', 'clear', 'cloudy', 'no_supply'] as const)[index],
    note: '',
    photoUri: null,
    createdAt: iso(index + 1),
  })),
  ...Array.from({ length: 7 }, (_, index) => ({
    id: `rating-p3-${index + 1}`,
    userId: `u-res-${[5, 6, 12][index % 3]}`,
    purokId: 'p3',
    level: (['clear', 'clear', 'cloudy', 'clear', 'clear', 'no_supply', 'clear'] as const)[index],
    note: '',
    photoUri: null,
    createdAt: iso(index + 1),
  })),
  ...Array.from({ length: 5 }, (_, index) => ({
    id: `rating-p4-${index + 1}`,
    userId: `u-res-${[7, 8][index % 2]}`,
    purokId: 'p4',
    level: (['clear', 'clear', 'clear', 'cloudy', 'clear'] as const)[index],
    note: '',
    photoUri: null,
    createdAt: iso(index + 1),
  })),
  ...Array.from({ length: 6 }, (_, index) => ({
    id: `rating-p5-${index + 1}`,
    userId: `u-res-${[9, 10, 13][index % 3]}`,
    purokId: 'p5',
    level: (['clear', 'cloudy', 'clear', 'bad_taste_smell', 'clear', 'clear'] as const)[index],
    note: '',
    photoUri: null,
    createdAt: iso(index + 1),
  })),
];

const incidentDefs: {
  id: string;
  resident: string;
  purok: string;
  category: Incident['category'];
  urgency: Incident['urgency'];
  status: Incident['status'];
  title: string;
  description: string;
  location: string;
  assigned: string | null;
  hours: number;
  updates: [number, string, string, Incident['status'] | null][];
}[] = [
  {
    id: 'inc-1',
    resident: 'u-res-1',
    purok: 'p1',
    category: 'dirty_water',
    urgency: 'high',
    status: 'assigned',
    title: 'Cloudy water from the communal faucet',
    description: 'The water coming from the faucet near Mabini Street is cloudy and has a slight smell since this morning.',
    location: 'Mabini Street corner Rizal Street',
    assigned: 'u-bhw-1',
    hours: 5,
    updates: [
      [5, 'u-res-1', 'Report submitted.', 'submitted'],
      [4, 'u-admin', 'Verified by the barangay office.', 'verified'],
      [3, 'u-admin', 'Assigned to BHW Ana Reyes for Purok 1.', 'assigned'],
    ],
  },
  {
    id: 'inc-2',
    resident: 'u-res-3',
    purok: 'p2',
    category: 'no_water',
    urgency: 'high',
    status: 'in_progress',
    title: 'No water in Rizal since morning',
    description: 'Our household and the neighbors have had no water since 6 AM. The pipe near the covered court may be affected.',
    location: 'Rizal Street, near the covered court',
    assigned: 'u-bhw-2',
    hours: 9,
    updates: [
      [9, 'u-res-3', 'Report submitted.', 'submitted'],
      [8, 'u-admin', 'Verified and assigned to BHW Ben Cruz.', 'assigned'],
      [6, 'u-bhw-2', 'Checking the main line and nearby valves.', 'in_progress'],
    ],
  },
  {
    id: 'inc-3',
    resident: 'u-res-5',
    purok: 'p3',
    category: 'broken_pipe',
    urgency: 'critical',
    status: 'in_progress',
    title: 'Broken pipe near the elementary school',
    description: 'A pipe is leaking strongly beside the school gate. Children are walking through the water.',
    location: 'Bonifacio Street, beside the elementary school',
    assigned: 'u-bhw-3',
    hours: 3,
    updates: [
      [3, 'u-res-5', 'Report submitted with a photo.', 'submitted'],
      [2, 'u-admin', 'Marked critical and assigned to BHW Cita Lim.', 'assigned'],
      [1, 'u-bhw-3', 'Water line isolated. Repair crew is on the way.', 'in_progress'],
    ],
  },
  {
    id: 'inc-4',
    resident: 'u-res-7',
    purok: 'p4',
    category: 'clogged_drainage',
    urgency: 'medium',
    status: 'submitted',
    title: 'Clogged drainage on Del Pilar',
    description: 'The drainage beside the upper ridge is clogged and water is pooling on the road.',
    location: 'Del Pilar extension, upper ridge',
    assigned: null,
    hours: 2,
    updates: [[2, 'u-res-7', 'Report submitted.', 'submitted']],
  },
  {
    id: 'inc-5',
    resident: 'u-res-9',
    purok: 'p5',
    category: 'overflowing_septic',
    urgency: 'critical',
    status: 'assigned',
    title: 'Overflowing septic tank near Malinis Road',
    description: 'The septic tank of the vacant house is overflowing toward the sidewalk.',
    location: 'Malinis Road, near the pumping station',
    assigned: 'u-bhw-5',
    hours: 7,
    updates: [
      [7, 'u-res-9', 'Report submitted.', 'submitted'],
      [6, 'u-admin', 'Assigned to BHW Elena Padilla.', 'assigned'],
    ],
  },
  {
    id: 'inc-6',
    resident: 'u-res-4',
    purok: 'p2',
    category: 'open_defecation',
    urgency: 'high',
    status: 'resolved',
    title: 'Open defecation near the river path',
    description: 'Unsanitary activity reported near the river path behind the houses.',
    location: 'Riverside path, Purok 2',
    assigned: 'u-bhw-2',
    hours: 30,
    updates: [
      [30, 'u-res-4', 'Report submitted.', 'submitted'],
      [28, 'u-admin', 'Assigned to BHW Ben Cruz.', 'assigned'],
      [24, 'u-bhw-2', 'Clean-up and household visit completed.', 'resolved'],
    ],
  },
  {
    id: 'inc-7',
    resident: 'u-res-10',
    purok: 'p5',
    category: 'dirty_water',
    urgency: 'medium',
    status: 'closed',
    title: 'Bad taste after refilling',
    description: 'The refilled water has a plastic taste. The receipt is attached.',
    location: 'Malinis Refill Express',
    assigned: 'u-bhw-5',
    hours: 48,
    updates: [
      [48, 'u-res-10', 'Report submitted.', 'submitted'],
      [46, 'u-admin', 'Assigned to BHW Elena Padilla.', 'assigned'],
      [42, 'u-bhw-5', 'Station cleaned its storage tank and replaced the filter.', 'resolved'],
      [40, 'u-res-10', 'Confirmed fixed. Closing the ticket.', 'closed'],
    ],
  },
  {
    id: 'inc-8',
    resident: 'u-res-2',
    purok: 'p1',
    category: 'leak',
    urgency: 'low',
    status: 'resolved',
    title: 'Small leak at the barangay hall',
    description: 'A small leak is dripping near the side entrance of the barangay hall.',
    location: 'Barangay Hall, Mabini Street',
    assigned: 'u-bhw-1',
    hours: 72,
    updates: [
      [72, 'u-res-2', 'Report submitted.', 'submitted'],
      [70, 'u-admin', 'Assigned to BHW Ana Reyes.', 'assigned'],
      [68, 'u-bhw-1', 'Leak repaired and area dried.', 'resolved'],
    ],
  },
];

export const INCIDENTS: Incident[] = incidentDefs.map((row, index) => ({
  id: row.id,
  ticketNo: `WT-2026-${String(1001 + index).padStart(6, '0')}`,
  residentId: row.resident,
  purokId: row.purok,
  category: row.category,
  urgency: row.urgency,
  status: row.status,
  title: row.title,
  description: row.description,
  location: row.location,
  photoUri: null,
  assignedTo: row.assigned,
  origin: 'resident',
  createdAt: iso(row.hours),
  updatedAt: iso(row.updates[row.updates.length - 1][0]),
  updates: row.updates.map(([hours, by, note, status], updateIndex) => ({
    id: `${row.id}-update-${updateIndex + 1}`,
    at: iso(hours),
    by,
    action: status ? `Status: ${status.replace('_', ' ')}` : 'Update',
    note,
    status,
  })),
}));

export const OUTAGES: Outage[] = [
  {
    id: 'out-1',
    purokId: 'p3',
    type: 'unscheduled',
    status: 'ongoing',
    title: 'Pump repair in Bonifacio',
    description: 'The Bonifacio pump is being repaired. Low pressure or no water is expected until the repair is finished.',
    startAt: iso(2),
    endAt: ahead(4),
    waterBack: 6,
    stillNoWater: 14,
  },
  {
    id: 'out-2',
    purokId: 'p1',
    type: 'scheduled',
    status: 'upcoming',
    title: 'Mabini line flushing',
    description: 'Scheduled line flushing and valve maintenance. Store water before 8:00 AM.',
    startAt: ahead(18),
    endAt: ahead(21),
    waterBack: 0,
    stillNoWater: 0,
  },
  {
    id: 'out-3',
    purokId: 'p5',
    type: 'unscheduled',
    status: 'restored',
    title: 'Malinis pressure drop',
    description: 'Pressure dropped after a valve issue. Service is restored.',
    startAt: iso(28),
    endAt: iso(24),
    waterBack: 19,
    stillNoWater: 2,
  },
];

export const ADVISORIES: Advisory[] = [
  {
    id: 'adv-1',
    title: 'Boil water before drinking — Purok 2',
    body: 'The Rizal Spring test showed positive bacteria. Boil water for at least 1 minute or use a safe refilling station until the advisory is lifted.',
    type: 'boil_water',
    severity: 'critical',
    purokId: 'p2',
    active: true,
    createdAt: iso(6),
    createdBy: 'u-admin',
  },
  {
    id: 'adv-2',
    title: 'Scheduled water interruption — Purok 1',
    body: 'Mabini line flushing is scheduled tomorrow from 8:00 AM to 11:00 AM. Store enough water for your household.',
    type: 'interruption',
    severity: 'warning',
    purokId: 'p1',
    active: true,
    createdAt: iso(12),
    createdBy: 'u-admin',
  },
  {
    id: 'adv-3',
    title: 'Store water safely during the rainy season',
    body: 'Keep drinking water in a clean, covered container. Clean the container every week and use a ladle with a handle.',
    type: 'health_tip',
    severity: 'info',
    purokId: null,
    active: true,
    createdAt: iso(24),
    createdBy: 'u-admin',
  },
  {
    id: 'adv-4',
    title: 'Refilling station permit follow-up',
    body: 'Malinis Refill Express has a pending permit renewal. Residents may use ClearDrop or Bonifacio Water Hub in the meantime.',
    type: 'general',
    severity: 'warning',
    purokId: 'p5',
    active: true,
    createdAt: iso(36),
    createdBy: 'u-admin',
  },
];

export const STATIONS: RefillingStation[] = [
  {
    id: 'st-1',
    name: 'ClearDrop Refilling',
    purokId: 'p1',
    operator: 'ClearDrop Water Services',
    address: 'Mabini Street, Purok 1',
    price: 18,
    permit: 'valid',
    compliance: 'compliant',
    status: 'safe',
    lastInspection: iso(24 * 4),
    note: 'Clean storage area. Latest water test passed.',
  },
  {
    id: 'st-2',
    name: 'AquaSafe Station',
    purokId: 'p2',
    operator: 'AquaSafe Trading',
    address: 'Rizal Street, Purok 2',
    price: 20,
    permit: 'pending',
    compliance: 'for_improvement',
    status: 'caution',
    lastInspection: iso(24 * 9),
    note: 'Permit renewal is pending. Improve storage labeling.',
  },
  {
    id: 'st-3',
    name: 'Bonifacio Water Hub',
    purokId: 'p3',
    operator: 'Bonifacio Water Hub',
    address: 'Bonifacio Street, Purok 3',
    price: 16,
    permit: 'valid',
    compliance: 'compliant',
    status: 'safe',
    lastInspection: iso(24 * 2),
    note: 'All checklist items passed.',
  },
  {
    id: 'st-4',
    name: 'Malinis Refill Express',
    purokId: 'p5',
    operator: 'Malinis Refill Express',
    address: 'Malinis Road, Purok 5',
    price: 15,
    permit: 'expired',
    compliance: 'non_compliant',
    status: 'unsafe',
    lastInspection: iso(24 * 16),
    note: 'Permit expired. Do not use until renewed.',
  },
];

export const STATION_INSPECTIONS: StationInspection[] = [
  {
    id: 'si-1',
    stationId: 'st-1',
    inspectedBy: 'u-bhw-1',
    inspectedAt: iso(24 * 4),
    checklist: {
      permit: true,
      sourceSafe: true,
      storageClean: true,
      staffHygienic: true,
      receipt: true,
      testCurrent: true,
    },
    note: 'All checklist items passed.',
    photoUri: null,
  },
  {
    id: 'si-2',
    stationId: 'st-2',
    inspectedBy: 'u-bhw-2',
    inspectedAt: iso(24 * 9),
    checklist: {
      permit: false,
      sourceSafe: true,
      storageClean: true,
      staffHygienic: true,
      receipt: true,
      testCurrent: true,
    },
    note: 'Permit renewal is pending. Follow up with the operator.',
    photoUri: null,
  },
  {
    id: 'si-3',
    stationId: 'st-4',
    inspectedBy: 'u-bhw-5',
    inspectedAt: iso(24 * 16),
    checklist: {
      permit: false,
      sourceSafe: false,
      storageClean: false,
      staffHygienic: true,
      receipt: false,
      testCurrent: false,
    },
    note: 'Permit expired and storage tank is not labeled. Recommend suspension.',
    photoUri: null,
  },
];

const sanitationChecklist = (score: number): Record<string, boolean> => ({
  toilet: score > 70,
  septic: score > 75,
  drainage: score > 65,
  handwashing: score > 60,
  waste: score > 70,
  waterStorage: score > 72,
});

export const SANITATION: SanitationRecord[] = PUROKS.map((purok, index) => {
  const score = [74, 62, 88, 81, 69][index];
  return {
    id: `san-${index + 1}`,
    purokId: purok.id,
    householdCode: null,
    score,
    toilet: score > 75 ? 'sanitary' : 'shared',
    septic: score > 80 ? 'ok' : score > 65 ? 'due_soon' : 'overdue',
    checklist: sanitationChecklist(score),
    notes:
      score >= 80
        ? 'Good compliance. Continue monthly monitoring.'
        : score >= 70
          ? 'Some households need follow-up on septic maintenance.'
          : 'Priority follow-up needed for toilets and drainage.',
    inspectedBy: `u-bhw-${index + 1}`,
    inspectedAt: iso(24 * (3 + index)),
    photoUri: null,
  };
});

const illnesses: HealthCase['illness'][] = ['diarrhea', 'skin_infection', 'typhoid', 'diarrhea', 'hepatitis_a'];
const ageGroups: HealthCase['ageGroup'][] = ['under_5', '5_17', '18_59', '60_plus'];

export const HEALTH: HealthCase[] = Array.from({ length: 18 }, (_, index) => ({
  id: `health-${index + 1}`,
  purokId: PUROKS[index % 5].id,
  illness: illnesses[index % illnesses.length],
  ageGroup: ageGroups[index % ageGroups.length],
  sex: index % 2 === 0 ? 'female' : 'male',
  reportedAt: iso(24 * (index + 1)),
  suspectedSourceId: index % 3 === 0 ? SOURCES[index % SOURCES.length].id : null,
}));

const notification = (
  n: number,
  role: AppNotification['role'],
  userId: string | null,
  title: string,
  body: string,
  type: AppNotification['type'],
  hours: number,
  read: boolean,
  linkType?: AppNotification['linkType'],
  linkId?: string,
): AppNotification => ({
  id: `notif-${n}`,
  userId,
  role,
  title,
  body,
  type,
  read,
  createdAt: iso(hours),
  linkType,
  linkId,
});

export const NOTIFICATIONS: AppNotification[] = [
  notification(1, 'admin', null, 'New critical incident', 'Broken pipe near the elementary school in Purok 3.', 'incident_update', 3, false, 'incident', 'inc-3'),
  notification(2, 'admin', null, 'Pending BHW account', 'Liza Mercado is waiting for approval for Purok 2.', 'system', 8, false, 'sync'),
  notification(3, 'admin', null, 'Source test failed', 'Rizal Spring failed the bacteriological check.', 'test_result', 6, false, 'source', 'src-3'),
  notification(4, 'admin', null, 'Station inspection due', 'Malinis Refill Express has an expired permit.', 'system', 16, true, 'station', 'st-4'),
  notification(5, 'admin', null, 'Monthly report ready', 'The October water and sanitation summary is ready to export.', 'system', 24, true, 'sync'),
  notification(6, 'admin', null, 'New advisory published', 'Boil-water advisory is active for Purok 2.', 'advisory', 6, true, 'advisory', 'adv-1'),
  notification(7, 'bhw', 'u-bhw-1', 'New task assigned', 'Cloudy water report at Mabini communal faucet.', 'assignment', 3, false, 'incident', 'inc-1'),
  notification(8, 'bhw', 'u-bhw-1', 'Source test due', 'Del Pilar Spring has no test in the last 30 days.', 'test_result', 12, false, 'source', 'src-8'),
  notification(9, 'bhw', 'u-bhw-1', 'Sanitation survey due', 'Purok 1 monthly sanitation survey is due this week.', 'system', 20, true, 'sync'),
  notification(10, 'bhw', 'u-bhw-1', 'Advisory for Purok 1', 'Scheduled line flushing tomorrow from 8:00 AM to 11:00 AM.', 'advisory', 12, true, 'advisory', 'adv-2'),
  notification(11, 'bhw', 'u-bhw-1', 'Incident update', 'The Purok 3 broken pipe has been isolated.', 'incident_update', 1, true, 'incident', 'inc-3'),
  notification(12, 'resident', 'u-res-1', 'Boil water before drinking', 'Rizal Spring tested positive for bacteria. Purok 2 advisory is active.', 'advisory', 6, false, 'advisory', 'adv-1'),
  notification(13, 'resident', 'u-res-1', 'Your report was assigned', 'Cloudy water at the Mabini communal faucet is assigned to BHW Ana Reyes.', 'incident_update', 3, false, 'incident', 'inc-1'),
  notification(14, 'resident', 'u-res-1', 'Scheduled interruption', 'Mabini line flushing tomorrow, 8:00 AM to 11:00 AM.', 'outage', 12, false, 'outage', 'out-2'),
  notification(15, 'resident', 'u-res-1', 'Water is back in Malinis', 'Service in Purok 5 has been restored.', 'outage', 24, true, 'outage', 'out-3'),
  notification(16, 'resident', 'u-res-1', 'Source test passed', 'Bonifacio Communal Faucet passed the latest test.', 'test_result', 30, true, 'source', 'src-6'),
  notification(17, 'resident', 'u-res-1', 'Welcome to WaterTrack', 'Rate your water daily and help keep the barangay safe.', 'system', 72, true),
];

export const SETTINGS: Settings = {
  barangayName: 'Barangay San Isidro',
  city: 'Los Baños, Laguna',
  smsNumber: '0917 000 0000',
  lat: 14.1691,
  lng: 121.2411,
  phMin: 6.5,
  phMax: 8.5,
  turbidityMax: 5,
  chlorineMin: 0.3,
  chlorineMax: 1.5,
  notifications: true,
};

export function buildSeed(): AppState {
  const billing = buildBillingSeed({
    now,
    puroks: PUROKS,
    residents: USERS.filter((user) => user.role === 'resident'),
    sources: SOURCES,
  });
  const primaryAccount = billing.waterAccounts.find((account) => account.userId === 'u-res-1');
  const primaryBill = billing.waterBills.find(
    (bill) =>
      bill.accountId === primaryAccount?.id &&
      ['unpaid', 'partial', 'overdue'].includes(bill.status),
  );
  const primaryPayment = billing.waterPayments.find(
    (payment) => payment.userId === 'u-res-1' && payment.status === 'completed',
  );
  const billingNotifications: AppNotification[] = [];
  if (primaryBill) {
    billingNotifications.push(
      notification(
        18,
        'resident',
        'u-res-1',
        'Your water bill is ready',
        `${primaryBill.billingPeriod}: ${primaryBill.billNo}. Due ${new Date(primaryBill.dueDate).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}.`,
        'system',
        20,
        false,
        'bill',
        primaryBill.id,
      ),
      notification(
        19,
        'resident',
        'u-res-1',
        'Payment reminder',
        'Your current water bill is still unpaid. Open My Bills to review the amount and pay.',
        'system',
        4,
        false,
        'bill',
        primaryBill.id,
      ),
    );
  }
  if (primaryPayment) {
    billingNotifications.push(
      notification(
        20,
        'resident',
        'u-res-1',
        'Payment confirmed (demo)',
        `${primaryPayment.transactionRef} was verified in demo mode. Open My Bills to view the sample receipt.`,
        'system',
        30,
        true,
        'payment',
        primaryPayment.id,
      ),
    );
  }

  return {
    seedVersion: SEED_VERSION,
    users: USERS,
    credentials: CREDENTIALS,
    puroks: PUROKS,
    sources: SOURCES,
    tests: TESTS,
    ratings: RATINGS,
    incidents: INCIDENTS,
    outages: OUTAGES,
    advisories: ADVISORIES,
    notifications: [...billingNotifications, ...NOTIFICATIONS],
    stations: STATIONS,
    stationInspections: STATION_INSPECTIONS,
    sanitation: SANITATION,
    health: HEALTH,
    ...billing,
    settings: SETTINGS,
    outbox: [],
    sessionUserId: null,
    pendingRegistrationEmail: null,
  };
}
