/** Typed access to Vite env with sane demo defaults. */

const raw = import.meta.env;

function num(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

export const APP = {
  version: '0.2.0',
  dataMode: (raw.VITE_DATA_MODE === 'supabase' ? 'supabase' : 'demo') as 'demo' | 'supabase',
  supabaseUrl: raw.VITE_SUPABASE_URL ?? '',
  supabaseAnonKey: raw.VITE_SUPABASE_ANON_KEY ?? '',
  demoOtp: raw.VITE_DEMO_OTP ?? '123456',
  barangayName: raw.VITE_BARANGAY_NAME ?? 'Barangay San Isidro',
  barangayCity: raw.VITE_BARANGAY_CITY ?? 'Los Baños, Laguna',
  smsNumber: raw.VITE_BARANGAY_SMS_NUMBER ?? '0917 000 0000',
  center: {
    lat: num(raw.VITE_BARANGAY_LAT, 14.1691),
    lng: num(raw.VITE_BARANGAY_LNG, 121.2411),
  },
} as const;

export const IS_DEMO = APP.dataMode === 'demo';

/** Demo password shared by every seeded account. */
export const DEMO_PASSWORD = 'WaterTrack123!';
