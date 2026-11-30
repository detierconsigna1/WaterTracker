export type Role = 'resident' | 'bhw' | 'admin';
export type UserStatus = 'pending' | 'active' | 'suspended';
export type Language = 'en' | 'fil' | 'ceb';

export type SourceStatus = 'safe' | 'caution' | 'unsafe' | 'unknown';
export type RatingLevel = 'clear' | 'cloudy' | 'bad_taste_smell' | 'no_supply';
export type IncidentStatus =
  | 'submitted'
  | 'verified'
  | 'assigned'
  | 'in_progress'
  | 'resolved'
  | 'closed'
  | 'reopened'
  | 'cancelled';
export type Urgency = 'low' | 'medium' | 'high' | 'critical';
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
export type OutageType = 'scheduled' | 'unscheduled';
export type OutageStatus = 'upcoming' | 'ongoing' | 'restored' | 'cancelled';
export type AdvisorySeverity = 'info' | 'warning' | 'critical';
export type AdvisoryType = 'boil_water' | 'interruption' | 'contamination' | 'health_tip' | 'emergency' | 'general';
export type NotificationType = 'incident_update' | 'advisory' | 'outage' | 'test_result' | 'assignment' | 'system';
export type Compliance = 'compliant' | 'for_improvement' | 'non_compliant';
export type PermitStatus = 'valid' | 'expired' | 'pending' | 'none';

export interface User {
  id: string;
  email: string | null;
  mobile: string;
  fullName: string;
  role: Role;
  status: UserStatus;
  purokId: string | null;
  householdId: string | null;
  address: string;
  language: Language;
  createdAt: string;
}

export interface Credential {
  userId: string;
  email: string | null;
  mobile: string;
  password: string;
}

export interface Purok {
  id: string;
  code: string;
  name: string;
  description: string;
  population: number;
  householdTarget: number;
  lat: number;
  lng: number;
}

export interface WaterSource {
  id: string;
  code: string;
  qrToken: string;
  name: string;
  type: string;
  purokId: string;
  location: string;
  lat: number;
  lng: number;
  operator: string;
  status: SourceStatus;
  note: string;
  lastTestDate: string | null;
  active: boolean;
}

export interface WaterTest {
  id: string;
  sourceId: string;
  purokId: string;
  testedBy: string;
  testedAt: string;
  ph: number;
  turbidity: number;
  chlorine: number;
  temperature: number;
  bacteria: 'negative' | 'positive' | 'inconclusive';
  status: SourceStatus;
  remarks: string;
}

export interface WaterRating {
  id: string;
  userId: string;
  purokId: string;
  level: RatingLevel;
  note: string;
  photoUri: string | null;
  createdAt: string;
}

export interface IncidentUpdate {
  id: string;
  at: string;
  by: string;
  action: string;
  note: string;
  status: IncidentStatus | null;
}

export type CancellationRequestStatus = 'pending' | 'approved' | 'rejected';

export interface IncidentCancellationRequest {
  requestedAt: string;
  requestedBy: string;
  reason: string;
  status: CancellationRequestStatus;
  reviewedAt: string | null;
  reviewedBy: string | null;
  reviewNote: string;
}

export interface Incident {
  id: string;
  ticketNo: string;
  residentId: string;
  purokId: string;
  category: IncidentCategory;
  urgency: Urgency;
  status: IncidentStatus;
  title: string;
  description: string;
  location: string;
  photoUri: string | null;
  assignedTo: string | null;
  origin: 'resident' | 'auto_pulse' | 'bhw' | 'admin';
  createdAt: string;
  updatedAt: string;
  updates: IncidentUpdate[];
  cancellationRequest?: IncidentCancellationRequest | null;
}

export interface Outage {
  id: string;
  purokId: string;
  type: OutageType;
  status: OutageStatus;
  title: string;
  description: string;
  startAt: string;
  endAt: string;
  waterBack: number;
  stillNoWater: number;
}

export interface Advisory {
  id: string;
  title: string;
  body: string;
  type: AdvisoryType;
  severity: AdvisorySeverity;
  purokId: string | null;
  active: boolean;
  createdAt: string;
  createdBy: string;
}

export interface AppNotification {
  id: string;
  userId: string | null;
  role: Role | null;
  title: string;
  body: string;
  type: NotificationType;
  read: boolean;
  createdAt: string;
  linkType?: 'incident' | 'source' | 'station' | 'outage' | 'advisory' | 'sync' | 'bill' | 'payment';
  linkId?: string;
}

export interface RefillingStation {
  id: string;
  name: string;
  purokId: string;
  operator: string;
  address: string;
  price: number;
  permit: PermitStatus;
  compliance: Compliance;
  status: SourceStatus;
  lastInspection: string | null;
  note: string;
}

export interface StationInspection {
  id: string;
  stationId: string;
  inspectedBy: string;
  inspectedAt: string;
  checklist: Record<string, boolean>;
  note: string;
  photoUri: string | null;
}

export interface SanitationRecord {
  id: string;
  purokId: string;
  householdCode: string | null;
  score: number;
  toilet: string;
  septic: string;
  checklist: Record<string, boolean>;
  notes: string;
  inspectedBy: string;
  inspectedAt: string;
  photoUri: string | null;
}

export interface HealthCase {
  id: string;
  purokId: string;
  illness: 'diarrhea' | 'typhoid' | 'cholera' | 'skin_infection' | 'hepatitis_a';
  ageGroup: 'under_5' | '5_17' | '18_59' | '60_plus';
  sex: 'female' | 'male' | 'unknown';
  reportedAt: string;
  suspectedSourceId: string | null;
}

export interface Settings {
  barangayName: string;
  city: string;
  smsNumber: string;
  lat: number;
  lng: number;
  phMin: number;
  phMax: number;
  turbidityMax: number;
  chlorineMin: number;
  chlorineMax: number;
  notifications: boolean;
}

export type AccountStatus = 'active' | 'inactive' | 'disconnected';
export type ConnectionStatus = 'connected' | 'disconnected' | 'suspended';
export type BillStatus = 'unpaid' | 'partial' | 'paid' | 'overdue' | 'cancelled';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'cancelled';
export type PaymentMethodKind = 'gcash' | 'maya' | 'cash_office' | 'bank_transfer';
export type PaymentChannel = 'digital' | 'cash' | 'bank';
export type ServiceStatusLevel = 'normal' | 'maintenance' | 'interruption' | 'emergency';
export type AnnouncementType =
  | 'interruption'
  | 'maintenance'
  | 'restoration'
  | 'payment_reminder'
  | 'emergency'
  | 'general';
export type AnnouncementStatus = 'active' | 'scheduled' | 'resolved' | 'expired';

export interface WaterAccount {
  id: string;
  accountNo: string;
  userId: string;
  purokId: string;
  holderName: string;
  status: AccountStatus;
  connectionStatus: ConnectionStatus;
  sourceId: string | null;
  meterNo: string;
  address: string;
  createdAt: string;
  isDemo: boolean;
}

export interface WaterBillCharge {
  label: string;
  amount: number;
}

export interface WaterBillDetail {
  id: string;
  billId: string;
  previousReading: number;
  currentReading: number;
  consumption: number;
  ratePerCubicMeter: number;
  waterCharge: number;
  otherCharges: WaterBillCharge[];
  totalAmount: number;
  readingDate: string;
  isDemo: boolean;
}

export interface WaterBill {
  id: string;
  billNo: string;
  accountId: string;
  userId: string;
  purokId: string;
  billingPeriod: string;
  periodStart: string;
  periodEnd: string;
  issueDate: string;
  dueDate: string;
  amountDue: number;
  amountPaid: number;
  status: BillStatus;
  createdAt: string;
  isDemo: boolean;
}

export interface PaymentMethod {
  id: string;
  name: string;
  kind: PaymentMethodKind;
  channel: PaymentChannel;
  instructions: string;
  enabled: boolean;
  requiresVerification: boolean;
  fee: number;
  isDemo: boolean;
}

export interface WaterPayment {
  id: string;
  transactionRef: string;
  billId: string;
  accountId: string;
  userId: string;
  amount: number;
  methodId: string;
  methodName: string;
  status: PaymentStatus;
  paidAt: string | null;
  createdAt: string;
  verifiedAt: string | null;
  verifiedBy: string | null;
  verificationNote: string;
  receiptId: string | null;
  failureReason: string | null;
  isDemo: boolean;
}

export interface PaymentReceipt {
  id: string;
  receiptNo: string;
  paymentId: string;
  billId: string;
  userId: string;
  accountId: string;
  issuedAt: string;
  isDemo: boolean;
}

export interface WaterConsumption {
  id: string;
  accountId: string;
  userId: string;
  period: string;
  periodStart: string;
  previousReading: number;
  currentReading: number;
  consumption: number;
  averageDaily: number;
  isDemo: boolean;
}

export interface WaterServiceStatus {
  id: string;
  purokId: string;
  status: ServiceStatusLevel;
  supplyAvailability: string;
  scheduledMaintenance: string | null;
  currentInterruption: string | null;
  updatedAt: string;
  isDemo: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  type: AnnouncementType;
  status: AnnouncementStatus;
  purokId: string | null;
  publishedAt: string;
  expiresAt: string | null;
  isDemo: boolean;
}

export interface PaymentAuditEntry {
  id: string;
  paymentId: string;
  billId: string;
  actorId: string | null;
  action: string;
  fromStatus: PaymentStatus | null;
  toStatus: PaymentStatus;
  note: string;
  at: string;
}

export interface OutboxItem {
  id: string;
  kind: string;
  label: string;
  createdAt: string;
  status: 'pending' | 'synced';
  payload: unknown;
}

export interface AppState {
  seedVersion: number;
  users: User[];
  credentials: Credential[];
  puroks: Purok[];
  sources: WaterSource[];
  tests: WaterTest[];
  ratings: WaterRating[];
  incidents: Incident[];
  outages: Outage[];
  advisories: Advisory[];
  notifications: AppNotification[];
  stations: RefillingStation[];
  stationInspections: StationInspection[];
  sanitation: SanitationRecord[];
  health: HealthCase[];
  waterAccounts: WaterAccount[];
  waterBills: WaterBill[];
  waterBillDetails: WaterBillDetail[];
  waterPayments: WaterPayment[];
  paymentMethods: PaymentMethod[];
  waterConsumption: WaterConsumption[];
  waterServiceStatuses: WaterServiceStatus[];
  announcements: Announcement[];
  paymentReceipts: PaymentReceipt[];
  paymentAudits: PaymentAuditEntry[];
  settings: Settings;
  outbox: OutboxItem[];
  sessionUserId: string | null;
  pendingRegistrationEmail: string | null;
}

export interface SessionUser {
  id: string;
  email: string | null;
  mobile: string;
  fullName: string;
  role: Role;
  status: UserStatus;
  purokId: string | null;
  householdId: string | null;
  address: string;
  language: Language;
}
