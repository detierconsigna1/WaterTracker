import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  ClipboardCheck,
  KeyRound,
  Lock,
  Phone,
  ShieldCheck,
  UserCog,
  UserRound,
} from 'lucide-react';
import { AuthLayout } from './AuthLayout';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { Input, PasswordInput } from '@/components/ui/Input';
import { authRepo } from '@/data/repositories/auth';
import { DEMO_PASSWORD } from '@/data/seed';
import { translate, useI18n } from '@/i18n';
import { APP } from '@/lib/env';
import { messageForError } from '@/lib/errors';
import { firstName } from '@/lib/format';
import { cn } from '@/lib/cn';
import { useAuth } from '@/providers/AuthProvider';
import { useToast } from '@/providers/ToastProvider';
import { homePathFor, paths } from '@/routes/paths';

const DEMO_ICON = {
  admin: UserCog,
  bhw: ClipboardCheck,
  resident: UserRound,
} as const;

export function LoginScreen() {
  const { t, setLanguage } = useI18n();
  const { signIn } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [forgotOpen, setForgotOpen] = useState(false);

  const demoAccounts = authRepo.demoAccounts();

  const go = (session: Awaited<ReturnType<typeof signIn>>) => {
    setLanguage(session.language);
    push(
      translate(session.language, 'auth.welcomeBack', { name: firstName(session.fullName) }),
      'success',
    );
    navigate(
      session.status === 'pending' ? paths.pending : homePathFor(session.role),
      { replace: true },
    );
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!identifier.trim() || !password) {
      setError(t('auth.invalidCredentials'));
      return;
    }
    setBusy('form');
    try {
      go(await signIn(identifier.trim(), password));
    } catch (cause) {
      setError(messageForError(cause, t));
    } finally {
      setBusy(null);
    }
  };

  const demo = async (email: string) => {
    setError(null);
    setBusy(email);
    try {
      go(await signIn(email, DEMO_PASSWORD));
    } catch (cause) {
      setError(messageForError(cause, t));
    } finally {
      setBusy(null);
    }
  };

  return (
    <AuthLayout
      title={t('auth.welcome')}
      subtitle={t('auth.signInSubtitle')}
      footer={
        <>
          {t('auth.noAccount')}{' '}
          <Link to={paths.register} className="font-semibold text-brand-600 hover:underline">
            {t('auth.createAccount')}
          </Link>
        </>
      }
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
          <ShieldCheck size={13} />
          {t('auth.signIn')}
        </span>
        {APP.dataMode === 'demo' && (
          <span className="wt-badge bg-caution-soft text-caution-ink dark:bg-caution/15 dark:text-caution">
            {t('common.demoMode')}
          </span>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl border border-danger/30 bg-danger-soft px-3 py-2.5 text-sm text-danger-ink dark:bg-danger/10 dark:text-danger"
        >
          <AlertCircle size={17} className="mt-0.5 shrink-0" />
          <p className="leading-snug">{error}</p>
        </div>
      )}

      <form onSubmit={submit} className="space-y-3.5" noValidate>
        <Input
          label={t('auth.identifier')}
          placeholder={t('auth.identifierPlaceholder')}
          value={identifier}
          onChange={(event) => setIdentifier(event.target.value)}
          autoComplete="username"
          inputMode="email"
          icon={<Phone size={17} />}
          required
        />
        <PasswordInput
          label={t('auth.password')}
          placeholder={t('auth.passwordPlaceholder')}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          required
        />
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setForgotOpen(true)}
            className="text-xs font-semibold text-brand-600 hover:underline"
          >
            {t('auth.forgot')}
          </button>
        </div>
        <Button type="submit" fullWidth loading={busy === 'form'} iconRight={<ArrowRight size={18} />}>
          {t('auth.signIn')}
        </Button>
      </form>

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-[11px] font-medium uppercase tracking-wide text-faint">
          {t('auth.quickDemo')}
        </span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="grid grid-cols-3 gap-2">
        {demoAccounts.map((account) => {
          const Icon = DEMO_ICON[account.role as keyof typeof DEMO_ICON] ?? UserRound;
          const active = busy === account.email;
          return (
            <button
              key={account.email}
              type="button"
              onClick={() => void demo(account.email)}
              disabled={!!busy}
              className={cn(
                'flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-line bg-raised px-2 py-2.5 text-center transition hover:border-brand-300 hover:bg-brand-50/60 disabled:opacity-60 dark:hover:bg-brand-900/30',
                active && 'border-brand-400 bg-brand-50/70',
              )}
            >
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-200">
                <Icon size={16} />
              </span>
              <span className="text-[11px] font-semibold leading-tight">
                {t(account.role === 'admin' ? 'role.admin' : account.role === 'bhw' ? 'role.bhw' : 'role.resident')}
              </span>
              <span className="max-w-full truncate text-[10px] text-faint">{account.name}</span>
            </button>
          );
        })}
      </div>

      <p className="mt-3 flex items-start gap-1.5 rounded-xl bg-canvas px-3 py-2 text-[11px] leading-relaxed text-muted">
        <KeyRound size={14} className="mt-0.5 shrink-0 text-faint" />
        <span>{t('auth.demoHint', { password: DEMO_PASSWORD })}</span>
      </p>

      <Dialog
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title={t('auth.forgot')}
        description={
          APP.dataMode === 'demo'
            ? t('auth.demoHint', { password: DEMO_PASSWORD })
            : 'Ask the barangay admin to reset your password from the admin console.'
        }
        footer={
          <Button variant="secondary" onClick={() => setForgotOpen(false)}>
            {t('common.done')}
          </Button>
        }
      >
        <div className="flex items-center gap-2 rounded-xl bg-canvas px-3 py-2.5 text-sm text-muted">
          <Lock size={16} className="shrink-0 text-faint" />
          <span>{t('auth.signInSubtitle')}</span>
        </div>
      </Dialog>
    </AuthLayout>
  );
}
