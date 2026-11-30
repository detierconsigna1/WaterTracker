import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { data } from '@/data/adapters';

const LAST_SYNC_KEY = 'wt.lastSync';

interface NetworkValue {
  online: boolean;
  pending: number;
  syncing: boolean;
  lastSyncedAt: string | null;
  syncError: string | null;
  refreshPending: () => Promise<void>;
  syncNow: () => Promise<number>;
}

const NetworkContext = createContext<NetworkValue | null>(null);

function readLastSync(): string | null {
  try {
    return localStorage.getItem(LAST_SYNC_KEY);
  } catch {
    return null;
  }
}

function writeLastSync(value: string): void {
  try {
    localStorage.setItem(LAST_SYNC_KEY, value);
  } catch {
    // Storage can be unavailable in private mode; the in-memory value still works.
  }
}

/**
 * Tracks connectivity and the offline outbox.
 *
 * When the browser comes back online we replay the queue automatically. In demo
 * mode replay just marks items synced; the same call will hit Supabase in live
 * mode. The screen can also ask for a manual retry from the sync page.
 */
export function NetworkProvider({ children }: { children: ReactNode }) {
  const [online, setOnline] = useState(() =>
    typeof navigator === 'undefined' ? true : navigator.onLine,
  );
  const [pending, setPending] = useState(0);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(readLastSync);
  const [syncError, setSyncError] = useState<string | null>(null);

  const refreshPending = useCallback(async () => {
    try {
      setPending(await data.pendingCount());
    } catch {
      setPending(0);
    }
  }, []);

  const syncNow = useCallback(async () => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      const message = 'You are offline. Reconnect before syncing.';
      setSyncError(message);
      throw new Error(message);
    }

    setSyncing(true);
    setSyncError(null);
    try {
      const count = await data.flushOutbox();
      await refreshPending();
      const now = new Date().toISOString();
      setLastSyncedAt(now);
      writeLastSync(now);
      return count;
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Sync failed.';
      setSyncError(message);
      throw cause;
    } finally {
      setSyncing(false);
    }
  }, [refreshPending]);

  useEffect(() => {
    void refreshPending();

    const onOutbox = () => void refreshPending();
    window.addEventListener('wt:outbox', onOutbox);

    const interval = window.setInterval(() => void refreshPending(), 20_000);
    return () => {
      window.clearInterval(interval);
      window.removeEventListener('wt:outbox', onOutbox);
    };
  }, [refreshPending]);

  // Resume a queue left over from the last session.
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.onLine) {
      void data
        .pendingCount()
        .then((count) => (count > 0 ? syncNow() : 0))
        .catch(() => 0);
    }
  }, [syncNow]);

  useEffect(() => {
    const goOnline = () => {
      setOnline(true);
      void syncNow().catch(() => undefined);
    };
    const goOffline = () => {
      setOnline(false);
      void refreshPending();
    };

    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, [refreshPending, syncNow]);

  const value = useMemo<NetworkValue>(
    () => ({
      online,
      pending,
      syncing,
      lastSyncedAt,
      syncError,
      refreshPending,
      syncNow,
    }),
    [online, pending, syncing, lastSyncedAt, syncError, refreshPending, syncNow],
  );

  return <NetworkContext.Provider value={value}>{children}</NetworkContext.Provider>;
}

export function useNetwork(): NetworkValue {
  const context = useContext(NetworkContext);
  if (!context) throw new Error('useNetwork must be used inside <NetworkProvider>');
  return context;
}
