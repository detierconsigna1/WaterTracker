import { data } from '@/data/adapters';
import { ensureSeeded, getMeta, setMeta } from '@/data/db';
import { DEMO_ACCOUNTS, DEMO_PASSWORD, demoUserId } from '@/data/seed';
import type {
  AppLanguage,
  AppNotification,
  Household,
  SessionUser,
  User,
} from '@/data/types';
import { AppError } from '@/data/types';
import { APP } from '@/lib/env';
import { householdCode, newId } from '@/lib/id';
import { puroksRepo } from './puroks';
import { notificationsRepo } from './notifications';

const SESSION_KEY = 'wt.session';
const PENDING_KEY = 'wt.pending-registration';
const OTP_TTL_MS = 10 * 60 * 1000;

interface Credential {
  userId: string;
  email: string | null;
  mobile: string;
  password: string;
}

interface StoredSession {
  userId: string;
  at: string;
}

export interface RegistrationInput {
  fullName: string;
  mobile: string;
  email?: string;
  password: string;
  purokId: string;
  addressLine: string;
  language?: AppLanguage;
}

export interface StaffAccountInput {
  fullName: string;
  mobile: string;
  email?: string;
  password: string;
  roleId: 'bhw' | 'admin';
  purokId: string | null;
  language?: AppLanguage;
}

interface PendingRegistration extends RegistrationInput {
  code: string;
  requestedAt: number;
}

export interface OtpChallenge {
  mobile: string;
  code: string;
  expiresInSeconds: number;
}

const digits10 = (value: string) => value.replace(/\D/g, '').slice(-10);

function normaliseMobile(value: string): string {
  const digits = value.replace(/\D/g, '');
  if (digits.startsWith('63') && digits.length === 12) return `0${digits.slice(2)}`;
  if (digits.length === 10 && digits.startsWith('9')) return `0${digits}`;
  return digits;
}

function toSessionUser(user: User, email: string | null): SessionUser {
  return {
    id: user.id,
    email,
    mobileNumber: user.mobileNumber,
    fullName: user.fullName,
    role: user.roleId,
    status: user.status,
    purokId: user.purokId,
    householdId: user.householdId,
    language: user.language,
  };
}

async function ensureCredentials(): Promise<Credential[]> {
  const existing = (await getMeta<Credential[]>('credentials')) ?? [];
  const seeded: Credential[] = DEMO_ACCOUNTS.map((account) => ({
    userId: demoUserId(account.n),
    email: account.email,
    mobile: account.mobile,
    password: DEMO_PASSWORD,
  }));
  const registered = existing.filter(
    (credential) => !seeded.some((item) => item.userId === credential.userId),
  );
  const merged = [...seeded, ...registered];
  if (merged.length !== existing.length) {
    await setMeta('credentials', merged);
  }
  return merged;
}

function readSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

function writeSession(userId: string): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify({ userId, at: new Date().toISOString() }));
}

function clearStoredSession(): void {
  localStorage.removeItem(SESSION_KEY);
}

function readPending(): PendingRegistration | null {
  try {
    const raw = sessionStorage.getItem(PENDING_KEY);
    return raw ? (JSON.parse(raw) as PendingRegistration) : null;
  } catch {
    return null;
  }
}

function writePending(pending: PendingRegistration): void {
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
}

export const authRepo = {
  /** Restore the session on boot; returns null for missing, deleted or suspended users. */
  async loadSession(): Promise<SessionUser | null> {
    await ensureSeeded();
    const stored = readSession();
    if (!stored) return null;

    const user = await data.get<User>('users', stored.userId);
    if (!user || user.status !== 'active') {
      clearStoredSession();
      return null;
    }

    const credentials = await ensureCredentials();
    const credential = credentials.find((item) => item.userId === user.id);
    return toSessionUser(user, credential?.email ?? null);
  },

  async signIn(identifier: string, password: string): Promise<SessionUser> {
    await ensureSeeded();
    const credentials = await ensureCredentials();
    const value = identifier.trim().toLowerCase();

    const credential = value.includes('@')
      ? credentials.find((item) => item.email?.toLowerCase() === value)
      : credentials.find((item) => digits10(item.mobile) === digits10(value));

    if (!credential || credential.password !== password) {
      throw new AppError('invalid_credentials', 'That mobile number or password is not right.');
    }

    const user = await data.get<User>('users', credential.userId);
    if (!user) {
      throw new AppError('invalid_credentials', 'That account no longer exists.');
    }
    if (user.status === 'suspended') {
      throw new AppError('suspended', 'This account is suspended. Please contact the barangay.');
    }
    if (user.status === 'pending') {
      throw new AppError('pending_approval', 'This account is waiting for barangay admin approval.');
    }

    writeSession(user.id);
    await data.update<User>('users', user.id, { lastSeenAt: new Date().toISOString() });
    return toSessionUser(user, credential.email);
  },

  signOut(): void {
    clearStoredSession();
  },

  /**
   * Admin-only: create a BHW or admin login directly. The account is active
   * immediately; the admin shares the temporary password offline.
   */
  async createStaff(input: StaffAccountInput, adminId?: string): Promise<User> {
    await ensureSeeded();
    const mobile = normaliseMobile(input.mobile);
    if (!/^09\d{9}$/.test(mobile)) {
      throw new AppError('phone_invalid', 'Enter a valid PH mobile number (09XXXXXXXXX).');
    }
    if (input.password.length < 8) {
      throw new AppError('password_short', 'Use at least 8 characters.');
    }
    if (input.roleId === 'bhw' && !input.purokId) {
      throw new AppError('purok_required', 'Choose the purok this BHW will cover.');
    }

    const existing = await data.list<User>('users', {
      where: (user) => (user.mobileNumber ?? '').replace(/\D/g, '') === mobile,
    });
    if (existing.length) {
      throw new AppError('mobile_taken', 'That mobile number is already registered.');
    }

    const credentials = await ensureCredentials();
    const email = input.email?.trim().toLowerCase() || null;
    if (email && credentials.some((item) => item.email?.toLowerCase() === email)) {
      throw new AppError('email_taken', 'That email is already used by another account.');
    }

    const now = new Date().toISOString();
    const user: User = {
      id: newId(),
      roleId: input.roleId,
      fullName: input.fullName.trim(),
      mobileNumber: mobile,
      purokId: input.purokId,
      householdId: null,
      addressLine: 'Barangay Hall, San Isidro',
      avatarPath: null,
      language: input.language ?? 'en',
      status: 'active',
      pushSubscription: null,
      privacyConsentAt: now,
      termsVersion: '2026-01',
      otpVerifiedAt: now,
      approvedBy: adminId ?? null,
      approvedAt: now,
      lastSeenAt: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    await data.insert<User>('users', user);
    await setMeta('credentials', [
      ...credentials,
      { userId: user.id, email, mobile, password: input.password },
    ]);
    return user;
  },

  /**
   * Step 1 of registration. Validates the mobile number, then "sends" the demo
   * OTP (always APP.demoOtp). The password is kept in sessionStorage until the
   * code is verified — never in localStorage.
   */
  async startRegistration(input: RegistrationInput): Promise<OtpChallenge> {
    await ensureSeeded();
    const mobile = normaliseMobile(input.mobile);
    if (!/^09\d{9}$/.test(mobile)) {
      throw new AppError('phone_invalid', 'Enter a valid PH mobile number (09XXXXXXXXX).');
    }
    const existing = await data.list<User>('users', {
      where: (user) => (user.mobileNumber ?? '').replace(/\D/g, '') === mobile,
    });
    if (existing.length) {
      throw new AppError('mobile_taken', 'That mobile number is already registered. Try signing in.');
    }
    if (input.password.length < 8) {
      throw new AppError('password_short', 'Use at least 8 characters.');
    }

    writePending({
      ...input,
      mobile,
      email: input.email?.trim() || undefined,
      code: APP.demoOtp,
      requestedAt: Date.now(),
    });

    return { mobile, code: APP.demoOtp, expiresInSeconds: OTP_TTL_MS / 1000 };
  },

  /** Step 2: verify the code, create the household + resident account, sign in. */
  async verifyRegistration(code: string): Promise<SessionUser> {
    await ensureSeeded();
    const pending = readPending();
    if (!pending) {
      throw new AppError('otp_expired', 'The code expired. Send a new one.');
    }
    if (Date.now() - pending.requestedAt > OTP_TTL_MS) {
      sessionStorage.removeItem(PENDING_KEY);
      throw new AppError('otp_expired', 'The code expired. Send a new one.');
    }
    if (code.trim() !== pending.code) {
      throw new AppError('otp_invalid', 'That code is not correct. Check the 6 digits and try again.');
    }

    const purok = await puroksRepo.get(pending.purokId);
    if (!purok) {
      throw new AppError('purok_required', 'Choose your purok.');
    }

    const now = new Date().toISOString();
    const households = await puroksRepo.households(purok.id);
    const household: Household = {
      id: newId(),
      code: householdCode(purok.code, households.length + 1),
      purokId: purok.id,
      addressLine: pending.addressLine || null,
      headName: pending.fullName,
      memberCount: 1,
      gpsLat: null,
      gpsLng: null,
      toiletType: 'unknown',
      septicInstalledOn: null,
      lastDesludgeOn: null,
      desludgeIntervalYears: 5,
      notes: 'Created from resident registration.',
      createdBy: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    await data.insert<Household>('households', household);

    const user: User = {
      id: newId(),
      roleId: 'resident',
      fullName: pending.fullName.trim(),
      mobileNumber: pending.mobile,
      purokId: purok.id,
      householdId: household.id,
      addressLine: pending.addressLine || null,
      avatarPath: null,
      language: pending.language ?? 'en',
      status: 'active',
      pushSubscription: null,
      privacyConsentAt: now,
      termsVersion: '2026-01',
      otpVerifiedAt: now,
      approvedBy: null,
      approvedAt: null,
      lastSeenAt: now,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    await data.insert<User>('users', user);
    await data.update<Household>('households', household.id, { createdBy: user.id });

    const credentials = await ensureCredentials();
    await setMeta('credentials', [
      ...credentials,
      {
        userId: user.id,
        email: pending.email ?? null,
        mobile: pending.mobile,
        password: pending.password,
      },
    ]);

    const welcome: Omit<AppNotification, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'> = {
      userId: user.id,
      type: 'system',
      title: 'Welcome to WaterTrack',
      body: 'Your account is ready. Tap the water drop to rate your water today.',
      entityType: null,
      entityId: null,
      actionUrl: '/',
      isRead: false,
      readAt: null,
      pushSentAt: now,
      smsSentAt: null,
    };
    await notificationsRepo.create(welcome);

    sessionStorage.removeItem(PENDING_KEY);
    writeSession(user.id);
    return toSessionUser(user, pending.email ?? null);
  },

  /** Resend simply refreshes the demo code's 10-minute window. */
  resendOtp(): OtpChallenge {
    const pending = readPending();
    if (!pending) {
      throw new AppError('otp_expired', 'Start again — we no longer have your details.');
    }
    const next: PendingRegistration = {
      ...pending,
      code: APP.demoOtp,
      requestedAt: Date.now(),
    };
    writePending(next);
    return { mobile: pending.mobile, code: APP.demoOtp, expiresInSeconds: OTP_TTL_MS / 1000 };
  },

  pendingRegistration(): { mobile: string; fullName: string } | null {
    const pending = readPending();
    return pending ? { mobile: pending.mobile, fullName: pending.fullName } : null;
  },

  cancelRegistration(): void {
    sessionStorage.removeItem(PENDING_KEY);
  },

  /** Demo convenience: accounts shown as one-tap chips on the login screen. */
  demoAccounts(): Array<{ email: string; name: string; role: string; purokCode: string }> {
    return DEMO_ACCOUNTS.filter((account) => [1, 2, 7].includes(account.n)).map((account) => ({
      email: account.email,
      name: account.fullName,
      role: account.role,
      purokCode: account.purokCode,
    }));
  },
};

export { DEMO_PASSWORD, normaliseMobile };
