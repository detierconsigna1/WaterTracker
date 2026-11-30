import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock3,
  Cloud,
  CloudOff,
  Database,
  Info,
  RefreshCw,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { SmsFallbackCard } from '@/components/SmsFallbackCard';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, Divider, SectionHeader } from '@/components/ui/Card';
import { EmptyState, LoadingBlock } from '@/components/ui/Feedback';
import { syncRepo } from '@/data/repositories/sync';
import type { OutboxItem } from '@/data/types';
import { useAsync } from '@/hooks/useAsync';
import { useI18n } from '@/i18n';
import { cn } from '@/lib/cn';
import { formatDateTime, relativeTime } from '@/lib/format';
import {
  SYNC_ENTITY_LABEL_KEY,
  SYNC_OPERATION_LABEL_KEY,
  SYNC_STATUS_LABEL_KEY,
} from '@/lib/labels';
import { SYNC_STATUS_TONE } from '@/lib/status';
import { useAuth } from '@/providers/AuthProvider';
import { useNetwork } from '@/providers/NetworkProvider';
import { useToast } from '@/providers/ToastProvider';
import { profilePathFor } from '@/routes/paths';

const WAITING = new Set(['pending', 'failed']);

function QueueRow({ item }: { item: OutboxItem }) {
  const { t } = useI18n();
  return (
    <Card className="p-3.5">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
          <Cloud size={17} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-sm font-semibold">{t(SYNC_ENTITY_LABEL_KEY[item.entity])}</p>
            <Badge tone="neutral">{t(SYNC_OPERATION_LABEL_KEY[item.operation])}</Badge>
            <Badge tone={SYNC_STATUS_TONE[item.status]} dot>
              {t(SYNC_STATUS_LABEL_KEY[item.status])}
            </Badge>
            <span className="ml-auto text-[10px] text-faint">
              {t('sync.savedOnDevice', { time: relativeTime(item.createdAt) })}
            </span>
          </div>
          {item.attempts > 0 && (
            <p className="mt-1 text-[10px] text-faint">
              {t('sync.attempts', { count: item.attempts })}
            </p>
          )}
          {item.lastError && (
            <p className="mt-1 rounded-lg bg-danger-soft px-2 py-1 text-[10px] leading-relaxed text-danger-ink dark:bg-danger/15 dark:text-danger">
              {t('sync.lastError', { error: item.lastError })}
            </p>
          )}
        </div>
      </div>
    </Card>
  );
}

export function OfflineSyncScreen() {
  const { user } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const { online, pending, syncing, lastSyncedAt, syncError, syncNow } = useNetwork();

  const state = useAsync(() => syncRepo.list(), [pending]);
  const items = state.data ?? [];
  const waiting = items.filter((item) => WAITING.has(item.status));
  const recent = items.filter((item) => item.status === 'synced').slice(0, 8);
  const role = user?.role ?? 'resident';
  const Shell = role === 'admin' ? AdminShell : MobileShell;

  const runSync = async () => {
    if (!online) {
      push(t('sync.offlineCannot'), 'info');
      return;
    }
    try {
      const count = await syncNow();
      push(
        count > 0
          ? t('sync.synced', { count })
          : t('sync.alreadySynced'),
        count > 0 ? 'success' : 'info',
      );
      state.reload();
    } catch {
      push(t('sync.failed'), 'error');
    }
  };

  return (
    <Shell>
      <Link
        to={profilePathFor(role)}
        className="mb-3 inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"
      >
        <ArrowLeft size={14} />
        {t('sync.viewProfile')}
      </Link>

      <header className="mb-4 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl leading-tight">{t('sync.title')}</h1>
          <p className="mt-1 text-sm text-muted">{t('sync.subtitle')}</p>
        </div>
        <span
          className={cn(
            'grid h-11 w-11 shrink-0 place-items-center rounded-2xl',
            online
              ? 'bg-safe-soft text-safe dark:bg-safe/15 dark:text-safe'
              : 'bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution',
          )}
        >
          {online ? <Wifi size={21} /> : <WifiOff size={21} />}
        </span>
      </header>

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={online ? 'safe' : 'caution'} dot>
            {online ? t('sync.online') : t('sync.offline')}
          </Badge>
          <Badge tone={pending > 0 ? 'caution' : 'safe'}>
            {t('sync.pending')}: {pending}
          </Badge>
          <span className="ml-auto text-[10px] text-faint">
            {t('sync.lastSync')}: {lastSyncedAt ? formatDateTime(lastSyncedAt) : t('sync.neverSynced')}
          </span>
        </div>

        <p className="mt-3 text-xs leading-relaxed text-muted">
          {online ? t('sync.onlineBody') : t('sync.offlineBody')}
        </p>

        <Divider />

        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wide text-faint">
              {t('sync.pending')}
            </p>
            <p className="mt-0.5 text-3xl font-bold leading-none">{pending}</p>
            <p className="mt-1 text-[11px] text-muted">{t('sync.pendingCount', { count: pending })}</p>
          </div>
          <Button
            onClick={() => void runSync()}
            loading={syncing}
            disabled={!online || pending === 0}
            icon={<RefreshCw size={16} />}
          >
            {syncing ? t('sync.syncing') : t('sync.syncNow')}
          </Button>
        </div>
      </Card>

      {!online && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-caution/30 bg-caution-soft px-3.5 py-2.5 text-[11px] leading-relaxed text-caution-ink dark:border-caution/20 dark:bg-caution/15 dark:text-caution">
          <CloudOff size={15} className="mt-0.5 shrink-0" />
          <span>{t('sync.offlineBody')}</span>
        </div>
      )}

      {syncError && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-[11px] leading-relaxed text-danger-ink dark:border-danger/20 dark:bg-danger/15 dark:text-danger">
          <AlertTriangle size={15} className="mt-0.5 shrink-0" />
          <span title={syncError}>{t('sync.failed')}</span>
        </div>
      )}

      <section className="mt-5">
        <SectionHeader
          title={t('sync.queueTitle')}
          subtitle={t('sync.queueSubtitle')}
          action={
            waiting.length > 0 ? (
              <Badge tone="caution">{waiting.length}</Badge>
            ) : (
              <CheckCircle2 size={17} className="text-safe" />
            )
          }
        />

        {state.loading ? (
          <LoadingBlock label={t('common.loading')} rows={3} />
        ) : state.error ? (
          <Card className="p-4">
            <p className="text-sm font-medium text-danger">{state.error}</p>
            <Button variant="secondary" className="mt-3" onClick={state.reload}>
              {t('common.retry')}
            </Button>
          </Card>
        ) : waiting.length === 0 ? (
          <Card>
            <EmptyState
              icon={<Cloud size={22} />}
              title={t('sync.emptyTitle')}
              body={t('sync.emptyBody')}
              action={
                online ? (
                  <Button
                    variant="secondary"
                    onClick={() => void runSync()}
                    loading={syncing}
                    icon={<RefreshCw size={15} />}
                  >
                    {t('sync.syncNow')}
                  </Button>
                ) : undefined
              }
            />
          </Card>
        ) : (
          <div className="space-y-2.5">
            {waiting.map((item) => (
              <QueueRow key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      {recent.length > 0 && (
        <section className="mt-5">
          <SectionHeader title={t('sync.recentTitle')} />
          <Card className="divide-y divide-line">
            {recent.map((item) => (
              <div key={item.id} className="flex items-center gap-2.5 px-3.5 py-2.5">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-safe-soft text-safe dark:bg-safe/15 dark:text-safe">
                  <CheckCircle2 size={15} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold">
                    {t(SYNC_ENTITY_LABEL_KEY[item.entity])}
                  </p>
                  <p className="text-[10px] text-faint">
                    {t(SYNC_OPERATION_LABEL_KEY[item.operation])} · {relativeTime(item.updatedAt)}
                  </p>
                </div>
                <Badge tone="safe">{t(SYNC_STATUS_LABEL_KEY[item.status])}</Badge>
              </div>
            ))}
          </Card>
        </section>
      )}

      <section className="mt-5 space-y-2.5">
        <div className="flex items-start gap-2 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-[10px] leading-relaxed text-muted">
          <Database size={14} className="mt-0.5 shrink-0 text-brand-500" />
          <span>{t('sync.storageNote')}</span>
        </div>
        <div className="flex items-start gap-2 rounded-xl border border-brand-100 bg-brand-50/60 px-3.5 py-2.5 text-[10px] leading-relaxed text-brand-700 dark:border-brand-900 dark:bg-brand-900/20 dark:text-brand-200">
          <Info size={14} className="mt-0.5 shrink-0" />
          <span>{t('sync.demoNote')}</span>
        </div>
      </section>

      <SmsFallbackCard className="mt-3" context="offline" message={t('sms.defaultMessage')} />

      <div className="mt-4 flex items-center justify-center gap-1.5 text-[10px] text-faint">
        <Clock3 size={12} />
        {online ? t('sync.online') : t('sync.offline')}
      </div>
    </Shell>
  );
}
