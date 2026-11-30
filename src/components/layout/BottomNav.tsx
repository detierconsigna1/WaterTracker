import { NavLink } from 'react-router-dom';
import {
  Bell,
  Bug,
  ClipboardList,
  Droplets,
  FileBarChart,
  House,
  LayoutDashboard,
  Map,
  PlusCircle,
  QrCode,
  UserRound,
  type LucideIcon,
} from 'lucide-react';
import type { UserRole } from '@/data/types';
import { cn } from '@/lib/cn';
import { useI18n, type TranslationKey } from '@/i18n';
import { paths } from '@/routes/paths';

interface NavItem {
  to: string;
  labelKey: TranslationKey;
  icon: LucideIcon;
  primary?: boolean;
  end?: boolean;
}

const NAV: Record<UserRole, NavItem[]> = {
  resident: [
    { to: paths.resident, labelKey: 'nav.home', icon: House, end: true },
    { to: paths.residentMap, labelKey: 'nav.map', icon: Map },
    { to: paths.residentReport, labelKey: 'nav.report', icon: PlusCircle, primary: true },
    { to: paths.residentNotifications, labelKey: 'nav.alerts', icon: Bell },
    { to: paths.residentProfile, labelKey: 'nav.profile', icon: UserRound },
  ],
  bhw: [
    { to: paths.bhw, labelKey: 'nav.home', icon: LayoutDashboard, end: true },
    { to: paths.bhwIncidents, labelKey: 'nav.tasks', icon: ClipboardList },
    { to: paths.bhwScan, labelKey: 'nav.scan', icon: QrCode, primary: true },
    { to: paths.bhwSources, labelKey: 'nav.sources', icon: Droplets },
    { to: paths.bhwProfile, labelKey: 'nav.profile', icon: UserRound },
  ],
  admin: [
    { to: paths.admin, labelKey: 'nav.overview', icon: LayoutDashboard, end: true },
    { to: paths.adminMap, labelKey: 'nav.map', icon: Map },
    { to: paths.adminIncidents, labelKey: 'nav.incidents', icon: Bug },
    { to: paths.adminReports, labelKey: 'nav.reports', icon: FileBarChart },
    { to: paths.adminProfile, labelKey: 'nav.profile', icon: UserRound },
  ],
};

export function BottomNav({ role }: { role: UserRole }) {
  const { t } = useI18n();
  const items = NAV[role];

  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface backdrop-blur wt-safe-bottom"
    >
      <div className="mx-auto flex w-full max-w-app items-end justify-around px-2 pt-1.5">
        {items.map((item) => {
          const Icon = item.icon;

          if (item.primary) {
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className="-mt-5 flex w-[72px] flex-col items-center gap-0.5"
              >
                {({ isActive }) => (
                  <>
                    <span
                      className={cn(
                        'grid h-14 w-14 place-items-center rounded-full text-white shadow-float ring-4 ring-canvas transition',
                        isActive ? 'bg-brand-600' : 'bg-brand-500',
                      )}
                    >
                      <Icon size={24} />
                    </span>
                    <span className="text-[10px] font-semibold text-brand-600 dark:text-brand-200">
                      {t(item.labelKey)}
                    </span>
                  </>
                )}
              </NavLink>
            );
          }

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-tap w-14 flex-col items-center justify-center gap-0.5 rounded-xl text-[10px] font-medium transition',
                  isActive ? 'text-brand-600 dark:text-brand-200' : 'text-faint hover:text-muted',
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={21} strokeWidth={isActive ? 2.4 : 1.9} />
                  <span>{t(item.labelKey)}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

export { NAV };
