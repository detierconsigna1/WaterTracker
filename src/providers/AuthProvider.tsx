import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authRepo } from '@/data/repositories/auth';
import { usersRepo } from '@/data/repositories/users';
import type { SessionUser, User } from '@/data/types';
import { useI18n } from '@/i18n';

interface AuthValue {
  user: SessionUser | null;
  ready: boolean;
  signIn: (identifier: string, password: string) => Promise<SessionUser>;
  signOut: () => void;
  refresh: () => Promise<SessionUser | null>;
  updateProfile: (patch: Partial<User>) => Promise<void>;
}

const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { setLanguage } = useI18n();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const session = await authRepo.loadSession();
    setUser(session);
    return session;
  }, []);

  useEffect(() => {
    let cancelled = false;
    authRepo
      .loadSession()
      .then((session) => {
        if (!cancelled) {
          setUser(session);
          if (session) setLanguage(session.language);
        }
      })
      .catch((error) => {
        console.error('[watertrack] could not restore session', error);
      })
      .finally(() => {
        if (!cancelled) setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, [setLanguage]);

  // Keep tabs in sync when one of them signs in or out.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'wt.session') void refresh();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refresh]);

  const signIn = useCallback(
    async (identifier: string, password: string) => {
      const session = await authRepo.signIn(identifier, password);
      setUser(session);
      setLanguage(session.language);
      return session;
    },
    [setLanguage],
  );

  const signOut = useCallback(() => {
    authRepo.signOut();
    setUser(null);
  }, []);

  const updateProfile = useCallback(
    async (patch: Partial<User>) => {
      if (!user) return;
      await usersRepo.update(user.id, patch);
      setUser((current) => (current ? { ...current, ...patch } : current));
    },
    [user],
  );

  const value = useMemo<AuthValue>(
    () => ({ user, ready, signIn, signOut, refresh, updateProfile }),
    [user, ready, signIn, signOut, refresh, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
