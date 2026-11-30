import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Droplets } from 'lucide-react';
import { BottomNav } from './BottomNav';
import { HeaderActions } from './HeaderActions';
import { useUnreadNotifications } from '@/hooks/useUnreadNotifications';
import { useI18n } from '@/i18n';
import { useAuth } from '@/providers/AuthProvider';
import { homePathFor } from '@/routes/paths';

export function MobileShell({
  children,
  hideHeader = false,
}: {
  children: ReactNode;
  hideHeader?: boolean;
}) {
  const { user } = useAuth();
  const { t } = useI18n();
  const unread = useUnreadNotifications(user?.id);

  return (
    <div className="min-h-dvh bg-canvas">
      {!hideHeader && (
        <header className="sticky top-0 z-30 border-b border-line bg-canvas backdrop-blur">
          <div className="mx-auto flex h-14 w-full max-w-app items-center justify-between gap-3 px-4">
            <Link to={homePathFor(user?.role ?? 'resident')} className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-500 text-white">
                <Droplets size={18} strokeWidth={2.2} />
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-bold tracking-tight">WaterTrack</span>
                <span className="block text-[10px] text-faint">{t('app.barangay')}</span>
              </span>
            </Link>
            <HeaderActions unread={unread} />
          </div>
        </header>
      )}
      <main className="wt-screen">{children}</main>
      <BottomNav role={user?.role ?? 'resident'} />
    </div>
  );
}
