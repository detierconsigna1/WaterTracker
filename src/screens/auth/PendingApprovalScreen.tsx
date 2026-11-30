import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Clock3, LogOut, MessageSquare, RefreshCw, ShieldCheck } from 'lucide-react';
import { BrandMark } from '@/components/BrandMark';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useI18n } from '@/i18n';
import { APP } from '@/lib/env';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { homePathFor, paths } from '@/routes/paths';

export function PendingApprovalScreen() {
  const { user, refresh, signOut } = useAuth();
  const { t } = useI18n();
  const { push } = useToast();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  if (!user) return <Navigate to={paths.login} replace />;
  if (user.status === 'active') return <Navigate to={homePathFor(user.role)} replace />;

  const checkAgain = async () => {
    setBusy(true);
    try {
      const next = await refresh();
      if (next?.status === 'active') {
        push(t('auth.welcomeBack', { name: next.fullName.split(' ')[0] }), 'success');
        navigate(homePathFor(next.role), { replace: true });
      } else {
        push(t('pending.hint'), 'info');
      }
    } finally {
      setBusy(false);
    }
  };

  const logout = () => {
    signOut();
    navigate(paths.login, { replace: true });
  };

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="mx-auto w-full max-w-app px-5 pt-6">
        <BrandMark compact />
      </header>

      <main className="mx-auto flex w-full max-w-app flex-1 flex-col justify-center px-5 py-8">
        <div className="wt-card p-6 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution">
            <Clock3 size={30} />
          </span>
          <Badge tone="caution" className="mt-4">
            {t('pending.title')}
          </Badge>
          <h1 className="mt-3 text-2xl">{t('pending.title')}</h1>
          <p className="mx-auto mt-2 max-w-[36ch] text-sm leading-relaxed text-muted">{t('pending.body')}</p>

          <div className="mt-5 rounded-2xl bg-canvas p-3.5 text-left">
            <div className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
                <ShieldCheck size={17} />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.fullName}</p>
                <p className="text-xs text-muted">
                  {t(user.role === 'admin' ? 'role.admin' : 'role.bhw')} · {user.mobileNumber}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-faint">{t('pending.hint')}</p>

          <div className="mt-5 space-y-2">
            <Button fullWidth loading={busy} onClick={() => void checkAgain()} icon={<RefreshCw size={17} />}>
              {t('pending.refresh')}
            </Button>
            <a href={`sms:${APP.smsNumber.replace(/\s/g, '')}`} className="block">
              <Button fullWidth variant="secondary" icon={<MessageSquare size={17} />}>
                {t('pending.contact')}
              </Button>
            </a>
          </div>
        </div>
      </main>

      <footer className="mx-auto w-full max-w-app px-5 pb-8">
        <button
          type="button"
          onClick={logout}
          className="mx-auto flex min-h-tap items-center gap-2 text-sm font-medium text-muted hover:text-ink"
        >
          <LogOut size={16} />
          {t('common.logout')}
        </button>
      </footer>
    </div>
  );
}
