import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Droplets, Loader2 } from 'lucide-react';
import type { UserRole } from '@/data/types';
import { useI18n } from '@/i18n';
import { APP } from '@/lib/env';
import { useAuth } from '@/providers/AuthProvider';
import { homePathFor, isOnboarded, paths } from './paths';

export function SplashScreen() {
  const { t } = useI18n();
  return (
    <div className="wt-grain grid min-h-dvh place-items-center bg-brand-600 px-6 text-white">
      <div className="text-center">
        <span className="mx-auto grid h-20 w-20 animate-pulse-ring place-items-center rounded-3xl bg-white/15 ring-1 ring-white/30">
          <Droplets size={40} strokeWidth={2.1} />
        </span>
        <h1 className="mt-5 text-3xl font-bold tracking-tight text-white">WaterTrack</h1>
        <p className="mt-1.5 text-sm text-white/80">
          {APP.barangayName} · {APP.barangayCity}
        </p>
        <p className="mx-auto mt-6 flex items-center justify-center gap-2 text-xs text-white/70">
          <Loader2 size={14} className="animate-spin" />
          {t('common.loading')}
        </p>
      </div>
    </div>
  );
}

export function RequireAuth({
  children,
  allowPending = false,
}: {
  children: ReactNode;
  allowPending?: boolean;
}) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <SplashScreen />;
  if (!user) {
    return <Navigate to={paths.login} replace state={{ from: location.pathname }} />;
  }
  if (user.status === 'pending' && !allowPending) {
    return <Navigate to={paths.pending} replace />;
  }
  return <>{children}</>;
}

export function RequireRole({
  roles,
  children,
}: {
  roles: UserRole[];
  children: ReactNode;
}) {
  const { user } = useAuth();

  return (
    <RequireAuth>
      {user && !roles.includes(user.role) ? (
        <Navigate to={homePathFor(user.role)} replace />
      ) : (
        children
      )}
    </RequireAuth>
  );
}

export function PublicOnly({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();

  if (!ready) return <SplashScreen />;
  if (user) {
    return <Navigate to={user.status === 'pending' ? paths.pending : homePathFor(user.role)} replace />;
  }
  return <>{children}</>;
}

export function HomeRedirect() {
  const { user, ready } = useAuth();

  if (!ready) return <SplashScreen />;
  if (!user) return <Navigate to={isOnboarded() ? paths.login : paths.welcome} replace />;
  if (user.status === 'pending') return <Navigate to={paths.pending} replace />;
  return <Navigate to={homePathFor(user.role)} replace />;
}
