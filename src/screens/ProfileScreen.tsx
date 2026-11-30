import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  Database,
  Globe2,
  Info,
  LogOut,
  Moon,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sun,
  UserRound,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { AdminShell } from '@/components/layout/AdminShell';
import { MobileShell } from '@/components/layout/MobileShell';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, Divider, SectionHeader } from '@/components/ui/Card';
import { Dialog } from '@/components/ui/Dialog';
import { data } from '@/data/adapters';
import { householdsRepo, puroksRepo } from '@/data/repositories/puroks';
import { usersRepo } from '@/data/repositories/users';
import { useAsync } from '@/hooks/useAsync';
import { useI18n, type Language } from '@/i18n';
import { cn } from '@/lib/cn';
import { APP } from '@/lib/env';
import { formatDate } from '@/lib/format';
import { useAuth } from '@/providers/AuthProvider';
import { useNetwork } from '@/providers/NetworkProvider';
import { useTheme, type ThemeMode } from '@/providers/ThemeProvider';
import { useToast } from '@/providers/ToastProvider';
import { paths } from '@/routes/paths';

const THEMES: Array<{ value: ThemeMode; icon: typeof Sun; key: 'common.theme.light' | 'common.theme.dark' | 'common.theme.system' }> = [
  { value: 'light', icon: Sun, key: 'common.theme.light' },
  { value: 'dark', icon: Moon, key: 'common.theme.dark' },
  { value: 'system', icon: Smartphone, key: 'common.theme.system' },
];

export function ProfileScreen() {
  const { user, updateProfile, signOut } = useAuth();
  const { t, language, setLanguage } = useI18n();
  const { mode, setMode } = useTheme();
  const { online, pending, syncing, syncNow, refreshPending } = useNetwork();
  const { push } = useToast();
  const navigate = useNavigate();

  const [logoutOpen, setLogoutOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [notificationsOn, setNotificationsOn] = useState(
    () => localStorage.getItem('wt.notifications') !== '0',
  );

  const details = useAsync(async () => {
    const purok = user?.purokId ? await puroksRepo.get(user.purokId) : null;
    const household = user?.householdId ? await householdsRepo.get(user.householdId) : null;
    const record = user ? await usersRepo.get(user.id) : null;
    return { purok, household, record };
  }, [user?.id, user?.purokId, user?.householdId]);

  if (!user) return null;

  const Shell = user.role === 'admin' ? AdminShell : MobileShell;

  const changeLanguage = (value: Language) => {
    setLanguage(value);
    void updateProfile({ language: value });
  };

  const toggleNotifications = () => {
    const next = !notificationsOn;
    setNotificationsOn(next);
    localStorage.setItem('wt.notifications', next ? '1' : '0');
    push(next ? 'Notifications are on.' : 'Notifications are off.', 'info');
  };

  const runSync = async () => {
    try {
      const count = await syncNow();
      await refreshPending();
      push(
        count
          ? t('sync.synced', { count })
          : t('sync.alreadySynced'),
        count ? 'success' : 'info',
      );
    } catch {
      push(t('sync.failed'), 'error');
    }
  };

  const resetDemo = async () => {
    await data.resetDemo();
    localStorage.removeItem('wt.lastSync');
    signOut();
    setResetOpen(false);
    push('Demo data has been reset.', 'success');
    navigate(paths.login, { replace: true });
  };

  const logout = () => {
    signOut();
    navigate(paths.login, { replace: true });
  };

  return (
    <Shell>
      <header className="mb-4">
        <h1 className="text-2xl leading-tight">{t('profile.title')}</h1>
        <p className="mt-0.5 text-sm text-muted">{t('app.tagline')}</p>
      </header>

      <Card className="p-4">
        <div className="flex items-center gap-3.5">
          <Avatar name={user.fullName} role={user.role} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg leading-tight">{user.fullName}</h2>
            <div className="mt-1 flex flex-wrap items-center gap-1.5">
              <Badge tone={user.role === 'admin' ? 'caution' : user.role === 'bhw' ? 'safe' : 'brand'}>
                {t(user.role === 'admin' ? 'role.admin' : user.role === 'bhw' ? 'role.bhw' : 'role.resident')}
              </Badge>
              {APP.dataMode === 'demo' && <Badge tone="nodata">{t('common.demoMode')}</Badge>}
            </div>
            <p className="mt-1 text-xs text-muted">{user.mobileNumber ?? '—'}</p>
            {user.email && <p className="truncate text-xs text-faint">{user.email}</p>}
          </div>
        </div>

        <Divider />

        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
              {t('profile.purok')}
            </dt>
            <dd className="mt-0.5 font-medium">{details.data?.purok?.name ?? '—'}</dd>
          </div>
          <div>
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
              {t('profile.household')}
            </dt>
            <dd className="mt-0.5 font-medium">
              {details.data?.household?.code ?? (user.role === 'resident' ? '—' : 'Barangay staff')}
            </dd>
          </div>
          <div className="col-span-2">
            <dt className="text-[10px] font-semibold uppercase tracking-wide text-faint">
              {t('profile.address')}
            </dt>
            <dd className="mt-0.5 font-medium">
              {details.data?.household?.addressLine ?? '—'}
            </dd>
          </div>
        </dl>
      </Card>

      <section className="mt-4">
        <Card className="p-4">
          <SectionHeader title={t('common.language')} subtitle={t('profile.languageBody')} />
          <div className="grid grid-cols-3 gap-2">
            {[
              { value: 'en' as Language, label: 'English', sub: 'English' },
              { value: 'fil' as Language, label: 'Filipino', sub: 'Tagalog' },
              { value: 'ceb' as Language, label: 'Bisaya', sub: 'Cebuano' },
            ].map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => changeLanguage(option.value)}
                className={cn(
                  'min-h-[60px] rounded-xl border px-2 py-2 text-center transition',
                  language === option.value
                    ? 'border-brand-400 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-100'
                    : 'border-line bg-raised text-muted hover:border-brand-200',
                )}
              >
                <span className="block text-xs font-semibold">{option.label}</span>
                <span className="mt-0.5 block text-[10px] text-faint">{option.sub}</span>
              </button>
            ))}
          </div>

          <Divider />

          <SectionHeader title={t('common.theme')} />
          <div className="grid grid-cols-3 gap-2">
            {THEMES.map((option) => {
              const Icon = option.icon;
              const active = mode === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setMode(option.value)}
                  className={cn(
                    'flex min-h-[52px] items-center justify-center gap-1.5 rounded-xl border px-2 text-xs font-semibold transition',
                    active
                      ? 'border-brand-400 bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-100'
                      : 'border-line bg-raised text-muted hover:border-brand-200',
                  )}
                >
                  <Icon size={15} />
                  {t(option.key)}
                </button>
              );
            })}
          </div>

          <Divider />

          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold">{t('profile.notifications')}</p>
              <p className="text-[11px] leading-snug text-muted">{t('profile.notificationsBody')}</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={notificationsOn}
              aria-label={t('profile.notifications')}
              onClick={toggleNotifications}
              className={cn(
                'relative h-6 w-11 shrink-0 rounded-full transition',
                notificationsOn ? 'bg-brand-500' : 'bg-line',
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all',
                  notificationsOn ? 'left-[22px]' : 'left-0.5',
                )}
              />
            </button>
          </div>
        </Card>
      </section>

      <section className="mt-4">
        <Card className="divide-y divide-line">
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className="flex w-full items-center gap-3 p-3.5 text-left"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-safe-soft text-safe dark:bg-safe/15">
              <ShieldCheck size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{t('profile.privacy')}</span>
              <span className="block text-[11px] text-muted">{t('profile.privacyBody')}</span>
            </span>
            <ChevronRight size={16} className="shrink-0 text-faint" />
          </button>

          <div className="flex items-center gap-3 p-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
              {online ? <Wifi size={17} /> : <WifiOff size={17} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {t('profile.offline')}
                {pending > 0 && <span className="ml-1.5 text-xs font-medium text-caution">({pending})</span>}
              </p>
              <p className="text-[11px] text-muted">
                {online ? t('profile.offlineBody') : t('common.offline')}
              </p>
            </div>
            <Button
              variant="ghost"
              onClick={() => void runSync()}
              loading={syncing}
              disabled={!online || pending === 0}
              icon={<RefreshCw size={15} />}
            >
              {t('common.sync')}
            </Button>
          </div>

          <Link to={paths.sync} className="flex w-full items-center gap-3 p-3.5 text-left">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
              <RefreshCw size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">{t('sync.title')}</span>
              <span className="block text-[11px] text-muted">
                {pending > 0 ? t('sync.pendingShort', { count: pending }) : t('sync.subtitle')}
              </span>
            </span>
            <ChevronRight size={16} className="shrink-0 text-faint" />
          </Link>

          <button
            type="button"
            onClick={() => setResetOpen(true)}
            className="flex w-full items-center gap-3 p-3.5 text-left"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution">
              <Database size={17} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold">Reset demo data</span>
              <span className="block text-[11px] text-muted">
                Restore the 5 puroks, 10 sources and 20 sample reports.
              </span>
            </span>
            <ChevronRight size={16} className="shrink-0 text-faint" />
          </button>
        </Card>
      </section>

      <section className="mt-4">
        <Card className="p-4">
          <div className="flex items-start gap-3">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-nodata-soft text-nodata-ink dark:bg-nodata/15 dark:text-muted">
              <Info size={17} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t('profile.about')}</p>
              <p className="text-[11px] text-muted">{t('profile.aboutBody')}</p>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-faint">
                <span>{t('common.version', { version: APP.version })}</span>
                <span className="inline-flex items-center gap-1">
                  <Globe2 size={11} />
                  {APP.barangayName}, {APP.barangayCity}
                </span>
                <span className="inline-flex items-center gap-1">
                  <UserRound size={11} />
                  Member since {formatDate(details.data?.record?.createdAt)}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </section>

      <button
        type="button"
        onClick={() => setLogoutOpen(true)}
        className="mt-4 flex min-h-tap w-full items-center justify-center gap-2 rounded-xl border border-danger/25 bg-danger-soft/50 text-sm font-semibold text-danger-ink transition hover:bg-danger-soft dark:bg-danger/10 dark:text-danger"
      >
        <LogOut size={17} />
        {t('common.logout')}
      </button>

      <Dialog
        open={logoutOpen}
        onClose={() => setLogoutOpen(false)}
        title={t('auth.signOutTitle')}
        description={t('auth.signOutBody')}
        footer={
          <>
            <Button variant="secondary" onClick={() => setLogoutOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button variant="danger" onClick={logout} icon={<LogOut size={16} />}>
              {t('common.logout')}
            </Button>
          </>
        }
      />

      <Dialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset demo data?"
        description="This deletes every local change and restores the seeded dataset. You will be signed out."
        footer={
          <>
            <Button variant="secondary" onClick={() => setResetOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button variant="danger" onClick={() => void resetDemo()}>
              Reset demo
            </Button>
          </>
        }
      />

      <Dialog
        open={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        title={t('profile.privacy')}
        description="How WaterTrack handles your data under the Data Privacy Act of 2012 (RA 10173)."
        footer={
          <Button variant="secondary" onClick={() => setPrivacyOpen(false)}>
            {t('common.done')}
          </Button>
        }
      >
        <ul className="space-y-2.5 text-xs leading-relaxed text-muted">
          <li>
            <strong className="text-ink">What we collect.</strong> Your name, mobile number, purok and
            household for service delivery; water ratings, reports and photos you submit; and
            anonymised illness counts reported by BHWs.
          </li>
          <li>
            <strong className="text-ink">Why.</strong> To verify reports, dispatch the right team,
            publish advisories and monitor water and sanitation trends in the barangay.
          </li>
          <li>
            <strong className="text-ink">Who sees it.</strong> Your name and contact details are
            visible to barangay staff handling your ticket. Other residents see only aggregated
            purok-level data. Illness records never include names.
          </li>
          <li>
            <strong className="text-ink">How long.</strong> Incident and audit records are retained
            for one year, then anonymised. You may request correction or deletion at the barangay
            hall.
          </li>
          <li>
            <strong className="text-ink">Your rights.</strong> You can access, correct, object to or
            withdraw consent for your data by contacting the barangay data protection officer.
          </li>
        </ul>
      </Dialog>
    </Shell>
  );
}
