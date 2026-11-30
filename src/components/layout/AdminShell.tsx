import type { ReactNode } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Bug,
  ClipboardCheck,
  Clock3,
  Droplets,
  FileBarChart,
  HeartPulse,
  LayoutDashboard,
  LogOut,
  Map,
  Settings,
  Store,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { BottomNav } from './BottomNav';
import { HeaderActions } from './HeaderActions';
import { BrandMark } from '@/components/BrandMark';
import { Avatar } from '@/components/ui/Avatar';
import { useUnreadNotifications } from '@/hooks/useUnreadNotifications';
import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/cn';
import { useAuth } from '@/providers/AuthProvider';
import { paths } from '@/routes/paths';

interface AdminNavItem {
  to: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
  end?: boolean;
}

const ADMIN_NAV: AdminNavItem[] = [
  { to: paths.admin, labelKey: 'nav.overview', icon: LayoutDashboard, end: true },
  { to: paths.adminNotifications, labelKey: 'nav.notifications', icon: Bell },
  { to: paths.adminMap, labelKey: 'nav.map', icon: Map },
  { to: paths.adminIncidents, labelKey: 'nav.incidents', icon: Bug },
  { to: paths.adminSources, labelKey: 'nav.sources', icon: Droplets },
  { to: paths.adminStations, labelKey: 'nav.stations', icon: Store },
  { to: paths.adminOutages, labelKey: 'nav.outages', icon: Clock3 },
  { to: paths.adminSanitation, labelKey: 'nav.sanitation', icon: ClipboardCheck },
  { to: paths.adminHealth, labelKey: 'nav.health', icon: HeartPulse },
  { to: paths.adminReports, labelKey: 'nav.reports', icon: FileBarChart },
  { to: paths.adminUsers, labelKey: 'nav.users', icon: Users },
  { to: paths.adminSettings, labelKey: 'nav.settings', icon: Settings },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();
  const { t } = useI18n();
  const navigate = useNavigate();
  const unread = useUnreadNotifications(user?.id);

  const logout = () => {
    signOut();
    navigate(paths.login, { replace: true });
  };

  return (
    <div className="min-h-dvh bg-canvas">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-line bg-surface md:flex">
        <div className="px-5 pb-4 pt-5">
          <BrandMark compact />
        </div>
        <p className="px-5 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-faint">
          Barangay console
        </p>
        <nav className="wt-no-scrollbar flex-1 space-y-0.5 overflow-y-auto px-2.5">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'flex min-h-tap items-center gap-2.5 rounded-xl px-3 text-sm font-medium transition',
                    isActive
                      ? 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-100'
                      : 'text-muted hover:bg-canvas hover:text-ink',
                  )
                }
              >
                <Icon size={18} />
                <span className="min-w-0 flex-1 truncate">{t(item.labelKey)}</span>
                {item.to === paths.adminNotifications && unread > 0 && (
                  <span className="grid h-5 min-w-[20px] place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-none text-white">
                    {unread > 9 ? '9+' : unread}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
        <div className="border-t border-line p-3">
          <Link
            to={paths.adminProfile}
            className="flex items-center gap-2.5 rounded-xl p-2 transition hover:bg-canvas"
          >
            <Avatar name={user?.fullName ?? 'Admin'} role="admin" size="sm" />
            <div className="min-w-0 flex-1 leading-tight">
              <p className="truncate text-sm font-semibold">{user?.fullName}</p>
              <p className="truncate text-[11px] text-faint">{t('role.admin')}</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={logout}
            className="mt-1 flex min-h-tap w-full items-center gap-2.5 rounded-xl px-2 text-sm font-medium text-muted transition hover:bg-danger-soft hover:text-danger-ink dark:hover:bg-danger/15"
          >
            <LogOut size={17} />
            {t('common.logout')}
          </button>
        </div>
      </aside>

      <div className="md:pl-64">
        {/* Mobile header */}
        <header className="sticky top-0 z-30 border-b border-line bg-canvas backdrop-blur md:hidden">
          <div className="mx-auto flex h-14 w-full max-w-content items-center justify-between gap-3 px-4">
            <Link to={paths.admin} className="flex items-center gap-2">
              <BrandMark compact />
            </Link>
            <HeaderActions unread={unread} />
          </div>
        </header>

        {/* Desktop top bar */}
        <header className="sticky top-0 z-20 hidden h-14 items-center justify-between border-b border-line bg-canvas px-8 backdrop-blur md:flex">
          <p className="text-sm font-semibold text-muted">
            {t('app.barangay')} · {t('role.admin')}
          </p>
          <HeaderActions unread={unread} />
        </header>

        <main className="wt-admin-shell pb-28 md:pb-16">{children}</main>
      </div>

      <div className="md:hidden">
        <BottomNav role="admin" />
      </div>
    </div>
  );
}
