import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { buildSeed, DEMO_OTP, SEED_VERSION } from './seed';
import type {
  Advisory,
  AdvisorySeverity,
  AdvisoryType,
  AppNotification,
  AppState,
  HealthCase,
  Incident,
  IncidentCancellationRequest,
  IncidentCategory,
  IncidentStatus,
  Language,
  NotificationType,
  Outage,
  OutageType,
  PaymentAuditEntry,
  PaymentReceipt,
  RefillingStation,
  SanitationRecord,
  Settings,
  SourceStatus,
  StationInspection,
  Urgency,
  User,
  UserStatus,
  WaterPayment,
  WaterRating,
  WaterSource,
  WaterTest,
} from './types';
import {
  accountForUser,
  billBalance,
  canPayBill,
  nextPaymentReference,
} from './billing';
import {
  currentUser,
  findPurok,
  findSource,
  findStation,
  findUser,
  notificationsForUser,
  unreadNotificationCount,
} from './selectors';
import { isToday, isWithinHours } from '../utils/format';
import { newId, nextTicketNumber } from '../utils/id';

const STORAGE_KEY = 'watertrack.mobile.state.v1';

export interface RegisterInput {
  fullName: string;
  mobile: string;
  email?: string;
  password: string;
  purokId: string;
  address: string;
  language?: Language;
}

export interface StaffInput {
  fullName: string;
  mobile: string;
  email?: string;
  password: string;
  role: 'bhw' | 'admin';
  purokId: string | null;
}

export interface IncidentInput {
  category?: IncidentCategory;
  urgency?: Urgency;
  title: string;
  description: string;
  location: string;
  purokId: string;
  photoUri?: string | null;
}

export interface IncidentDetailsInput {
  title?: string;
  description?: string;
  location?: string;
  photoUri?: string | null;
}

export interface TestInput {
  sourceId: string;
  ph: number;
  turbidity: number;
  chlorine: number;
  temperature: number;
  bacteria: 'negative' | 'positive' | 'inconclusive';
  remarks: string;
  photoUri?: string | null;
}

export interface StationInspectionInput {
  stationId: string;
  checklist: Record<string, boolean>;
  note: string;
  photoUri?: string | null;
}

export interface SanitationInput {
  purokId: string;
  householdCode?: string;
  toilet: string;
  septic: string;
  checklist: Record<string, boolean>;
  notes: string;
  photoUri?: string | null;
}

export interface HealthCaseInput {
  purokId: string;
  illness: HealthCase['illness'];
  ageGroup: HealthCase['ageGroup'];
  sex: HealthCase['sex'];
  suspectedSourceId?: string | null;
}

export interface AdvisoryInput {
  title: string;
  body: string;
  type: AdvisoryType;
  severity: AdvisorySeverity;
  purokId: string | null;
}

export interface OutageInput {
  purokId: string;
  type: OutageType;
  title: string;
  description: string;
  startAt: string;
  endAt: string;
}

export interface SourceInput {
  name: string;
  type: string;
  purokId: string;
  location: string;
  operator: string;
  status: SourceStatus;
  note: string;
}

export interface StationInput {
  name: string;
  purokId: string;
  operator: string;
  address: string;
  price: number;
  permit: RefillingStation['permit'];
  compliance: RefillingStation['compliance'];
  status: SourceStatus;
  note: string;
}

interface AppContextValue {
  state: AppState;
  ready: boolean;
  user: User | null;
  online: boolean;
  unreadCount: number;
  signIn: (identifier: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
  register: (input: RegisterInput) => Promise<{ identifier: string }>;
  verifyOtp: (code: string) => Promise<User>;
  refreshSession: () => User | null;
  updateProfile: (patch: Partial<Pick<User, 'fullName' | 'mobile' | 'email' | 'address' | 'language'>>) => Promise<void>;
  approveUser: (userId: string) => Promise<void>;
  setUserStatus: (userId: string, status: UserStatus) => Promise<void>;
  addStaff: (input: StaffInput) => Promise<User>;
  rateWater: (level: WaterRating['level'], note: string, photoUri?: string | null) => Promise<{ rating: WaterRating; autoIncident?: Incident }>;
  submitIncident: (input: IncidentInput) => Promise<Incident>;
  updateIncidentDetails: (incidentId: string, patch: IncidentDetailsInput) => Promise<Incident>;
  cancelIncident: (incidentId: string, reason: string) => Promise<Incident>;
  requestIncidentCancellation: (incidentId: string, reason: string) => Promise<Incident>;
  respondToIncidentCancellation: (incidentId: string, approve: boolean, note?: string) => Promise<Incident>;
  deleteIncident: (incidentId: string) => Promise<void>;
  updateIncident: (
    incidentId: string,
    patch: { status?: IncidentStatus; assignedTo?: string | null; note?: string; action?: string },
  ) => Promise<void>;
  addIncidentUpdate: (incidentId: string, note: string) => Promise<void>;
  logSourceTest: (input: TestInput) => Promise<WaterTest>;
  inspectStation: (input: StationInspectionInput) => Promise<StationInspection>;
  submitSanitation: (input: SanitationInput) => Promise<SanitationRecord>;
  addHealthCase: (input: HealthCaseInput) => Promise<HealthCase>;
  addAdvisory: (input: AdvisoryInput) => Promise<Advisory>;
  setAdvisoryActive: (advisoryId: string, active: boolean) => Promise<void>;
  addOutage: (input: OutageInput) => Promise<Outage>;
  confirmOutage: (outageId: string, waterBack: boolean) => Promise<void>;
  setOutageStatus: (outageId: string, status: Outage['status']) => Promise<void>;
  addSource: (input: SourceInput) => Promise<WaterSource>;
  addStation: (input: StationInput) => Promise<RefillingStation>;
  createBillPayment: (billId: string, methodId: string, amount: number) => Promise<WaterPayment>;
  verifyDemoPayment: (paymentId: string, note?: string) => Promise<WaterPayment>;
  markPaymentFailed: (paymentId: string, reason: string) => Promise<WaterPayment>;
  toggleNotification: (notificationId: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  updateSettings: (patch: Partial<Settings>) => Promise<void>;
  resetDemo: () => Promise<void>;
  syncNow: () => Promise<number>;
}

const AppContext = createContext<AppContextValue | null>(null);

function makeNotification(
  user: User,
  title: string,
  body: string,
  type: NotificationType,
  linkType?: AppNotification['linkType'],
  linkId?: string,
): AppNotification {
  return {
    id: newId('notif'),
    userId: user.id,
    role: user.role,
    title,
    body,
    type,
    read: false,
    createdAt: new Date().toISOString(),
    linkType,
    linkId,
  };
}

function notifyUsers(
  users: User[],
  title: string,
  body: string,
  type: NotificationType,
  linkType?: AppNotification['linkType'],
  linkId?: string,
): AppNotification[] {
  return users.filter((user) => user.status === 'active').map((user) => makeNotification(user, title, body, type, linkType, linkId));
}

function adminsOf(state: AppState): User[] {
  return state.users.filter((user) => user.role === 'admin');
}

function bhwOfPurok(state: AppState, purokId: string): User[] {
  return state.users.filter((user) => user.role === 'bhw' && user.purokId === purokId);
}

function residentsOfPurok(state: AppState, purokId: string): User[] {
  return state.users.filter((user) => user.role === 'resident' && user.purokId === purokId);
}

function staffForPurok(state: AppState, purokId: string): User[] {
  return [...adminsOf(state), ...bhwOfPurok(state, purokId)];
}

const PENDING_INCIDENT_STATUSES: IncidentStatus[] = ['submitted', 'verified', 'assigned'];
const ACTIVE_INCIDENT_STATUSES: IncidentStatus[] = ['in_progress', 'reopened'];

function uniqueUsers(rows: (User | undefined)[]): User[] {
  const seen = new Set<string>();
  return rows.filter((row): row is User => {
    if (!row || seen.has(row.id)) return false;
    seen.add(row.id);
    return true;
  });
}

function assertIncidentOwner(incident: Incident, user: User) {
  if (incident.residentId !== user.id) {
    throw new Error('You can only manage your own reports.');
  }
}

function assertIncidentEditable(incident: Incident) {
  if (!PENDING_INCIDENT_STATUSES.includes(incident.status)) {
    throw new Error('Only pending reports can be edited.');
  }
}

function outboxItem(kind: string, label: string, payload: unknown) {
  return {
    id: newId('outbox'),
    kind,
    label,
    createdAt: new Date().toISOString(),
    status: 'pending' as const,
    payload,
  };
}

function paymentAudit(
  payment: WaterPayment,
  actorId: string | null,
  action: string,
  fromStatus: WaterPayment['status'] | null,
  toStatus: WaterPayment['status'],
  note: string,
  at: string,
): PaymentAuditEntry {
  return {
    id: newId('pa'),
    paymentId: payment.id,
    billId: payment.billId,
    actorId,
    action,
    fromStatus,
    toStatus,
    note,
    at,
  };
}

function receiptNumberFor(existing: PaymentReceipt[], now: Date): string {
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}`;
  const used = new Set(existing.map((receipt) => receipt.receiptNo));
  let counter = existing.length + 1;
  let candidate = `RCPT-${stamp}-${String(counter).padStart(5, '0')}`;
  while (used.has(candidate)) {
    counter += 1;
    candidate = `RCPT-${stamp}-${String(counter).padStart(5, '0')}`;
  }
  return candidate;
}

function evaluateTest(
  ph: number,
  turbidity: number,
  chlorine: number,
  bacteria: WaterTest['bacteria'],
  settings: Settings,
): SourceStatus {
  if (bacteria === 'positive') return 'unsafe';
  const issues: string[] = [];
  if (ph < settings.phMin || ph > settings.phMax) issues.push('pH');
  if (turbidity > settings.turbidityMax) issues.push('turbidity');
  if (chlorine < settings.chlorineMin || chlorine > settings.chlorineMax) issues.push('chlorine');
  if (bacteria === 'inconclusive') issues.push('bacteria');
  if (issues.length >= 2) return 'unsafe';
  if (issues.length === 1) return 'caution';
  return 'safe';
}

function normalizeIdentifier(value: string): string {
  return value.trim().toLowerCase();
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => buildSeed());
  const [ready, setReady] = useState(false);
  const [online, setOnline] = useState(true);
  const stateRef = useRef(state);
  const onlineRef = useRef(online);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    onlineRef.current = online;
  }, [online]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<AppState>;
        if (parsed.seedVersion === SEED_VERSION) {
          const base = buildSeed();
          setState({
            ...base,
            ...parsed,
            waterAccounts: parsed.waterAccounts ?? base.waterAccounts,
            waterBills: parsed.waterBills ?? base.waterBills,
            waterBillDetails: parsed.waterBillDetails ?? base.waterBillDetails,
            waterPayments: parsed.waterPayments ?? base.waterPayments,
            paymentMethods: parsed.paymentMethods ?? base.paymentMethods,
            waterConsumption: parsed.waterConsumption ?? base.waterConsumption,
            waterServiceStatuses: parsed.waterServiceStatuses ?? base.waterServiceStatuses,
            announcements: parsed.announcements ?? base.announcements,
            paymentReceipts: parsed.paymentReceipts ?? base.paymentReceipts,
            paymentAudits: parsed.paymentAudits ?? base.paymentAudits,
          });
        } else {
          setState(buildSeed());
        }
      })
      .catch(() => undefined)
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    const timer = setTimeout(() => {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state)).catch(() => undefined);
    }, 160);
    return () => clearTimeout(timer);
  }, [ready, state]);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((next) => {
      if (next.isConnected !== null) setOnline(next.isConnected);
    });
    return unsubscribe;
  }, []);

  const user = useMemo(() => currentUser(state), [state]);
  const unreadCount = useMemo(() => unreadNotificationCount(state, user), [state, user]);

  const signIn = useCallback(async (identifier: string, password: string) => {
    const current = stateRef.current;
    const normalized = normalizeIdentifier(identifier);
    const digits = identifier.replace(/\D/g, '');
    const credential = current.credentials.find(
      (row) =>
        row.email?.toLowerCase() === normalized ||
        (digits.length > 0 && row.mobile.replace(/\D/g, '') === digits),
    );
    if (!credential || credential.password !== password) {
      throw new Error('Invalid email/mobile or password.');
    }
    const found = findUser(current, credential.userId);
    if (!found) throw new Error('Account not found.');
    if (found.status === 'suspended') {
      throw new Error('This account is suspended. Contact the barangay admin.');
    }
    setState((prev) => ({ ...prev, sessionUserId: found.id, pendingRegistrationEmail: null }));
    return found;
  }, []);

  const signOut = useCallback(async () => {
    setState((prev) => ({ ...prev, sessionUserId: null, pendingRegistrationEmail: null }));
  }, []);

  const register = useCallback(async (input: RegisterInput) => {
    const current = stateRef.current;
    const email = input.email?.trim().toLowerCase() || null;
    const mobile = input.mobile.trim();
    const duplicate = current.credentials.find(
      (row) =>
        (email !== null && row.email?.toLowerCase() === email) ||
        (mobile.length > 0 && row.mobile.replace(/\D/g, '') === mobile.replace(/\D/g, '')),
    );
    if (duplicate) throw new Error('An account with this email or mobile already exists.');
    const purok = findPurok(current, input.purokId);
    if (!purok) throw new Error('Please choose a purok.');
    const residentCount = current.users.filter((row) => row.role === 'resident').length + 1;
    const created: User = {
      id: newId('u-res'),
      email,
      mobile,
      fullName: input.fullName.trim(),
      role: 'resident',
      status: 'pending',
      purokId: purok.id,
      householdId: `HH-${purok.code}-${String(residentCount).padStart(2, '0')}`,
      address: input.address.trim(),
      language: input.language ?? 'en',
      createdAt: new Date().toISOString(),
    };
    const identifier = email ?? mobile;
    const notifications = notifyUsers(
      adminsOf(current),
      'New resident registration',
      `${created.fullName} from ${purok.name} is waiting for approval.`,
      'system',
      'sync',
    );
    setState((prev) => ({
      ...prev,
      users: [...prev.users, created],
      credentials: [
        ...prev.credentials,
        { userId: created.id, email: created.email, mobile: created.mobile, password: input.password },
      ],
      notifications: [...notifications, ...prev.notifications],
      pendingRegistrationEmail: identifier,
    }));
    return { identifier };
  }, []);

  const verifyOtp = useCallback(async (code: string) => {
    const current = stateRef.current;
    if (code.trim() !== DEMO_OTP) throw new Error('The verification code is incorrect.');
    const identifier = current.pendingRegistrationEmail;
    if (!identifier) throw new Error('No pending registration found.');
    const found = current.users.find(
      (row) =>
        row.email?.toLowerCase() === identifier.toLowerCase() ||
        row.mobile.replace(/\D/g, '') === identifier.replace(/\D/g, ''),
    );
    if (!found) throw new Error('Pending account not found.');
    setState((prev) => ({ ...prev, sessionUserId: found.id, pendingRegistrationEmail: null }));
    return found;
  }, []);

  const refreshSession = useCallback(() => currentUser(stateRef.current), []);

  const updateProfile = useCallback(
    async (patch: Partial<Pick<User, 'fullName' | 'mobile' | 'email' | 'address' | 'language'>>) => {
      const current = stateRef.current;
      if (!current.sessionUserId) throw new Error('You are not signed in.');
      setState((prev) => ({
        ...prev,
        users: prev.users.map((row) =>
          row.id === prev.sessionUserId ? { ...row, ...patch } : row,
        ),
        credentials: prev.credentials.map((row) =>
          row.userId === prev.sessionUserId
            ? {
                ...row,
                email: patch.email !== undefined ? patch.email : row.email,
                mobile: patch.mobile !== undefined ? patch.mobile : row.mobile,
              }
            : row,
        ),
      }));
    },
    [],
  );

  const approveUser = useCallback(async (userId: string) => {
    const current = stateRef.current;
    const found = findUser(current, userId);
    if (!found) throw new Error('User not found.');
    const notification = makeNotification(
      found,
      'Account approved',
      'Your WaterTrack account has been approved. You can now use the resident app.',
      'system',
    );
    setState((prev) => ({
      ...prev,
      users: prev.users.map((row) => (row.id === userId ? { ...row, status: 'active' } : row)),
      notifications: [notification, ...prev.notifications],
    }));
  }, []);

  const setUserStatus = useCallback(async (userId: string, status: UserStatus) => {
    const current = stateRef.current;
    const found = findUser(current, userId);
    if (!found) throw new Error('User not found.');
    const notification = makeNotification(
      found,
      status === 'active' ? 'Account reactivated' : 'Account suspended',
      status === 'active'
        ? 'Your WaterTrack account is active again.'
        : 'Your WaterTrack account has been suspended. Contact the barangay admin.',
      'system',
    );
    setState((prev) => ({
      ...prev,
      users: prev.users.map((row) => (row.id === userId ? { ...row, status } : row)),
      notifications: [notification, ...prev.notifications],
    }));
  }, []);

  const addStaff = useCallback(async (input: StaffInput) => {
    const current = stateRef.current;
    const email = input.email?.trim().toLowerCase() || null;
    const mobile = input.mobile.trim();
    const duplicate = current.credentials.find(
      (row) =>
        (email !== null && row.email?.toLowerCase() === email) ||
        row.mobile.replace(/\D/g, '') === mobile.replace(/\D/g, ''),
    );
    if (duplicate) throw new Error('An account with this email or mobile already exists.');
    const purok = input.purokId ? findPurok(current, input.purokId) : undefined;
    const created: User = {
      id: newId(input.role === 'admin' ? 'u-admin' : 'u-bhw'),
      email,
      mobile,
      fullName: input.fullName.trim(),
      role: input.role,
      status: 'active',
      purokId: input.role === 'admin' ? (input.purokId ?? null) : (purok?.id ?? null),
      householdId: null,
      address: purok?.name ?? 'Barangay San Isidro',
      language: 'en',
      createdAt: new Date().toISOString(),
    };
    const notification = makeNotification(
      created,
      'Welcome to WaterTrack',
      'Your staff account has been created. You can now sign in.',
      'system',
    );
    setState((prev) => ({
      ...prev,
      users: [...prev.users, created],
      credentials: [
        ...prev.credentials,
        { userId: created.id, email: created.email, mobile: created.mobile, password: input.password },
      ],
      notifications: [notification, ...prev.notifications],
    }));
    return created;
  }, []);

  const rateWater = useCallback(
    async (level: WaterRating['level'], note: string, photoUri?: string | null) => {
      const current = stateRef.current;
      const found = currentUser(current);
      if (!found) throw new Error('You are not signed in.');
      if (!found.purokId) throw new Error('Your account has no purok assigned.');
      const rating: WaterRating = {
        id: newId('rating'),
        userId: found.id,
        purokId: found.purokId,
        level,
        note: note.trim(),
        photoUri: photoUri ?? null,
        createdAt: new Date().toISOString(),
      };
      const existing = current.ratings.find(
        (row) => row.userId === found.id && isToday(row.createdAt),
      );
      const savedRating: WaterRating = existing
        ? { ...existing, level, note: note.trim(), photoUri: photoUri ?? null, createdAt: new Date().toISOString() }
        : rating;
      const nextRatings = existing
        ? current.ratings.map((row) => (row.id === existing.id ? savedRating : row))
        : [savedRating, ...current.ratings];
      const recentProblems = nextRatings.filter(
        (row) =>
          row.purokId === found.purokId &&
          isWithinHours(row.createdAt, 6) &&
          ['cloudy', 'bad_taste_smell', 'no_supply'].includes(row.level),
      );
      const alreadyAuto = current.incidents.some(
        (incident) =>
          incident.purokId === found.purokId &&
          incident.origin === 'auto_pulse' &&
          isWithinHours(incident.createdAt, 6) &&
          !['resolved', 'closed', 'cancelled'].includes(incident.status),
      );
      let autoIncident: Incident | undefined;
      const notifications: AppNotification[] = [];
      if (recentProblems.length >= 3 && !alreadyAuto) {
        const purok = findPurok(current, found.purokId);
        const createdAt = new Date().toISOString();
        autoIncident = {
          id: newId('inc'),
          ticketNo: nextTicketNumber(current.incidents),
          residentId: found.id,
          purokId: found.purokId,
          category: 'dirty_water',
          urgency: 'high',
          status: 'submitted',
          title: `Probable water quality issue in ${purok?.name ?? 'the purok'}`,
          description: `${recentProblems.length} households reported cloudy, bad-tasting, or missing water in the last 6 hours.`,
          location: purok?.name ?? 'Purok',
          photoUri: null,
          assignedTo: null,
          origin: 'auto_pulse',
          createdAt,
          updatedAt: createdAt,
          updates: [
            {
              id: newId('upd'),
              at: createdAt,
              by: found.id,
              action: 'Auto-created from water pulse',
              note: 'Three or more households reported a possible water problem.',
              status: 'submitted',
            },
          ],
        };
        notifications.push(
          ...notifyUsers(
            staffForPurok(current, found.purokId),
            'Probable water issue detected',
            `${autoIncident.ticketNo} was auto-created for ${purok?.name ?? 'a purok'}.`,
            'incident_update',
            'incident',
            autoIncident.id,
          ),
        );
      }
      setState((prev) => ({
        ...prev,
        ratings: existing
          ? prev.ratings.map((row) => (row.id === existing.id ? savedRating : row))
          : [savedRating, ...prev.ratings],
        incidents: autoIncident ? [autoIncident, ...prev.incidents] : prev.incidents,
        notifications: [...notifications, ...prev.notifications],
      }));
      return { rating: savedRating, autoIncident };
    },
    [],
  );

  const submitIncident = useCallback(async (input: IncidentInput) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const createdAt = new Date().toISOString();
    const incident: Incident = {
      id: newId('inc'),
      ticketNo: nextTicketNumber(current.incidents),
      residentId: found.id,
      purokId: input.purokId,
      category: input.category ?? 'other',
      urgency: input.urgency ?? 'medium',
      status: 'submitted',
      title: input.title.trim(),
      description: input.description.trim(),
      location: input.location.trim(),
      photoUri: input.photoUri ?? null,
      assignedTo: null,
      origin: found.role === 'resident' ? 'resident' : found.role === 'bhw' ? 'bhw' : 'admin',
      createdAt,
      updatedAt: createdAt,
      updates: [
        {
          id: newId('upd'),
          at: createdAt,
          by: found.id,
          action: 'Report submitted',
          note: input.description.trim(),
          status: 'submitted',
        },
      ],
    };
    const notifications = notifyUsers(
      staffForPurok(current, input.purokId),
      'New incident report',
      `${incident.ticketNo}: ${incident.title}`,
      'incident_update',
      'incident',
      incident.id,
    );
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('incident', `Report ${incident.ticketNo}`, incident), ...current.outbox];
    setState((prev) => ({
      ...prev,
      incidents: [incident, ...prev.incidents],
      notifications: [...notifications, ...prev.notifications],
      outbox,
    }));
    return incident;
  }, []);

  const updateIncident = useCallback(
    async (
      incidentId: string,
      patch: { status?: IncidentStatus; assignedTo?: string | null; note?: string; action?: string },
    ) => {
      const current = stateRef.current;
      const found = currentUser(current);
      if (!found) throw new Error('You are not signed in.');
      const incident = current.incidents.find((row) => row.id === incidentId);
      if (!incident) throw new Error('Incident not found.');
      if (found.role === 'resident' && incident.residentId !== found.id) {
        throw new Error('You can only manage your own reports.');
      }
      const at = new Date().toISOString();
      const assignedTo =
        patch.assignedTo !== undefined
          ? patch.assignedTo
          : patch.status === 'in_progress' && !incident.assignedTo && found.role === 'bhw'
            ? found.id
            : incident.assignedTo;
      const status = patch.status ?? incident.status;
      const note = patch.note?.trim() ?? '';
      const update = {
        id: newId('upd'),
        at,
        by: found.id,
        action: patch.action ?? (patch.status ? `Status: ${status.replace(/_/g, ' ')}` : 'Update'),
        note,
        status: patch.status ?? null,
      };
      const updated: Incident = {
        ...incident,
        status,
        assignedTo,
        updatedAt: at,
        updates: [...incident.updates, update],
      };
      const notifications: AppNotification[] = [];
      const resident = findUser(current, incident.residentId);
      if (resident) {
        notifications.push(
          makeNotification(
            resident,
            'Report updated',
            `${incident.ticketNo} is now ${status.replace(/_/g, ' ')}.${note ? ` ${note}` : ''}`,
            'incident_update',
            'incident',
            incident.id,
          ),
        );
      }
      if (assignedTo && assignedTo !== incident.assignedTo) {
        const assignee = findUser(current, assignedTo);
        if (assignee) {
          notifications.push(
            makeNotification(
              assignee,
              'Task assigned',
              `${incident.ticketNo}: ${incident.title}`,
              'assignment',
              'incident',
              incident.id,
            ),
          );
        }
      }
      const outbox = onlineRef.current
        ? current.outbox
        : [outboxItem('incident_update', `Update ${incident.ticketNo}`, { incidentId, patch, update }), ...current.outbox];
      setState((prev) => ({
        ...prev,
        incidents: prev.incidents.map((row) => (row.id === incidentId ? updated : row)),
        notifications: [...notifications, ...prev.notifications],
        outbox,
      }));
    },
    [],
  );

  const updateIncidentDetails = useCallback(async (incidentId: string, patch: IncidentDetailsInput) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const incident = current.incidents.find((row) => row.id === incidentId);
    if (!incident) throw new Error('Report not found.');
    assertIncidentOwner(incident, found);
    assertIncidentEditable(incident);

    const title = patch.title !== undefined ? patch.title.trim() : incident.title;
    const description = patch.description !== undefined ? patch.description.trim() : incident.description;
    const location = patch.location !== undefined ? patch.location.trim() : incident.location;
    const photoUri = patch.photoUri !== undefined ? patch.photoUri : incident.photoUri;
    if (title.length < 4) throw new Error('Add a short report title.');
    if (description.length < 12) throw new Error('Describe what happened in a little more detail.');
    if (location.length < 3) throw new Error('Add a nearby landmark.');

    const at = new Date().toISOString();
    const updated: Incident = {
      ...incident,
      title,
      description,
      location,
      photoUri,
      updatedAt: at,
      updates: [
        ...incident.updates,
        {
          id: newId('upd'),
          at,
          by: found.id,
          action: 'Report details updated',
          note: 'Resident edited the report details.',
          status: null,
        },
      ],
    };
    const outbox = onlineRef.current
      ? current.outbox
      : [
          outboxItem('incident_edit', `Edit ${incident.ticketNo}`, {
            incidentId,
            patch: { title, description, location, photoUri },
          }),
          ...current.outbox,
        ];
    setState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((row) => (row.id === incidentId ? updated : row)),
      outbox,
    }));
    return updated;
  }, []);

  const cancelIncident = useCallback(async (incidentId: string, reason: string) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const incident = current.incidents.find((row) => row.id === incidentId);
    if (!incident) throw new Error('Report not found.');
    assertIncidentOwner(incident, found);
    if (!PENDING_INCIDENT_STATUSES.includes(incident.status)) {
      if (ACTIVE_INCIDENT_STATUSES.includes(incident.status)) {
        throw new Error('This report is already in progress. Send a cancellation request instead.');
      }
      throw new Error('This report can no longer be cancelled.');
    }

    const at = new Date().toISOString();
    const reasonText = reason.trim() || 'Cancelled by resident.';
    const cancellationRequest: IncidentCancellationRequest = {
      requestedAt: at,
      requestedBy: found.id,
      reason: reasonText,
      status: 'approved',
      reviewedAt: at,
      reviewedBy: found.id,
      reviewNote: 'Cancelled immediately by resident.',
    };
    const updated: Incident = {
      ...incident,
      status: 'cancelled',
      cancellationRequest,
      updatedAt: at,
      updates: [
        ...incident.updates,
        {
          id: newId('upd'),
          at,
          by: found.id,
          action: 'Report cancelled',
          note: reasonText,
          status: 'cancelled',
        },
      ],
    };
    const recipients = uniqueUsers([
      ...staffForPurok(current, incident.purokId),
      findUser(current, incident.assignedTo),
    ]).filter((row) => row.id !== found.id);
    const notifications = recipients.map((row) =>
      makeNotification(
        row,
        'Report cancelled',
        `${incident.ticketNo}: ${incident.title} — ${reasonText}`,
        'incident_update',
        'incident',
        incident.id,
      ),
    );
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('incident_cancel', `Cancel ${incident.ticketNo}`, { incidentId, reason: reasonText }), ...current.outbox];
    setState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((row) => (row.id === incidentId ? updated : row)),
      notifications: [...notifications, ...prev.notifications],
      outbox,
    }));
    return updated;
  }, []);

  const requestIncidentCancellation = useCallback(async (incidentId: string, reason: string) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const incident = current.incidents.find((row) => row.id === incidentId);
    if (!incident) throw new Error('Report not found.');
    assertIncidentOwner(incident, found);
    if (!ACTIVE_INCIDENT_STATUSES.includes(incident.status)) {
      throw new Error('Only reports in progress need a cancellation request.');
    }
    if (incident.cancellationRequest?.status === 'pending') {
      throw new Error('A cancellation request is already waiting for admin approval.');
    }
    const reasonText = reason.trim();
    if (reasonText.length < 5) throw new Error('Tell the barangay why you want to cancel this report.');

    const at = new Date().toISOString();
    const cancellationRequest: IncidentCancellationRequest = {
      requestedAt: at,
      requestedBy: found.id,
      reason: reasonText,
      status: 'pending',
      reviewedAt: null,
      reviewedBy: null,
      reviewNote: '',
    };
    const updated: Incident = {
      ...incident,
      cancellationRequest,
      updatedAt: at,
      updates: [
        ...incident.updates,
        {
          id: newId('upd'),
          at,
          by: found.id,
          action: 'Cancellation requested',
          note: reasonText,
          status: null,
        },
      ],
    };
    const notifications = adminsOf(current)
      .filter((row) => row.id !== found.id)
      .map((row) =>
        makeNotification(
          row,
          'Cancellation request',
          `${incident.ticketNo}: ${incident.title} — ${reasonText}`,
          'incident_update',
          'incident',
          incident.id,
        ),
      );
    const outbox = onlineRef.current
      ? current.outbox
      : [
          outboxItem('incident_cancellation_request', `Cancellation request ${incident.ticketNo}`, {
            incidentId,
            reason: reasonText,
          }),
          ...current.outbox,
        ];
    setState((prev) => ({
      ...prev,
      incidents: prev.incidents.map((row) => (row.id === incidentId ? updated : row)),
      notifications: [...notifications, ...prev.notifications],
      outbox,
    }));
    return updated;
  }, []);

  const respondToIncidentCancellation = useCallback(
    async (incidentId: string, approve: boolean, note?: string) => {
      const current = stateRef.current;
      const found = currentUser(current);
      if (!found) throw new Error('You are not signed in.');
      if (found.role !== 'admin') throw new Error('Only an administrator can review cancellation requests.');
      const incident = current.incidents.find((row) => row.id === incidentId);
      if (!incident) throw new Error('Report not found.');
      const request = incident.cancellationRequest;
      if (!request || request.status !== 'pending') throw new Error('There is no pending cancellation request.');
      if (!ACTIVE_INCIDENT_STATUSES.includes(incident.status)) {
        throw new Error('This report is no longer in progress.');
      }

      const at = new Date().toISOString();
      const reviewNote =
        note?.trim() || (approve ? 'Cancellation approved by admin.' : 'Cancellation request declined by admin.');
      const cancellationRequest: IncidentCancellationRequest = {
        ...request,
        status: approve ? 'approved' : 'rejected',
        reviewedAt: at,
        reviewedBy: found.id,
        reviewNote,
      };
      const nextStatus: IncidentStatus = approve ? 'cancelled' : incident.status;
      const updated: Incident = {
        ...incident,
        status: nextStatus,
        cancellationRequest,
        updatedAt: at,
        updates: [
          ...incident.updates,
          {
            id: newId('upd'),
            at,
            by: found.id,
            action: approve ? 'Cancellation approved' : 'Cancellation request declined',
            note: reviewNote,
            status: approve ? 'cancelled' : null,
          },
        ],
      };
      const recipients = uniqueUsers([findUser(current, incident.residentId), findUser(current, incident.assignedTo)]).filter(
        (row) => row.id !== found.id,
      );
      const notifications = recipients.map((row) =>
        makeNotification(
          row,
          approve ? 'Report cancelled' : 'Cancellation request declined',
          `${incident.ticketNo}: ${incident.title} — ${reviewNote}`,
          'incident_update',
          'incident',
          incident.id,
        ),
      );
      const outbox = onlineRef.current
        ? current.outbox
        : [
            outboxItem('incident_cancellation_response', `Cancellation review ${incident.ticketNo}`, {
              incidentId,
              approve,
              note: reviewNote,
            }),
            ...current.outbox,
          ];
      setState((prev) => ({
        ...prev,
        incidents: prev.incidents.map((row) => (row.id === incidentId ? updated : row)),
        notifications: [...notifications, ...prev.notifications],
        outbox,
      }));
      return updated;
    },
    [],
  );

  const deleteIncident = useCallback(async (incidentId: string) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const incident = current.incidents.find((row) => row.id === incidentId);
    if (!incident) throw new Error('Report not found.');
    assertIncidentOwner(incident, found);
    if (ACTIVE_INCIDENT_STATUSES.includes(incident.status)) {
      throw new Error('Reports in progress cannot be deleted. Request cancellation instead.');
    }

    const outbox = onlineRef.current
      ? current.outbox
      : [
          outboxItem('incident_delete', `Delete ${incident.ticketNo}`, {
            incidentId,
            ticketNo: incident.ticketNo,
          }),
          ...current.outbox,
        ];
    setState((prev) => ({
      ...prev,
      incidents: prev.incidents.filter((row) => row.id !== incidentId),
      notifications: prev.notifications.filter(
        (notification) => !(notification.linkType === 'incident' && notification.linkId === incidentId),
      ),
      outbox,
    }));
  }, []);

  const addIncidentUpdate = useCallback(
    async (incidentId: string, note: string) => {
      await updateIncident(incidentId, { note, action: 'Comment' });
    },
    [updateIncident],
  );

  const logSourceTest = useCallback(async (input: TestInput) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const source = findSource(current, input.sourceId);
    if (!source) throw new Error('Source not found.');
    const status = evaluateTest(input.ph, input.turbidity, input.chlorine, input.bacteria, current.settings);
    const testedAt = new Date().toISOString();
    const test: WaterTest = {
      id: newId('test'),
      sourceId: source.id,
      purokId: source.purokId,
      testedBy: found.id,
      testedAt,
      ph: input.ph,
      turbidity: input.turbidity,
      chlorine: input.chlorine,
      temperature: input.temperature,
      bacteria: input.bacteria,
      status,
      remarks: input.remarks.trim(),
    };
    const notifications = notifyUsers(
      [...residentsOfPurok(current, source.purokId), ...staffForPurok(current, source.purokId)],
      'New water test result',
      `${source.name}: ${status === 'safe' ? 'Safe' : status === 'caution' ? 'Caution' : 'Unsafe'}. ${input.remarks.trim()}`,
      'test_result',
      'source',
      source.id,
    );
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('source_test', `Test ${source.code}`, test), ...current.outbox];
    setState((prev) => ({
      ...prev,
      tests: [test, ...prev.tests],
      sources: prev.sources.map((row) =>
        row.id === source.id ? { ...row, status, lastTestDate: testedAt, note: input.remarks.trim() || row.note } : row,
      ),
      notifications: [...notifications, ...prev.notifications],
      outbox,
    }));
    return test;
  }, []);

  const inspectStation = useCallback(async (input: StationInspectionInput) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const station = findStation(current, input.stationId);
    if (!station) throw new Error('Station not found.');
    const critical = ['permit', 'sourceSafe', 'storageClean', 'testCurrent'];
    const failedCritical = critical.some((key) => !input.checklist[key]);
    const allPassed = Object.values(input.checklist).every(Boolean);
    const compliance = failedCritical ? 'non_compliant' : allPassed ? 'compliant' : 'for_improvement';
    const status: SourceStatus = failedCritical ? 'unsafe' : allPassed ? 'safe' : 'caution';
    const inspectedAt = new Date().toISOString();
    const inspection: StationInspection = {
      id: newId('si'),
      stationId: station.id,
      inspectedBy: found.id,
      inspectedAt,
      checklist: input.checklist,
      note: input.note.trim(),
      photoUri: input.photoUri ?? null,
    };
    const notifications = notifyUsers(
      [...adminsOf(current), ...bhwOfPurok(current, station.purokId)],
      'Station inspection saved',
      `${station.name}: ${compliance.replace(/_/g, ' ')}.`,
      'system',
      'station',
      station.id,
    );
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('station_inspection', `Inspection ${station.name}`, inspection), ...current.outbox];
    setState((prev) => ({
      ...prev,
      stationInspections: [inspection, ...prev.stationInspections],
      stations: prev.stations.map((row) =>
        row.id === station.id
          ? { ...row, compliance, status, lastInspection: inspectedAt, note: input.note.trim() || row.note }
          : row,
      ),
      notifications: [...notifications, ...prev.notifications],
      outbox,
    }));
    return inspection;
  }, []);

  const submitSanitation = useCallback(async (input: SanitationInput) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const total = Object.keys(input.checklist).length;
    const passed = Object.values(input.checklist).filter(Boolean).length;
    const score = total ? Math.round((passed / total) * 100) : 0;
    const record: SanitationRecord = {
      id: newId('san'),
      purokId: input.purokId,
      householdCode: input.householdCode?.trim() || null,
      score,
      toilet: input.toilet,
      septic: input.septic,
      checklist: input.checklist,
      notes: input.notes.trim(),
      inspectedBy: found.id,
      inspectedAt: new Date().toISOString(),
      photoUri: input.photoUri ?? null,
    };
    const notifications = notifyUsers(
      [...adminsOf(current), ...bhwOfPurok(current, input.purokId)],
      'Sanitation survey saved',
      `${findPurok(current, input.purokId)?.name ?? 'Purok'}: score ${score}.`,
      'system',
      'sync',
    );
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('sanitation', 'Sanitation survey', record), ...current.outbox];
    setState((prev) => ({
      ...prev,
      sanitation: [record, ...prev.sanitation],
      notifications: [...notifications, ...prev.notifications],
      outbox,
    }));
    return record;
  }, []);

  const addHealthCase = useCallback(async (input: HealthCaseInput) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const record: HealthCase = {
      id: newId('health'),
      purokId: input.purokId,
      illness: input.illness,
      ageGroup: input.ageGroup,
      sex: input.sex,
      reportedAt: new Date().toISOString(),
      suspectedSourceId: input.suspectedSourceId ?? null,
    };
    const notifications = notifyUsers(
      [...adminsOf(current), ...bhwOfPurok(current, input.purokId)],
      'Health case logged',
      `A ${input.illness.replace(/_/g, ' ')} case was logged for ${findPurok(current, input.purokId)?.name ?? 'a purok'}.`,
      'system',
      'sync',
    );
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('health_case', 'Health case', record), ...current.outbox];
    setState((prev) => ({
      ...prev,
      health: [record, ...prev.health],
      notifications: [...notifications, ...prev.notifications],
      outbox,
    }));
    return record;
  }, []);

  const addAdvisory = useCallback(async (input: AdvisoryInput) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const advisory: Advisory = {
      id: newId('adv'),
      title: input.title.trim(),
      body: input.body.trim(),
      type: input.type,
      severity: input.severity,
      purokId: input.purokId,
      active: true,
      createdAt: new Date().toISOString(),
      createdBy: found.id,
    };
    const audience = input.purokId
      ? [...residentsOfPurok(current, input.purokId), ...staffForPurok(current, input.purokId)]
      : current.users.filter((row) => row.role === 'resident' || row.role === 'bhw' || row.role === 'admin');
    const notifications = notifyUsers(
      audience,
      input.severity === 'critical' ? 'Critical advisory' : 'New advisory',
      advisory.title,
      'advisory',
      'advisory',
      advisory.id,
    );
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('advisory', advisory.title, advisory), ...current.outbox];
    setState((prev) => ({
      ...prev,
      advisories: [advisory, ...prev.advisories],
      notifications: [...notifications, ...prev.notifications],
      outbox,
    }));
    return advisory;
  }, []);

  const setAdvisoryActive = useCallback(async (advisoryId: string, active: boolean) => {
    const current = stateRef.current;
    const advisory = current.advisories.find((row) => row.id === advisoryId);
    if (!advisory) throw new Error('Advisory not found.');
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('advisory_status', `${advisory.title} ${active ? 'reactivated' : 'archived'}`, { advisoryId, active }), ...current.outbox];
    setState((prev) => ({
      ...prev,
      advisories: prev.advisories.map((row) => (row.id === advisoryId ? { ...row, active } : row)),
      outbox,
    }));
  }, []);

  const addOutage = useCallback(async (input: OutageInput) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const outage: Outage = {
      id: newId('out'),
      purokId: input.purokId,
      type: input.type,
      status: new Date(input.startAt).getTime() <= Date.now() ? 'ongoing' : 'upcoming',
      title: input.title.trim(),
      description: input.description.trim(),
      startAt: input.startAt,
      endAt: input.endAt,
      waterBack: 0,
      stillNoWater: 0,
    };
    const notifications = notifyUsers(
      [...residentsOfPurok(current, input.purokId), ...staffForPurok(current, input.purokId)],
      outage.status === 'ongoing' ? 'Water interruption' : 'Scheduled interruption',
      outage.title,
      'outage',
      'outage',
      outage.id,
    );
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('outage', outage.title, outage), ...current.outbox];
    setState((prev) => ({
      ...prev,
      outages: [outage, ...prev.outages],
      notifications: [...notifications, ...prev.notifications],
      outbox,
    }));
    return outage;
  }, []);

  const confirmOutage = useCallback(async (outageId: string, waterBack: boolean) => {
    const current = stateRef.current;
    const outage = current.outages.find((row) => row.id === outageId);
    if (!outage) throw new Error('Outage not found.');
    const updated: Outage = {
      ...outage,
      waterBack: outage.waterBack + (waterBack ? 1 : 0),
      stillNoWater: outage.stillNoWater + (waterBack ? 0 : 1),
    };
    const notifications =
      !waterBack && updated.stillNoWater >= 3
        ? notifyUsers(
            adminsOf(current),
            'Residents still have no water',
            `${updated.title}: ${updated.stillNoWater} households reported no water.`,
            'outage',
            'outage',
            outage.id,
          )
        : [];
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('outage_confirmation', `Confirm ${outage.title}`, { outageId, waterBack }), ...current.outbox];
    setState((prev) => ({
      ...prev,
      outages: prev.outages.map((row) => (row.id === outageId ? updated : row)),
      notifications: [...notifications, ...prev.notifications],
      outbox,
    }));
  }, []);

  const setOutageStatus = useCallback(async (outageId: string, status: Outage['status']) => {
    const current = stateRef.current;
    const outage = current.outages.find((row) => row.id === outageId);
    if (!outage) throw new Error('Outage not found.');
    const notifications = notifyUsers(
      [...residentsOfPurok(current, outage.purokId), ...staffForPurok(current, outage.purokId)],
      status === 'restored' ? 'Water supply restored' : 'Outage update',
      `${outage.title} is now ${status}.`,
      'outage',
      'outage',
      outage.id,
    );
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('outage_status', `Outage ${status}`, { outageId, status }), ...current.outbox];
    setState((prev) => ({
      ...prev,
      outages: prev.outages.map((row) => (row.id === outageId ? { ...row, status } : row)),
      notifications: [...notifications, ...prev.notifications],
      outbox,
    }));
  }, []);

  const addSource = useCallback(async (input: SourceInput) => {
    const current = stateRef.current;
    const purok = findPurok(current, input.purokId);
    if (!purok) throw new Error('Purok not found.');
    const count = current.sources.filter((source) => source.purokId === input.purokId).length + 1;
    const code = `WS-${purok.code}-${String(count).padStart(2, '0')}`;
    const source: WaterSource = {
      id: newId('src'),
      code,
      qrToken: `WT1:${code}-${Math.floor(1000 + Math.random() * 9000)}`,
      name: input.name.trim(),
      type: input.type,
      purokId: input.purokId,
      location: input.location.trim(),
      lat: purok.lat + (Math.random() - 0.5) * 0.002,
      lng: purok.lng + (Math.random() - 0.5) * 0.002,
      operator: input.operator.trim(),
      status: input.status,
      note: input.note.trim(),
      lastTestDate: null,
      active: true,
    };
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('source', `New source ${source.code}`, source), ...current.outbox];
    setState((prev) => ({
      ...prev,
      sources: [source, ...prev.sources],
      outbox,
    }));
    return source;
  }, []);

  const addStation = useCallback(async (input: StationInput) => {
    const current = stateRef.current;
    const station: RefillingStation = {
      id: newId('st'),
      name: input.name.trim(),
      purokId: input.purokId,
      operator: input.operator.trim(),
      address: input.address.trim(),
      price: input.price,
      permit: input.permit,
      compliance: input.compliance,
      status: input.status,
      lastInspection: null,
      note: input.note.trim(),
    };
    const outbox = onlineRef.current
      ? current.outbox
      : [outboxItem('station', `New station ${station.name}`, station), ...current.outbox];
    setState((prev) => ({
      ...prev,
      stations: [station, ...prev.stations],
      outbox,
    }));
    return station;
  }, []);

  const createBillPayment = useCallback(async (billId: string, methodId: string, amount: number) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    if (found.role !== 'resident') throw new Error('Only residents can pay a water bill.');
    if (!onlineRef.current) {
      throw new Error('You need to be online to start a payment. Try again when connected.');
    }
    const account = accountForUser(current, found);
    if (!account) throw new Error('No water account is linked to this profile yet.');
    if (account.status !== 'active' || account.connectionStatus !== 'connected') {
      throw new Error('This water account is inactive. Contact the barangay office before paying.');
    }
    const bill = current.waterBills.find(
      (row) => row.id === billId && row.userId === found.id && row.accountId === account.id,
    );
    if (!bill) throw new Error('Water bill not found for your account.');
    const check = canPayBill(current, bill);
    if (!check.ok) throw new Error(check.reason ?? 'This bill cannot be paid right now.');
    const method = current.paymentMethods.find((row) => row.id === methodId && row.enabled);
    if (!method) throw new Error('Choose an available payment method.');

    const balance = billBalance(bill);
    const value = Math.round(Number(amount) * 100) / 100;
    if (!Number.isFinite(value)) throw new Error('Enter a valid amount to pay.');
    if (value <= 0) throw new Error('The amount to pay must be greater than zero.');
    if (value > balance + 0.005) {
      throw new Error(`The amount cannot be more than the remaining balance of ${balance.toFixed(2)}.`);
    }

    const at = new Date().toISOString();
    const payment: WaterPayment = {
      id: newId('wp'),
      transactionRef: nextPaymentReference(current.waterPayments, new Date()),
      billId: bill.id,
      accountId: account.id,
      userId: found.id,
      amount: value,
      methodId: method.id,
      methodName: method.name,
      status: 'pending',
      paidAt: null,
      createdAt: at,
      verifiedAt: null,
      verifiedBy: null,
      verificationNote: '',
      receiptId: null,
      failureReason: null,
      isDemo: true,
    };
    const audit = paymentAudit(
      payment,
      found.id,
      'Payment initiated',
      null,
      'pending',
      method.channel === 'cash'
        ? 'Demo cash payment intent recorded for cashier verification. No money was moved.'
        : 'Demo checkout created. Waiting for verification. No real money moved.',
      at,
    );
    setState((prev) => ({
      ...prev,
      waterPayments: [payment, ...prev.waterPayments],
      paymentAudits: [audit, ...prev.paymentAudits],
    }));
    return payment;
  }, []);

  const verifyDemoPayment = useCallback(async (paymentId: string, note?: string) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const payment = current.waterPayments.find((row) => row.id === paymentId);
    if (!payment) throw new Error('Payment not found.');
    if (payment.userId !== found.id && found.role !== 'admin') {
      throw new Error('You can only verify your own payments.');
    }
    if (payment.status !== 'pending') {
      throw new Error('Only a pending payment can be verified.');
    }
    if (!payment.isDemo) {
      throw new Error('This payment needs verification from the payment provider.');
    }
    if (!onlineRef.current) {
      throw new Error('You need to be online to verify a payment.');
    }
    const bill = current.waterBills.find((row) => row.id === payment.billId);
    if (!bill) throw new Error('Bill not found for this payment.');
    if (bill.status === 'cancelled') throw new Error('This bill was cancelled.');
    if (bill.userId !== payment.userId || bill.accountId !== payment.accountId) {
      throw new Error('This payment does not match the bill on record.');
    }
    const balance = billBalance(bill);
    if (balance <= 0) throw new Error('This bill is already fully paid.');
    if (payment.amount > balance + 0.005) {
      throw new Error(
        `This payment is more than the remaining balance of ${balance.toFixed(2)}.`,
      );
    }

    const at = new Date().toISOString();
    const receipt: PaymentReceipt = {
      id: newId('rcpt'),
      receiptNo: receiptNumberFor(current.paymentReceipts, new Date()),
      paymentId: payment.id,
      billId: bill.id,
      userId: payment.userId,
      accountId: payment.accountId,
      issuedAt: at,
      isDemo: true,
    };
    const updated: WaterPayment = {
      ...payment,
      status: 'completed',
      paidAt: at,
      verifiedAt: at,
      verifiedBy: found.id,
      receiptId: receipt.id,
      verificationNote:
        note?.trim() ||
        'Demo verification only. No payment gateway was contacted and no real money was moved.',
    };
    const amountPaid = Math.min(bill.amountDue, Math.round((bill.amountPaid + payment.amount) * 100) / 100);
    const nextBill = {
      ...bill,
      amountPaid,
      status: amountPaid >= bill.amountDue - 0.005 ? ('paid' as const) : ('partial' as const),
    };
    const audits = [
      paymentAudit(
        updated,
        found.id,
        'Payment verified (demo)',
        'pending',
        'completed',
        updated.verificationNote,
        at,
      ),
      paymentAudit(
        updated,
        found.id,
        `Bill balance updated to ${(nextBill.amountDue - amountPaid).toFixed(2)}`,
        'completed',
        'completed',
        `Bill ${bill.billNo} now reflects ${amountPaid.toFixed(2)} paid of ${bill.amountDue.toFixed(2)}.`,
        at,
      ),
    ];
    const owner = findUser(current, payment.userId);
    const notifications =
      owner && owner.id !== found.id
        ? [
            makeNotification(
              owner,
              'Payment confirmed (demo)',
              `${payment.transactionRef} was verified in demo mode. Receipt ${receipt.receiptNo}.`,
              'system',
              'payment',
              payment.id,
            ),
          ]
        : [];
    setState((prev) => ({
      ...prev,
      waterPayments: prev.waterPayments.map((row) => (row.id === payment.id ? updated : row)),
      waterBills: prev.waterBills.map((row) => (row.id === bill.id ? nextBill : row)),
      paymentReceipts: [receipt, ...prev.paymentReceipts],
      paymentAudits: [...audits, ...prev.paymentAudits],
      notifications: [...notifications, ...prev.notifications],
    }));
    return updated;
  }, []);

  const markPaymentFailed = useCallback(async (paymentId: string, reason: string) => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) throw new Error('You are not signed in.');
    const payment = current.waterPayments.find((row) => row.id === paymentId);
    if (!payment) throw new Error('Payment not found.');
    if (payment.userId !== found.id && found.role !== 'admin') {
      throw new Error('You can only update your own payments.');
    }
    if (payment.status !== 'pending') throw new Error('Only a pending payment can be marked as failed.');
    const text = reason.trim();
    if (text.length < 5) throw new Error('Add a short reason for the failed payment.');
    const at = new Date().toISOString();
    const updated: WaterPayment = {
      ...payment,
      status: 'failed',
      failureReason: text,
      verifiedAt: at,
      verifiedBy: found.id,
      verificationNote: text,
    };
    const audit = paymentAudit(updated, found.id, 'Payment failed', 'pending', 'failed', text, at);
    const owner = findUser(current, payment.userId);
    const notifications =
      owner && owner.id !== found.id
        ? [
            makeNotification(
              owner,
              'Payment could not be verified',
              `${payment.transactionRef}: ${text}`,
              'system',
              'payment',
              payment.id,
            ),
          ]
        : [];
    setState((prev) => ({
      ...prev,
      waterPayments: prev.waterPayments.map((row) => (row.id === payment.id ? updated : row)),
      paymentAudits: [audit, ...prev.paymentAudits],
      notifications: [...notifications, ...prev.notifications],
    }));
    return updated;
  }, []);

  const toggleNotification = useCallback(async (notificationId: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((row) =>
        row.id === notificationId ? { ...row, read: !row.read } : row,
      ),
    }));
  }, []);

  const markAllRead = useCallback(async () => {
    const current = stateRef.current;
    const found = currentUser(current);
    if (!found) return;
    const ids = new Set(notificationsForUser(current, found).map((row) => row.id));
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((row) =>
        ids.has(row.id) ? { ...row, read: true } : row,
      ),
    }));
  }, []);

  const updateSettings = useCallback(async (patch: Partial<Settings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  }, []);

  const resetDemo = useCallback(async () => {
    await AsyncStorage.removeItem(STORAGE_KEY).catch(() => undefined);
    setState(buildSeed());
  }, []);

  const syncNow = useCallback(async () => {
    if (!onlineRef.current) return 0;
    const pending = stateRef.current.outbox.length;
    if (!pending) return 0;
    await new Promise((resolve) => setTimeout(resolve, 650));
    setState((prev) => ({ ...prev, outbox: [] }));
    return pending;
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      ready,
      user,
      online,
      unreadCount,
      signIn,
      signOut,
      register,
      verifyOtp,
      refreshSession,
      updateProfile,
      approveUser,
      setUserStatus,
      addStaff,
      rateWater,
      submitIncident,
      updateIncidentDetails,
      cancelIncident,
      requestIncidentCancellation,
      respondToIncidentCancellation,
      deleteIncident,
      updateIncident,
      addIncidentUpdate,
      logSourceTest,
      inspectStation,
      submitSanitation,
      addHealthCase,
      addAdvisory,
      setAdvisoryActive,
      addOutage,
      confirmOutage,
      setOutageStatus,
      addSource,
      addStation,
      createBillPayment,
      verifyDemoPayment,
      markPaymentFailed,
      toggleNotification,
      markAllRead,
      updateSettings,
      resetDemo,
      syncNow,
    }),
    [
      state,
      ready,
      user,
      online,
      unreadCount,
      signIn,
      signOut,
      register,
      verifyOtp,
      refreshSession,
      updateProfile,
      approveUser,
      setUserStatus,
      addStaff,
      rateWater,
      submitIncident,
      updateIncidentDetails,
      cancelIncident,
      requestIncidentCancellation,
      respondToIncidentCancellation,
      deleteIncident,
      updateIncident,
      addIncidentUpdate,
      logSourceTest,
      inspectStation,
      submitSanitation,
      addHealthCase,
      addAdvisory,
      setAdvisoryActive,
      addOutage,
      confirmOutage,
      setOutageStatus,
      addSource,
      addStation,
      createBillPayment,
      verifyDemoPayment,
      markPaymentFailed,
      toggleNotification,
      markAllRead,
      updateSettings,
      resetDemo,
      syncNow,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside <AppProvider>');
  return context;
}
