export type ThemeMode = 'light' | 'dark' | 'system';

export interface ThemeColors {
  bg: string;
  paper: string;
  card: string;
  ink: string;
  text: string;
  muted: string;
  faint: string;
  line: string;
  lineSoft: string;
  water: string;
  waterDark: string;
  waterSoft: string;
  waterTint: string;
  safe: string;
  safeSoft: string;
  caution: string;
  cautionSoft: string;
  danger: string;
  dangerSoft: string;
  white: string;
  black: string;
  overlay: string;
  shadow: string;
}

export const lightColors: ThemeColors = {
  bg: '#F5F8FB',
  paper: '#FFFFFF',
  card: '#FFFFFF',
  ink: '#0F1F2E',
  text: '#334E68',
  muted: '#627D98',
  faint: '#829AB1',
  line: '#D9E2EC',
  lineSoft: '#EDF2F7',
  water: '#0288D1',
  waterDark: '#01579B',
  waterSoft: '#E6F4FB',
  waterTint: '#F1F9FE',
  safe: '#2E7D32',
  safeSoft: '#E8F5E9',
  caution: '#B26A00',
  cautionSoft: '#FFF4E5',
  danger: '#C62828',
  dangerSoft: '#FDECEA',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(15,31,46,0.48)',
  shadow: 'rgba(15,31,46,0.10)',
};

export const darkColors: ThemeColors = {
  bg: '#081826',
  paper: '#0F2436',
  card: '#0F2436',
  ink: '#EAF3FA',
  text: '#CFE0EC',
  muted: '#9FB6C9',
  faint: '#7E99AD',
  line: '#1E3A4F',
  lineSoft: '#163044',
  water: '#4FC3F7',
  waterDark: '#81D4FA',
  waterSoft: '#10364A',
  waterTint: '#0B2A3C',
  safe: '#81C784',
  safeSoft: '#123A22',
  caution: '#FFB74D',
  cautionSoft: '#3A2A10',
  danger: '#EF9A9A',
  dangerSoft: '#3A1717',
  white: '#FFFFFF',
  black: '#000000',
  overlay: 'rgba(0,0,0,0.65)',
  shadow: 'rgba(0,0,0,0.35)',
};

export const statusTone = (status: string): 'safe' | 'caution' | 'danger' | 'neutral' => {
  if (['safe', 'clear', 'resolved', 'closed', 'compliant', 'active', 'restored'].includes(status)) {
    return 'safe';
  }
  if (
    [
      'caution',
      'cloudy',
      'pending',
      'submitted',
      'verified',
      'assigned',
      'in_progress',
      'upcoming',
      'for_improvement',
      'due_soon',
    ].includes(status)
  ) {
    return 'caution';
  }
  if (
    [
      'unsafe',
      'bad_taste_smell',
      'no_supply',
      'critical',
      'reopened',
      'non_compliant',
      'expired',
      'overdue',
      'suspended',
      'ongoing',
    ].includes(status)
  ) {
    return 'danger';
  }
  return 'neutral';
};
