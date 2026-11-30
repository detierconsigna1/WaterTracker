import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Bug,
  Check,
  CheckCheck,
  ChevronRight,
  ClipboardList,
  Clock3,
  FlaskConical,
  Info,
  Megaphone,
  Undo2,
  type LucideIcon,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { SmsFallbackCard } from '@/components/SmsFallbackCard';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { notificationsRepo } from '@/data/repositories/notifications';
import type { AppNotification, NotificationType } from '@/data/types';
import { useAsync } from '@/hooks/useAsync';
import { useI18n, type TranslationKey } from '@/i18n';
import { cn } from '@/lib/cn';
import { relativeTime, todayIso } from '@/lib/format';
import { NOTIFICATION_LABEL_KEY } from '@/lib/labels';
import { NOTIFICATION_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { notificationsPathFor } from '@/routes/paths';

type Filter = 'all' | 'unread' | NotificationType;

const TYPE_ICON: Record<NotificationType, LucideIcon> = {
  incident_update: Bug,
  advisory: Megaphone,
  outage: Clock3,
  test_result: FlaskConical,
  assignment: ClipboardList,
  system: Info,
};

const TYPE_ICON_STYLE: Record<NotificationType, string> = {
  incident_update: 'bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution',
  advisory: 'bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200',
  outage: 'bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution',
  test_result: 'bg-safe-soft text-safe dark:bg-safe/15 dark:text-safe',
  assignment: 'bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200',
  system: 'bg-nodata-soft text-nodata-ink dark:bg-nodata/15 dark:text-muted',
};

const TYPES: NotificationType[] = [
  'incident_update',
  'advisory',
  'outage',
  'test_result',
  'assignment',
  'system',
];

function NotificationCard({
  notification,
  busy,
  onOpen,
  onToggleRead,
}: {
  notification: AppNotification;
  busy: boolean;
  onOpen: (notification: AppNotification) => void;
  onToggleRead: (notification: AppNotification) => void;
}) {
  const { t } = useI18n();
  const Icon = TYPE_ICON[notification.type];
  const tone: BadgeTone = NOTIFICATION_TONE[notification.type];
  const unread = !notification.isRead;

  return (
    <Card
      className={cn(
        'p-3.5 transition',
        unread && 'border-brand-200 bg-brand-50/30 dark:border-brand-900 dark:bg-brand-900/10',
      )}
    >
      <div className="flex items-start gap-3">
        <span className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl', TYPE_ICON_STYLE[notification.type])}>
          <Icon size={18} />
        </span>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge tone={tone}>{t(NOTIFICATION_LABEL_KEY[notification.type])}</Badge>
            {unread && (
              <span
                className="h-1.5 w-1.5 rounded-full bg-brand-500"
                aria-label={t('notifications.filterUnread')}
              />
            )}
            <span className="ml-auto text-[10px] text-faint">
              {relativeTime(notification.createdAt)}
            </span>
          </div>

          <p className="mt-1.5 text-sm font-semibold leading-snug">{notification.title}</p>
          {notification.body && (
            <p className="mt-0.5 text-xs leading-relaxed text-muted">{notification.body}</p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-1">
            {notification.actionUrl && (
              <Button
                variant="ghost"
                className="min-h-9 px-2 text-xs"
                onClick={() => onOpen(notification)}
                disabled={busy}
                icon={<ChevronRight size={14} />}
              >
                {t('notifications.open')}
              </Button>
            )}
            <Button
              variant="ghost"
              className="min-h-9 px-2 text-xs"
              loading={busy}
              onClick={() => onToggleRead(notification)}
              icon={unread ? <Check size={14} /> : <Undo2 size={14} />}
            >
              {unread ? t('notifications.markRead') : t('notifications.markUnread')}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}

function NotificationGroup({
  title,
  rows,
  busyId,
  onOpen,
  onToggleRead,
}: {
  title: string;
  rows: AppNotification[];
  busyId: string | null;
  onOpen: (notification: AppNotification) => void;
  onToggleRead: (notification: AppNotification) => void;
}) {
  if (rows.length === 0) return null;

  return (
    <section className="mb-5">
      <SectionHeader title={title} />
      <div className="space-y-2.5">
        {rows.map((notification) => (
          <NotificationCard
            key={notification.id}
            notification={notification}
            busy={busyId === notification.id}
            onOpen={onOpen}
            onToggleRead={onToggleRead}
          />
        ))}
      </div>
    </section>
  );
}

export function NotificationsScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const navigate = useNavigate();

  const [filter, setFilter] = useState<Filter>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);

  const state = useAsync(async () => {
    if (!user) throw new Error('Not signed in');
    return notificationsRepo.listForUser(user.id, 200);
  }, [user?.id]);

  const rows = state.data ?? [];
  const unread = rows.filter((notification) => !notification.isRead).length;
  const role = user?.role ?? 'resident';

  const filtered = useMemo(() => {
    if (filter === 'all') return rows;
    if (filter === 'unread') return rows.filter((notification) => !notification.isRead);
    return rows.filter((notification) => notification.type === filter);
  }, [rows, filter]);

  const today = todayIso();
  const todayRows = filtered.filter(
    (notification) => todayIso(new Date(notification.createdAt)) === today,
  );
  const earlierRows = filtered.filter(
    (notification) => todayIso(new Date(notification.createdAt)) !== today,
  );

  const notifyChanged = () => {
    window.dispatchEvent(new Event('wt:notifications'));
  };

  const toggleRead = async (notification: AppNotification) => {
    setBusyId(notification.id);
    try {
      if (notification.isRead) {
        await notificationsRepo.markUnread(notification.id);
        push(t('notifications.markedUnread'), 'info');
      } else {
        await notificationsRepo.markRead(notification.id);
        push(t('notifications.markedRead'), 'success');
      }
      notifyChanged();
      state.reload();
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const open = async (notification: AppNotification) => {
    try {
      if (!notification.isRead) {
        await notificationsRepo.markRead(notification.id);
        notifyChanged();
      }
    } catch {
      // The destination is still useful even if the read flag could not be saved.
    }

    const target =
      notification.actionUrl === '/alerts'
        ? notificationsPathFor(role)
        : notification.actionUrl;
    if (target) {
      navigate(target);
    } else {
      state.reload();
    }
  };

  const markAll = async () => {
    if (!user || unread === 0) return;
    setMarkingAll(true);
    try {
      await notificationsRepo.markAllRead(user.id);
      push(t('notifications.markedAll'), 'success');
      notifyChanged();
      state.reload();
    } catch {
      push(t('common.error'), 'error');
    } finally {
      setMarkingAll(false);
    }
  };

  const Shell = role === 'admin' ? AdminShell : MobileShell;
  const filters: Array<{ value: Filter; labelKey: TranslationKey }> = [
    { value: 'all', labelKey: 'notifications.filterAll' },
    { value: 'unread', labelKey: 'notifications.filterUnread' },
    ...TYPES.map((type) => ({ value: type, labelKey: NOTIFICATION_LABEL_KEY[type] })),
  ];

  return (
    <Shell>
      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl leading-tight">{t('notifications.title')}</h1>
            {unread > 0 ? (
              <Badge tone="danger">{t('notifications.unreadCount', { count: unread })}</Badge>
            ) : (
              <Badge tone="safe">{t('notifications.allCaughtUp')}</Badge>
            )}
          </div>
          <p className="mt-1 text-sm text-muted">{t('notifications.subtitle')}</p>
        </div>
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
          <Bell size={21} />
        </span>
      </header>

      <div className="mb-4 flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-3.5 py-2.5">
        <p className="text-xs leading-snug text-muted">
          {unread > 0
            ? t('notifications.unreadCount', { count: unread })
            : t('notifications.allCaughtUp')}
        </p>
        <Button
          variant="secondary"
          className="min-h-9 px-3 text-xs"
          loading={markingAll}
          disabled={unread === 0}
          onClick={() => void markAll()}
          icon={<CheckCheck size={15} />}
        >
          {t('notifications.markAllRead')}
        </Button>
      </div>

      <div className="wt-no-scrollbar -mx-4 mb-4 flex gap-1.5 overflow-x-auto px-4 pb-1">
        {filters.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={filter === option.value}
            onClick={() => setFilter(option.value)}
            className={cn(
              'min-h-9 shrink-0 rounded-full border px-3 text-xs font-semibold transition',
              filter === option.value
                ? 'border-brand-500 bg-brand-500 text-white'
                : 'border-line bg-surface text-muted hover:border-brand-200 hover:text-ink',
            )}
          >
            {t(option.labelKey)}
          </button>
        ))}
      </div>

      {state.loading && <LoadingBlock label={t('common.loading')} rows={4} />}

      {state.error && (
        <Card className="p-4">
          <p className="text-sm font-medium text-danger">{state.error}</p>
          <Button variant="secondary" className="mt-3" onClick={state.reload}>
            {t('common.retry')}
          </Button>
        </Card>
      )}

      {!state.loading && !state.error && filtered.length === 0 && (
        <Card>
          <EmptyState
            icon={<Bell size={22} />}
            title={
              filter === 'unread'
                ? t('notifications.emptyUnreadTitle')
                : filter === 'all'
                  ? t('notifications.emptyTitle')
                  : t('notifications.emptyFilterTitle')
            }
            body={
              filter === 'unread'
                ? t('notifications.emptyUnreadBody')
                : filter === 'all'
                  ? t('notifications.emptyBody')
                  : t('notifications.emptyFilterBody')
            }
            action={
              filter !== 'all' ? (
                <Button variant="secondary" onClick={() => setFilter('all')}>
                  {t('notifications.filterAll')}
                </Button>
              ) : undefined
            }
          />
        </Card>
      )}

      {!state.loading && !state.error && filtered.length > 0 && (
        <>
          <NotificationGroup
            title={t('notifications.today')}
            rows={todayRows}
            busyId={busyId}
            onOpen={(notification) => void open(notification)}
            onToggleRead={(notification) => void toggleRead(notification)}
          />
          <NotificationGroup
            title={t('notifications.earlier')}
            rows={earlierRows}
            busyId={busyId}
            onOpen={(notification) => void open(notification)}
            onToggleRead={(notification) => void toggleRead(notification)}
          />
        </>
      )}

      <SmsFallbackCard
        className="mt-2"
        message={t('sms.defaultMessage')}
      />

      <div className="mt-3 flex items-start gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[10px] leading-relaxed text-muted">
        <Info size={14} className="mt-0.5 shrink-0 text-brand-500" />
        <span>{t('notifications.deliveryNote')}</span>
      </div>
    </Shell>
  );
}
