import { settingsRepo } from '@/data/repositories/settings';
import { APP } from '@/lib/env';
import { useAsync } from './useAsync';

/** Barangay SMS hotline, with the env value as the safe fallback. */
export function useSmsHotline(): string {
  const state = useAsync(
    () => settingsRepo.get<string>('notifications.sms_number', APP.smsNumber),
    [],
  );
  return state.data ?? APP.smsNumber;
}
