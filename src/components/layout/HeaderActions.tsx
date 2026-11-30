import { Link } from 'react-router-dom';
import { Bell, CloudUpload, WifiOff } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { useI18n } from '@/i18n';
import { useAuth } from '@/providers/AuthProvider';
import { useNetwork } from '@/providers/NetworkProvider';
import { notificationsPathFor, paths, profilePathFor } from '@/routes/paths';

export function HeaderActions({ unread = 0 }: { unread?: number }) {
  const { user } = useAuth();
  const { online, pending } = useNetwork();
  const { t } = useI18n();

  if (!user) return null;

  return (
    <div className="flex items-center gap-1.5">
      {!online && (
        <Link
          to={paths.sync}
          className="inline-flex min-h-8 items-center gap-1 rounded-full bg-caution-soft px-2 py-1 text-[10px] font-semibold text-caution-ink dark:bg-caution/15 dark:text-caution"
        >
          <WifiOff size={11} />
          {t('common.offlineShort')}
          {pending > 0 && <span className="font-bold">· {pending}</span>}
        </Link>
      )}
      {online && pending > 0 && (
        <Link
          to={paths.sync}
          aria-label={t('sync.pendingShort', { count: pending })}
          className="inline-flex min-h-8 items-center gap-1 rounded-full bg-caution-soft px-2 py-1 text-[10px] font-semibold text-caution-ink dark:bg-caution/15 dark:text-caution"
        >
          <CloudUpload size={11} />
          {t('sync.pendingShort', { count: pending })}
        </Link>
      )}
      <Link
        to={notificationsPathFor(user.role)}
        aria-label={t('nav.notifications')}
        className="relative grid h-10 w-10 place-items-center rounded-full bg-raised text-muted ring-1 ring-line transition hover:text-ink"
      >
        <Bell size={19} />
        {unread > 0 && (
          <span className="absolute -right-0.5 -top-0.5 grid h-4 min-w-[16px] place-items-center rounded-full bg-danger px-1 text-[10px] font-bold leading-none text-white">
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </Link>
      <Link to={profilePathFor(user.role)} aria-label={t('nav.profile')} className="rounded-full">
        <Avatar name={user.fullName} role={user.role} size="sm" />
      </Link>
    </div>
  );
}
